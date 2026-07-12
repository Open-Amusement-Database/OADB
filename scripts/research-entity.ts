import { confirm, input } from "@inquirer/prompts";
import { execFile } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import OpenAI from "openai";
import type {
  Response as OpenAIResponse,
  ResponseCreateParamsNonStreaming,
} from "openai/resources/responses/responses";

import {
  MAX_OUTPUT_TOKENS,
  MAX_THEORETICAL_COST_USD,
  MAX_TOOL_CALLS,
  MODEL,
  PER_INQUIRY_LIMIT_USD,
} from "./research-agent/config";
import { recordResponseCost } from "./research-agent/costs";
import { getOpenAIApiKey } from "./research-agent/credentials";
import {
  applyChanges,
  mergeSources,
  resolveEntity,
  type ResearchSource,
} from "./research-agent/entity";
import {
  createResearchPrompt,
  RESEARCH_RESULT_SCHEMA,
  type ComplianceCheck,
  type ResearchResult,
} from "./research-agent/prompt";

const execFileAsync = promisify(execFile);

type WebSearchOutput = {
  type: string;
  action?: { sources?: { url?: string }[] };
};

const normalizeUrl = (value: string) => {
  const url = new URL(value);

  url.hash = "";
  if (url.pathname !== "/") url.pathname = url.pathname.replace(/\/$/, "");

  return url.href;
};

const getHostname = (value: string) => new URL(value).hostname.toLowerCase().replace(/^www\./, "");

const hasConsultedDomain = (url: string, consultedUrls: Set<string>) => {
  const hostname = getHostname(url);

  return [...consultedUrls].some((consultedUrl) => getHostname(consultedUrl) === hostname);
};

function getConsultedUrls(output: WebSearchOutput[]) {
  return new Set(
    output
      .flatMap(({ action }) => action?.sources ?? [])
      .map(({ url }) => url)
      .filter((url): url is string => Boolean(url))
      .map(normalizeUrl),
  );
}

const complianceMatchesSource = (check: ComplianceCheck, source: ResearchSource) => {
  const hostname = new URL(source.url).hostname.toLowerCase();
  const checkedDomain = check.domain.toLowerCase().replace(/^www\./, "");

  return hostname === checkedDomain || hostname.endsWith(`.${checkedDomain}`);
};

function validateEvidence(result: ResearchResult, consultedUrls: Set<string>) {
  const approvedSources = new Map<string, ResearchSource>();

  for (const source of result.sources) {
    const normalizedUrl = normalizeUrl(source.url);

    const sourceWasConsulted =
      consultedUrls.has(normalizedUrl) ||
      (source.category !== "database" && hasConsultedDomain(source.url, consultedUrls));

    if (!sourceWasConsulted) {
      throw new Error(`Source was not present in web-search results: ${source.url}`);
    }

    if (source.category === "database") {
      const compliance = result.complianceChecks.find((check) =>
        complianceMatchesSource(check, source),
      );

      if (!compliance || compliance.decision !== "allowed") {
        throw new Error(
          `Database source ${source.url} lacks an explicit allowed terms/robots decision.`,
        );
      }

      for (const [label, checkUrl] of [
        ["terms", compliance.termsUrl],
        ["robots.txt", compliance.robotsUrl],
      ] as const) {
        if (!checkUrl || !consultedUrls.has(normalizeUrl(checkUrl))) {
          throw new Error(
            `Database source ${source.url} lacks a consulted ${label} URL supporting its allowed decision.`,
          );
        }
      }
    }

    approvedSources.set(normalizedUrl, source);
  }

  for (const change of result.changes) {
    if (!change.sourceUrls.length) {
      throw new Error(`Proposed change ${change.path} has no supporting source.`);
    }

    for (const sourceUrl of change.sourceUrls) {
      const normalizedUrl = normalizeUrl(sourceUrl);
      const matchingSource =
        approvedSources.get(normalizedUrl) ??
        [...approvedSources.values()].find(
          (source) =>
            source.category !== "database" && getHostname(source.url) === getHostname(sourceUrl),
        );

      if (!matchingSource) {
        throw new Error(`Proposed change ${change.path} cites an unapproved source: ${sourceUrl}`);
      }
    }
  }

  return [...approvedSources.values()];
}

