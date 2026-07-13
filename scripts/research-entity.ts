import { confirm, input } from "@inquirer/prompts";
import { execFile } from "node:child_process";
import { access, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import OpenAI from "openai";
import type {
  Response as OpenAIResponse,
  ResponseCreateParamsBase,
} from "openai/resources/responses/responses";

import {
  createOpenStreetMapLocationClient,
  type LocationLookupInput,
  type OpenStreetMapLocation,
} from "./location/openstreetmap";
import {
  MAX_OUTPUT_TOKENS,
  MAX_RATE_LIMIT_RETRIES,
  MAX_THEORETICAL_COST_USD,
  MAX_TOOL_CALLS,
  MODEL,
  PER_INQUIRY_LIMIT_USD,
  DEFAULT_ALLOWED_DATABASES,
  RESEARCH_PROGRESS_INTERVAL_MS,
} from "./research-agent/config";
import { recordResponseCost } from "./research-agent/costs";
import { getOpenAIApiKey } from "./research-agent/credentials";
import {
  applyChanges,
  getEntityIndex,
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

type ResearchStreamEvent = {
  type: string;
  item?: {
    type?: string;
    action?: {
      query?: string;
    };
  };
};

type RateLimitErrorLike = Error & {
  status?: number;
  code?: string | null;
  headers?: Headers;
};

function isRateLimitError(error: unknown): error is RateLimitErrorLike {
  if (!(error instanceof Error)) {
    return false;
  }

  const candidate = error as RateLimitErrorLike;
  return (
    error instanceof OpenAI.RateLimitError ||
    candidate.status === 429 ||
    candidate.code === "rate_limit_exceeded" ||
    /\b(?:429|rate limit(?: reached| exceeded)?)\b/i.test(error.message)
  );
}

function getRateLimitRetryDelayMs(error: RateLimitErrorLike, retryNumber: number) {
  const retryAfterMillisecondsHeader = error.headers?.get("retry-after-ms") ?? null;
  const retryAfterMilliseconds = Number(retryAfterMillisecondsHeader);
  if (
    retryAfterMillisecondsHeader !== null &&
    Number.isFinite(retryAfterMilliseconds) &&
    retryAfterMilliseconds >= 0
  ) {
    return retryAfterMilliseconds + 250;
  }

  const retryAfterSecondsHeader = error.headers?.get("retry-after") ?? null;
  const retryAfterSeconds = Number(retryAfterSecondsHeader);
  if (
    retryAfterSecondsHeader !== null &&
    Number.isFinite(retryAfterSeconds) &&
    retryAfterSeconds >= 0
  ) {
    return retryAfterSeconds * 1_000 + 250;
  }

  const tokenReset = error.headers?.get("x-ratelimit-reset-tokens");
  const tokenResetMatch = tokenReset ? /^([\d.]+)s$/.exec(tokenReset) : undefined;
  if (tokenResetMatch) {
    return Number(tokenResetMatch[1]) * 1_000 + 250;
  }

  const messageMatch = /try again in ([\d.]+)s/i.exec(error.message);
  if (messageMatch) {
    return Number(messageMatch[1]) * 1_000 + 250;
  }

  return Math.min(30_000, 1_000 * 2 ** (retryNumber - 1)) + Math.random() * 500;
}

async function createResearchResponse(
  client: OpenAI,
  request: ResponseCreateParamsBase & { max_tool_calls: number },
): Promise<OpenAIResponse> {
  for (let attempt = 1; attempt <= MAX_RATE_LIMIT_RETRIES + 1; attempt += 1) {
    let completedSearches = 0;
    let currentActivity = "preparing the research";
    const startedAt = Date.now();
    const progressTimer = setInterval(() => {
      const elapsedSeconds = Math.round((Date.now() - startedAt) / 1_000);
      console.log(
        `[research] ${elapsedSeconds}s elapsed; ${currentActivity}; ${completedSearches} web searches completed.`,
      );
    }, RESEARCH_PROGRESS_INTERVAL_MS);
    progressTimer.unref();

    try {
      const stream = client.responses.stream(
        request as Parameters<typeof client.responses.stream>[0],
      );
      for await (const rawEvent of stream) {
        const event = rawEvent as ResearchStreamEvent;
        if (
          event.type === "response.output_item.added" &&
          event.item?.type === "web_search_call"
        ) {
          currentActivity = "searching the web";
        } else if (
          event.type === "response.output_item.done" &&
          event.item?.type === "web_search_call"
        ) {
          completedSearches += 1;
          const query = event.item.action?.query;
          console.log(
            query
              ? `[research] Web search ${completedSearches}: ${query}`
              : `[research] Completed web search ${completedSearches}.`,
          );
        } else if (event.type === "response.output_text.delta") {
          currentActivity = "assembling the sourced proposal";
        }
      }

      return await stream.finalResponse();
    } catch (error) {
      if (!isRateLimitError(error) || attempt > MAX_RATE_LIMIT_RETRIES) {
        throw error;
      }

      clearInterval(progressTimer);
      const retryDelayMs = getRateLimitRetryDelayMs(error, attempt);
      console.warn(
        `[research] OpenAI rate limit reached. Retrying in ${(retryDelayMs / 1_000).toFixed(1)}s (${attempt}/${MAX_RATE_LIMIT_RETRIES}).`,
      );
      await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
    } finally {
      clearInterval(progressTimer);
    }
  }

  throw new Error("Research request exhausted its rate-limit retries.");
}

function getLocationLookupInput(entity: Record<string, unknown>): LocationLookupInput | undefined {
  if (typeof entity.name !== "string") {
    return undefined;
  }
  const address =
    entity.address && typeof entity.address === "object"
      ? (entity.address as LocationLookupInput["address"])
      : undefined;
  const geo =
    entity.geo &&
    typeof entity.geo === "object" &&
    typeof (entity.geo as { lat?: unknown }).lat === "number" &&
    typeof (entity.geo as { lng?: unknown }).lng === "number"
      ? (entity.geo as LocationLookupInput["geo"])
      : undefined;

  return { name: entity.name, address, geo };
}

function addOpenStreetMapLocationChanges(
  result: ResearchResult,
  entity: Record<string, unknown>,
  location: OpenStreetMapLocation | undefined,
) {
  if (!location) {
    return;
  }

  const addChange = (path: string, value: unknown, reason: string) => {
    if (result.changes.some((change) => change.path === path)) {
      return;
    }
    const propertyName = path.slice(1);
    if (JSON.stringify(entity[propertyName]) === JSON.stringify(value)) {
      return;
    }
    result.changes.push({
      operation: Object.hasOwn(entity, propertyName) ? "replace" : "add",
      path,
      valueJson: JSON.stringify(value),
      reason,
      sourceUrls: [location.sourceUrl],
    });
  };

  if (location.geoSource === "openstreetmap") {
    addChange("/geo", location.geo, "Use the OpenStreetMap feature coordinates.");
  }
  if (location.administrativeHierarchy.length > 0) {
    addChange(
      "/administrativeHierarchy",
      location.administrativeHierarchy,
      "Store the complete country-specific OSM administrative hierarchy.",
    );
  }
  if (
    Object.hasOwn(entity, "administrativeRegionLevel1") &&
    !result.changes.some(({ path }) => path === "/administrativeRegionLevel1")
  ) {
    result.changes.push({
      operation: "remove",
      path: "/administrativeRegionLevel1",
      valueJson: null,
      reason: "Replace the legacy fixed administrative level with the full OSM hierarchy.",
      sourceUrls: [location.sourceUrl],
    });
  }

  if (
    result.changes.some(({ sourceUrls }) => sourceUrls.includes(location.sourceUrl)) &&
    !result.sources.some(({ url }) => normalizeUrl(url) === normalizeUrl(location.sourceUrl))
  ) {
    result.sources.push({
      name: "OpenStreetMap contributors",
      url: location.sourceUrl,
      description:
        "Coordinates and administrative hierarchy from OpenStreetMap, licensed under ODbL.",
      category: "database",
    });
  }
}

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

const isDefaultAllowedDatabase = (source: ResearchSource) =>
  Object.keys(DEFAULT_ALLOWED_DATABASES).some((domain) => {
    const hostname = getHostname(source.url);

    return hostname === domain || hostname.endsWith(`.${domain}`);
  });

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

    if (source.category === "database" && !isDefaultAllowedDatabase(source)) {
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

  const validateSourceUrls = (label: string, sourceUrls: string[]) => {
    if (!sourceUrls.length) {
      throw new Error(`${label} has no supporting source.`);
    }

    for (const sourceUrl of sourceUrls) {
      const normalizedUrl = normalizeUrl(sourceUrl);
      const matchingSource =
        approvedSources.get(normalizedUrl) ??
        [...approvedSources.values()].find(
          (source) =>
            source.category !== "database" && getHostname(source.url) === getHostname(sourceUrl),
        );

      if (!matchingSource) {
        throw new Error(`${label} cites an unapproved source: ${sourceUrl}`);
      }
    }
  };

  for (const change of result.changes) {
    validateSourceUrls(`Proposed change ${change.path}`, change.sourceUrls);
  }

  for (const suggestion of result.suggestedEntities) {
    validateSourceUrls(
      `Suggested ${suggestion.collection} entity`,
      suggestion.sourceUrls,
    );
  }

  for (const relatedChange of result.relatedEntityChanges) {
    validateSourceUrls(
      `Related entity ${relatedChange.target}`,
      relatedChange.sourceUrls,
    );
    for (const change of relatedChange.changes) {
      validateSourceUrls(
        `Related entity ${relatedChange.target} change ${change.path}`,
        change.sourceUrls,
      );
    }
  }

  return [...approvedSources.values()];
}

function selectSources(sourceUrls: string[], approvedSources: ResearchSource[]) {
  const selected = approvedSources.filter((source) =>
    sourceUrls.some((sourceUrl) => {
      if (normalizeUrl(source.url) === normalizeUrl(sourceUrl)) return true;

      return source.category !== "database" && getHostname(source.url) === getHostname(sourceUrl);
    }),
  );

  return [...new Map(selected.map((source) => [normalizeUrl(source.url), source])).values()];
}

async function prepareSuggestedEntities(
  suggestions: ResearchResult["suggestedEntities"],
  approvedSources: ResearchSource[],
) {
  return Promise.all(
    suggestions.map(async (suggestion) => {
      const data = JSON.parse(suggestion.entityJson) as Record<string, unknown>;
      const id = typeof data.id === "string" ? data.id : "";
      const slug = typeof data.slug === "string" ? data.slug : "";

      const slugLikePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

      if (!slugLikePattern.test(id) || !slugLikePattern.test(slug)) {
        throw new Error(
          `Suggested ${suggestion.collection} entity must have valid kebab-case id and slug values.`,
        );
      }

      data.draft = true;
      mergeSources(data, selectSources(suggestion.sourceUrls, approvedSources));

      const filePath = path.join(
        process.cwd(),
        "src",
        "content",
        suggestion.collection,
        `${slug}.json`,
      );

      try {
        await access(filePath);
        throw new Error(
          `Suggested entity file already exists: ${path.relative(process.cwd(), filePath)}`,
        );
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      }

      return {
        ...suggestion,
        data,
        filePath,
        relativePath: path.relative(process.cwd(), filePath),
      };
    }),
  );
}

async function prepareRelatedEntityChanges(
  relatedChanges: ResearchResult["relatedEntityChanges"],
  primaryEntityPath: string,
  approvedSources: ResearchSource[],
) {
  const prepared = await Promise.all(
    relatedChanges.map(async (relatedChange) => {
      if (!relatedChange.target.includes("/")) {
        throw new Error(
          `Related entity target must use collection/id format: ${relatedChange.target}`,
        );
      }

      const entity = await resolveEntity(relatedChange.target);

      if (entity.filePath === primaryEntityPath) {
        throw new Error("Use top-level changes rather than relatedEntityChanges for the target.");
      }
      if (relatedChange.deleteEntity && relatedChange.changes.length) {
        throw new Error(`Deleted related entity ${relatedChange.target} cannot also have patches.`);
      }

      const sourceUrls = [
        ...relatedChange.sourceUrls,
        ...relatedChange.changes.flatMap(({ sourceUrls: patchSourceUrls }) => patchSourceUrls),
      ];
      const data = relatedChange.deleteEntity
        ? entity.data
        : mergeSources(
            applyChanges(entity.data, relatedChange.changes),
            selectSources(sourceUrls, approvedSources),
          );

      return {
        ...relatedChange,
        ...entity,
        data,
        originalContent: await readFile(entity.filePath, "utf8"),
      };
    }),
  );
  const paths = prepared.map(({ filePath }) => filePath);

  if (new Set(paths).size !== paths.length) {
    throw new Error("The response proposes multiple operations for the same related entity.");
  }

  return prepared;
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

  const locationInput =
    entity.collection === "parks" || entity.collection === "destinations"
      ? getLocationLookupInput(entity.data)
      : undefined;
  const openStreetMapLocationPromise = locationInput
    ? createOpenStreetMapLocationClient()
        .findLocation(locationInput)
        .catch((error: unknown) => {
          console.warn(`OpenStreetMap location lookup skipped: ${String(error)}`);
          return undefined;
        })
    : Promise.resolve(undefined);
  const [apiKey, contentSchema, repositoryIndex, openStreetMapLocation] = await Promise.all([
    getOpenAIApiKey(),
    readFile(new URL("../src/content/config.ts", import.meta.url), "utf8"),
    getEntityIndex(),
    openStreetMapLocationPromise,
  ]);
  const client = new OpenAI({ apiKey, maxRetries: 0 });
  const prompt = createResearchPrompt({
    collection: entity.collection,
    entity: entity.data,
    inquiry,
    contentSchema,
    repositoryIndex,
    openStreetMapLocation,
  });

  console.log(`\nResearching ${entity.relativePath} with ${MODEL}...`);
  console.log(
    `API safeguards: at most ${MAX_TOOL_CALLS} built-in tool calls and ${MAX_OUTPUT_TOKENS.toLocaleString()} output tokens (theoretical maximum $${MAX_THEORETICAL_COST_USD.toFixed(2)}).`,
  );

  const request: ResponseCreateParamsBase & { max_tool_calls: number } = {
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

  // The Responses API supports max_tool_calls, but the current SDK's request type omits it.
  const response = await createResearchResponse(client, request);

  const cost = await recordResponseCost(response, {
    entity: entity.relativePath,
    inquiry,
  });

  if (response.status !== "completed") {
    throw new Error(`OpenAI response ended with status "${response.status}".`);
  }

  const result = JSON.parse(response.output_text) as ResearchResult;
  const consultedUrls = getConsultedUrls(response.output as WebSearchOutput[]);
  addOpenStreetMapLocationChanges(result, entity.data, openStreetMapLocation);
  if (openStreetMapLocation) {
    consultedUrls.add(normalizeUrl(openStreetMapLocation.sourceUrl));
  }
  const approvedSources = validateEvidence(result, consultedUrls);
  const targetSourceUrls = result.changes.flatMap(({ sourceUrls }) => sourceUrls);
  const updatedEntity = result.changes.length
    ? mergeSources(
        applyChanges(entity.data, result.changes),
        selectSources(targetSourceUrls, approvedSources),
      )
    : entity.data;
  const suggestedEntities = await prepareSuggestedEntities(
    result.suggestedEntities,
    approvedSources,
  );
  const relatedEntityChanges = await prepareRelatedEntityChanges(
    result.relatedEntityChanges,
    entity.filePath,
    approvedSources,
  );

  console.log(`\n${result.summary}`);
  console.log(`\nProposed changes (${result.changes.length}):`);
  for (const change of result.changes) {
    console.log(`- ${change.operation} ${change.path}: ${change.reason}`);
  }
  console.log(`\nSuggested entities (${suggestedEntities.length}):`);
  for (const suggestion of suggestedEntities) {
    console.log(`- ${suggestion.relativePath}: ${suggestion.reason}`);
  }
  console.log(`\nRelated entity changes (${relatedEntityChanges.length}):`);
  for (const relatedChange of relatedEntityChanges) {
    const action = relatedChange.deleteEntity
      ? "delete"
      : `update (${relatedChange.changes.length} patches)`;

    console.log(`- ${action} ${relatedChange.relativePath}: ${relatedChange.reason}`);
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

  const hasProposals =
    result.changes.length > 0 ||
    suggestedEntities.length > 0 ||
    relatedEntityChanges.length > 0;
  const affectedFileCount =
    (result.changes.length ? 1 : 0) + suggestedEntities.length + relatedEntityChanges.length;

  if (
    !hasProposals ||
    (!autoApprove &&
      !(await confirm({
        message: `Write the proposed changes across ${affectedFileCount} file(s)?`,
        default: false,
      })))
  ) {
    console.log(hasProposals ? "No files changed." : "No data changes were proposed.");
    return;
  }

  const originalContent = await readFile(entity.filePath, "utf8");
  const createdFilePaths: string[] = [];
  let targetWritten = false;

  try {
    if (result.changes.length) {
      await writeFile(entity.filePath, `${JSON.stringify(updatedEntity, null, 2)}\n`, "utf8");
      targetWritten = true;
    }

    for (const suggestion of suggestedEntities) {
      await writeFile(suggestion.filePath, `${JSON.stringify(suggestion.data, null, 2)}\n`, {
        encoding: "utf8",
        flag: "wx",
      });
      createdFilePaths.push(suggestion.filePath);
    }

    for (const relatedChange of relatedEntityChanges) {
      if (relatedChange.deleteEntity) {
        await unlink(relatedChange.filePath);
      } else {
        await writeFile(
          relatedChange.filePath,
          `${JSON.stringify(relatedChange.data, null, 2)}\n`,
          "utf8",
        );
      }
    }

    await execFileAsync("pnpm", ["check"], {
      cwd: process.cwd(),
      maxBuffer: 10 * 1024 * 1024,
    });
  } catch (error) {
    if (targetWritten) await writeFile(entity.filePath, originalContent, "utf8");
    await Promise.all(
      relatedEntityChanges.map((relatedChange) =>
        writeFile(relatedChange.filePath, relatedChange.originalContent, "utf8"),
      ),
    );
    await Promise.all(
      createdFilePaths.map((filePath) =>
        unlink(filePath).catch((unlinkError: NodeJS.ErrnoException) => {
          if (unlinkError.code !== "ENOENT") throw unlinkError;
        }),
      ),
    );
    const message = error instanceof Error ? error.message : String(error);

    throw new Error(`Generated data failed validation and was rolled back.\n${message}`);
  }

  if (targetWritten) console.log(`Updated ${entity.relativePath}.`);
  for (const suggestion of suggestedEntities) {
    console.log(`Created ${suggestion.relativePath}.`);
  }
  for (const relatedChange of relatedEntityChanges) {
    console.log(
      `${relatedChange.deleteEntity ? "Deleted" : "Updated"} ${relatedChange.relativePath}.`,
    );
  }
  console.log("pnpm check passed.");
}

run().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