async function run() {
  if (MAX_THEORETICAL_COST_USD >= PER_INQUIRY_LIMIT_USD) {
    throw new Error(
      `Configured API bounds could cost $${MAX_THEORETICAL_COST_USD.toFixed(2)}, exceeding the $${PER_INQUIRY_LIMIT_USD.toFixed(2)} hard limit.`,
    );
  }

  const rawArgs = process.argv.slice(2).filter((argument) => argument !== "--");
  const autoApprove = rawArgs.includes("--yes");
  const args = rawArgs.filter((argument) => argument !== "--yes");
  const target =
    args.shift() ??
    (await input({
      message: "Entity (for example parks/efteling or an entity ID):",
      validate: (value) => (value.trim() ? true : "Enter an entity."),
    }));
  const entity = await resolveEntity(target);
  const inquiry =
    args.join(" ").trim() ||
    (await input({
      message: "Research inquiry:",
      default: "Research this entity and propose well-sourced improvements to its OADB data.",
    }));

  const [apiKey, contentSchema] = await Promise.all([
    getOpenAIApiKey(),
    readFile(new URL("../src/content/config.ts", import.meta.url), "utf8"),
  ]);
  const client = new OpenAI({ apiKey });
  const prompt = createResearchPrompt({
    collection: entity.collection,
    entity: entity.data,
    inquiry,
    contentSchema,
  });

  console.log(`\nResearching ${entity.relativePath} with ${MODEL}...`);
  console.log(
    `API safeguards: at most ${MAX_TOOL_CALLS} built-in tool calls and ${MAX_OUTPUT_TOKENS.toLocaleString()} output tokens (theoretical maximum $${MAX_THEORETICAL_COST_USD.toFixed(2)}).`,
  );

  const request: ResponseCreateParamsNonStreaming & { max_tool_calls: number } = {
    model: MODEL,
    store: false,
    reasoning: { effort: "medium" },
    input: prompt,
    tools: [{ type: "web_search", search_context_size: "medium" }],
    tool_choice: "required",
    include: ["web_search_call.action.sources"],
    max_tool_calls: MAX_TOOL_CALLS,
    max_output_tokens: MAX_OUTPUT_TOKENS,
    text: {
      format: {
        type: "json_schema",
        name: "oadb_entity_research",
        strict: true,
        schema: RESEARCH_RESULT_SCHEMA,
      },
    },
  };

  // The Responses API supports max_tool_calls, but the current SDK's create-parameter type omits
  // it even though its response type includes it. Keep sending it so the server enforces the cap.
  const response: OpenAIResponse = await client.responses.create(request);

  const cost = await recordResponseCost(response, {
    entity: entity.relativePath,
    inquiry,
  });

  if (response.status !== "completed") {
    throw new Error(`OpenAI response ended with status "${response.status}".`);
  }

  const result = JSON.parse(response.output_text) as ResearchResult;
  const consultedUrls = getConsultedUrls(response.output as WebSearchOutput[]);
  const approvedSources = validateEvidence(result, consultedUrls);
  const updatedEntity = mergeSources(applyChanges(entity.data, result.changes), approvedSources);

  console.log(`\n${result.summary}`);
  console.log(`\nProposed changes (${result.changes.length}):`);
  for (const change of result.changes) {
    console.log(`- ${change.operation} ${change.path}: ${change.reason}`);
  }
  console.log(`\nApproved sources (${approvedSources.length}):`);
  for (const source of approvedSources) {
    console.log(`- ${source.name}: ${source.url}`);
  }
  if (result.limitations.length) {
    console.log("\nLimitations:");
    for (const limitation of result.limitations) console.log(`- ${limitation}`);
  }
  console.log(`\nEstimated API cost: $${cost.estimatedCostUsd.toFixed(4)}`);

  if (
    !result.changes.length ||
    (!autoApprove &&
      !(await confirm({
        message: `Write these changes to ${entity.relativePath}?`,
        default: false,
      })))
  ) {
    console.log(result.changes.length ? "No files changed." : "No data changes were proposed.");
    return;
  }

  const originalContent = await readFile(entity.filePath, "utf8");

  await writeFile(entity.filePath, `${JSON.stringify(updatedEntity, null, 2)}\n`, "utf8");

  try {
    await execFileAsync("pnpm", ["check"], {
      cwd: process.cwd(),
      maxBuffer: 10 * 1024 * 1024,
    });
  } catch (error) {
    await writeFile(entity.filePath, originalContent, "utf8");
    const message = error instanceof Error ? error.message : String(error);

    throw new Error(`Generated data failed validation and was rolled back.\n${message}`);
  }

  console.log(`Updated ${entity.relativePath}; pnpm check passed.`);
}

run().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
