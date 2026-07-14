import { confirm, input } from "@inquirer/prompts";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { isDeepStrictEqual, promisify } from "node:util";
import OpenAI from "openai";
import type {
  Response as OpenAIResponse,
  ResponseCreateParamsBase,
  ResponseCreateParamsStreaming,
} from "openai/resources/responses/responses";

import {
  createOpenStreetMapLocationClient,
  type LocationLookupInput,
  type OpenStreetMapLocation,
} from "./location/openstreetmap";
import {
  AGENT_STATE_DIRECTORY,
  MAX_WORKER_RECOVERY_ATTEMPTS,
  MAX_RATE_LIMIT_RETRIES,
  MODEL,
  PER_INQUIRY_LIMIT_USD,
  PLANNER_MAX_OUTPUT_TOKENS,
  PRICING_USD,
  DEFAULT_ALLOWED_DATABASES,
  RESEARCH_PROGRESS_INTERVAL_MS,
  SYNTHESIS_MAX_OUTPUT_TOKENS,
  WORKER_CONCURRENCY,
  WORKER_MAX_OUTPUT_TOKENS,
  WORKER_MAX_TOOL_CALLS,
  WORKER_RECOVERY_MAX_TOOL_CALLS,
} from "./research-agent/config";
import { recordResponseCost } from "./research-agent/costs";
import { getOpenAIApiKey } from "./research-agent/credentials";
import {
  applyChanges,
  buildQualifiedAttractionId,
  entitiesShareIdentity,
  findEntityByIdentity,
  getAttractionsForPark,
  getEntityIndex,
  loadEntities,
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
import {
  createResearchPlanPrompt,
  createWorkerRecoveryPrompt,
  createWorkerResearchPrompt,
  getRelevantEntityIndex,
  RESEARCH_PLAN_SCHEMA,
  WORKER_RESEARCH_SCHEMA,
  type ResearchPlan,
  type ResearchTask,
  type WorkerResearchResult,
} from "./research-agent/pipeline";

const execFileAsync = promisify(execFile);

type WebSearchOutput = {
  type: string;
  action?: { sources?: { url?: string }[] };
};

type ResearchStreamEvent = {
  type: string;
  response?: OpenAIResponse;
  item?: {
    id?: string;
    type?: string;
    action?: {
      query?: string;
    };
  };
};

function getResponseOutputText(response: OpenAIResponse) {
  const directOutputText = (response as OpenAIResponse & { output_text?: unknown }).output_text;
  if (typeof directOutputText === "string" && directOutputText.trim()) {
    return directOutputText;
  }

  const outputText = response.output
    .flatMap((item) =>
      item.type === "message"
        ? item.content
            .filter((content) => content.type === "output_text")
            .map((content) => content.text)
        : [],
    )
    .join("");
  return outputText.trim() ? outputText : null;
}

function getIncompleteReason(response: OpenAIResponse) {
  const incompleteDetails = (
    response as OpenAIResponse & {
      incomplete_details?: { reason?: string } | null;
    }
  ).incomplete_details;

  return incompleteDetails?.reason ?? "an unspecified response limit";
}

function parseStructuredResponse<T>(response: OpenAIResponse, stage: string): T {
  const outputText = getResponseOutputText(response);
  if (outputText === null) {
    throw new Error(`${stage} returned no structured text output.`);
  }

  return JSON.parse(outputText) as T;
}

function getEmbeddedJsonErrors(result: ResearchResult) {
  const errors: string[] = [];
  const validateValueJson = (valueJson: string | null, label: string) => {
    if (valueJson === null) {
      return;
    }
    try {
      JSON.parse(valueJson);
    } catch (error) {
      errors.push(`${label}: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  for (const [index, change] of result.changes.entries()) {
    validateValueJson(change.valueJson, `change ${index} (${change.path})`);
  }
  for (const [index, suggestion] of result.suggestedEntities.entries()) {
    try {
      const entity = JSON.parse(suggestion.entityJson);
      if (!entity || typeof entity !== "object" || Array.isArray(entity)) {
        errors.push(`suggested entity ${index} is not a JSON object`);
      }
    } catch (error) {
      errors.push(
        `suggested entity ${index}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
  for (const relatedChange of result.relatedEntityChanges) {
    for (const [index, change] of relatedChange.changes.entries()) {
      validateValueJson(
        change.valueJson,
        `related entity ${relatedChange.target} change ${index} (${change.path})`,
      );
    }
  }
  return errors;
}

function excludeMalformedSuggestedEntities(result: ResearchResult) {
  const malformedSuggestions: number[] = [];
  result.suggestedEntities = result.suggestedEntities.filter((suggestion, index) => {
    try {
      const entity = JSON.parse(suggestion.entityJson);
      if (!entity || typeof entity !== "object" || Array.isArray(entity)) {
        malformedSuggestions.push(index);
        return false;
      }
      return true;
    } catch {
      malformedSuggestions.push(index);
      return false;
    }
  });

  if (malformedSuggestions.length > 0) {
    result.limitations.push(
      `Omitted ${malformedSuggestions.length} malformed suggested ${
        malformedSuggestions.length === 1 ? "entity" : "entities"
      } from synthesis output (original indexes: ${malformedSuggestions.join(", ")}).`,
    );
  }
  return malformedSuggestions;
}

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
  request: ResponseCreateParamsBase & { max_tool_calls?: number },
  label: string,
): Promise<OpenAIResponse> {
  const startedAt = Date.now();
  let completedSearches = 0;
  const completedSearchIds = new Set<string>();

  for (let attempt = 1; attempt <= MAX_RATE_LIMIT_RETRIES + 1; attempt += 1) {
    let currentActivity = "preparing the research";
    const progressTimer = setInterval(() => {
      const elapsedSeconds = Math.round((Date.now() - startedAt) / 1_000);
      console.log(
        `[${label}] ${elapsedSeconds}s elapsed; ${currentActivity}; ${completedSearches} web searches completed.`,
      );
    }, RESEARCH_PROGRESS_INTERVAL_MS);
    progressTimer.unref();

    try {
      const stream = await client.responses.create({
        ...request,
        stream: true,
      } as ResponseCreateParamsStreaming & { max_tool_calls?: number });
      let finalResponse: OpenAIResponse | undefined;
      for await (const rawEvent of stream) {
        const event = rawEvent as ResearchStreamEvent;
        if (event.type === "response.completed" || event.type === "response.incomplete") {
          finalResponse = event.response;
        } else if (event.type === "response.failed") {
          const responseError = event.response?.error;
          const error = new Error(
            responseError?.message ?? "OpenAI response failed.",
          ) as RateLimitErrorLike;
          error.code = responseError?.code;
          throw error;
        } else if (
          event.type === "response.output_item.added" &&
          event.item?.type === "web_search_call"
        ) {
          currentActivity = "searching the web";
        } else if (
          event.type === "response.output_item.done" &&
          event.item?.type === "web_search_call"
        ) {
          const searchId = event.item.id;
          if (searchId && completedSearchIds.has(searchId)) {
            continue;
          }
          if (searchId) {
            completedSearchIds.add(searchId);
          }
          completedSearches += 1;
          const query = event.item.action?.query;
          console.log(
            query
              ? `[${label}] Web search ${completedSearches}: ${query}`
              : `[${label}] Completed web search ${completedSearches}.`,
          );
        } else if (event.type === "response.output_text.delta") {
          currentActivity = "assembling the sourced proposal";
        }
      }

      if (!finalResponse) {
        throw new Error("OpenAI stream ended without a final response.");
      }
      return finalResponse;
    } catch (error) {
      if (!isRateLimitError(error) || attempt > MAX_RATE_LIMIT_RETRIES) {
        throw error;
      }

      clearInterval(progressTimer);
      const retryDelayMs = getRateLimitRetryDelayMs(error, attempt);
      console.warn(
        `[${label}] OpenAI rate limit reached. Retrying in ${(retryDelayMs / 1_000).toFixed(1)}s (${attempt}/${MAX_RATE_LIMIT_RETRIES}).`,
      );
      await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
    } finally {
      clearInterval(progressTimer);
    }
  }

  throw new Error("Research request exhausted its rate-limit retries.");
}

type StageCost = Awaited<ReturnType<typeof recordResponseCost>>;

type PlanArtifact = {
  plan: ResearchPlan;
  cost: StageCost;
};

type WorkerArtifact = {
  result: WorkerResearchResult;
  consultedUrls: string[];
  cost: StageCost;
};

type PartialWorkerArtifact = {
  partialOutputs: string[];
  consultedUrls: string[];
  costs: StageCost[];
  contentFilterRetries?: number;
};

type SynthesisArtifact = {
  result: ResearchResult;
  cost: StageCost;
};

function combineStageCosts(costs: StageCost[]): StageCost {
  return costs.reduce<StageCost>(
    (total, cost) => ({
      inputTokens: total.inputTokens + cost.inputTokens,
      cachedInputTokens: total.cachedInputTokens + cost.cachedInputTokens,
      outputTokens: total.outputTokens + cost.outputTokens,
      webSearchCalls: total.webSearchCalls + cost.webSearchCalls,
      estimatedCostUsd: total.estimatedCostUsd + cost.estimatedCostUsd,
    }),
    {
      inputTokens: 0,
      cachedInputTokens: 0,
      outputTokens: 0,
      webSearchCalls: 0,
      estimatedCostUsd: 0,
    },
  );
}

async function readArtifact<T>(filePath: string): Promise<T | undefined> {
  try {
    return JSON.parse(await readFile(filePath, "utf8")) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return undefined;
    }
    throw error;
  }
}

async function writeArtifact(filePath: string, value: unknown) {
  await mkdir(path.dirname(filePath), { recursive: true });
  const temporaryPath = `${filePath}.${process.pid}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(temporaryPath, filePath);
}

function createRunId(entityPath: string, entity: Record<string, unknown>, inquiry: string) {
  return createHash("sha256")
    .update(JSON.stringify({ pipelineVersion: 2, entityPath, entity, inquiry, model: MODEL }))
    .digest("hex")
    .slice(0, 16);
}

function estimateStageMaximumCost(prompt: string, maxOutputTokens: number, maxToolCalls = 0) {
  const conservativeInputTokens = Math.ceil(prompt.length / 2);
  const repeatedInputTokens = conservativeInputTokens * (maxToolCalls + 1);
  return (
    (repeatedInputTokens / 1_000_000) * PRICING_USD.inputPerMillionTokens +
    (maxOutputTokens / 1_000_000) * PRICING_USD.outputPerMillionTokens +
    maxToolCalls * PRICING_USD.webSearchPerCall
  );
}

function assertWithinInquiryBudget(
  spentCostUsd: number,
  maximumStageCostUsd: number,
  stage: string,
) {
  if (spentCostUsd + maximumStageCostUsd > PER_INQUIRY_LIMIT_USD) {
    throw new Error(
      `${stage} could exceed the $${PER_INQUIRY_LIMIT_USD.toFixed(2)} inquiry budget after $${spentCostUsd.toFixed(4)} already spent.`,
    );
  }
}

async function runWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  work: (item: T, index: number) => Promise<R>,
) {
  const results = new Array<R>(items.length);
  let nextIndex = 0;
  let firstError: unknown;

  async function runWorker() {
    while (nextIndex < items.length && firstError === undefined) {
      const index = nextIndex;
      nextIndex += 1;
      try {
        results[index] = await work(items[index]!, index);
      } catch (error) {
        firstError ??= error;
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => runWorker()));
  if (firstError !== undefined) {
    throw firstError;
  }
  return results;
}

function getLocationLookupInput(entity: Record<string, unknown>): LocationLookupInput | undefined {
  if (typeof entity.name !== "string") {
    return undefined;
  }
  const address =
    entity.address && typeof entity.address === "object"
      ? (entity.address as LocationLookupInput["address"])
      : undefined;
  const countryCode =
    typeof address?.countryCode === "string" ? address.countryCode.trim().toUpperCase() : undefined;
  const normalizedAddress =
    address && countryCode && /^[A-Z]{2}$/.test(countryCode) && countryCode !== "ZZ"
      ? { ...address, countryCode }
      : address
        ? { ...address, countryCode: undefined }
        : undefined;

  const geo =
    entity.geo &&
    typeof entity.geo === "object" &&
    typeof (entity.geo as { lat?: unknown }).lat === "number" &&
    typeof (entity.geo as { lng?: unknown }).lng === "number"
      ? (entity.geo as LocationLookupInput["geo"])
      : undefined;

  return { name: entity.name, address: normalizedAddress, geo };
}

function addOpenStreetMapLocationChanges(
  result: ResearchResult,
  entity: Record<string, unknown>,
  location: OpenStreetMapLocation | undefined,
) {
  if (!location) {
    return;
  }

  const replaceOpenStreetMapUrls = (sourceUrls: string[]) =>
    sourceUrls.map((url) => (isOpenStreetMapUrl(url) ? location.sourceUrl : url));
  result.sources = result.sources.filter(({ url }) => !isOpenStreetMapUrl(url));
  for (const change of result.changes) {
    change.sourceUrls = replaceOpenStreetMapUrls(change.sourceUrls);
  }
  for (const suggestion of result.suggestedEntities) {
    suggestion.sourceUrls = replaceOpenStreetMapUrls(suggestion.sourceUrls);
  }
  for (const relatedChange of result.relatedEntityChanges) {
    relatedChange.sourceUrls = replaceOpenStreetMapUrls(relatedChange.sourceUrls);
    for (const change of relatedChange.changes) {
      change.sourceUrls = replaceOpenStreetMapUrls(change.sourceUrls);
    }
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
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`Unsupported URL protocol: ${url.protocol}`);
  }

  url.hash = "";
  if (url.pathname !== "/") url.pathname = url.pathname.replace(/\/$/, "");

  return url.href;
};

const isValidHttpUrl = (value: string) => {
  try {
    normalizeUrl(value);
    return true;
  } catch {
    return false;
  }
};

const getHostname = (value: string) => new URL(value).hostname.toLowerCase().replace(/^www\./, "");

const isOpenStreetMapUrl = (value: string) => {
  try {
    const hostname = getHostname(value);
    return hostname === "openstreetmap.org" || hostname.endsWith(".openstreetmap.org");
  } catch {
    return false;
  }
};

const hostnamesShareDomain = (first: string, second: string) =>
  first === second || first.endsWith(`.${second}`) || second.endsWith(`.${first}`);

const hasConsultedDomain = (url: string, consultedUrls: Set<string>) => {
  const hostname = getHostname(url);

  return [...consultedUrls].some((consultedUrl) =>
    hostnamesShareDomain(getHostname(consultedUrl), hostname),
  );
};

function getConsultedUrls(output: WebSearchOutput[]) {
  return new Set(
    output
      .flatMap(({ action }) => action?.sources ?? [])
      .map(({ url }) => url)
      .filter((url): url is string => Boolean(url))
      .filter(isValidHttpUrl)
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

const openStreetMapUrlsMatch = (first: string, second: string) =>
  isOpenStreetMapUrl(first) && isOpenStreetMapUrl(second);

function validateEvidence(result: ResearchResult, consultedUrls: Set<string>) {
  const approvedSources = new Map<string, ResearchSource>();

  for (const source of result.sources) {
    const normalizedUrl = normalizeUrl(source.url);

    const sourceWasConsulted =
      isDefaultAllowedDatabase(source) ||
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
            openStreetMapUrlsMatch(source.url, sourceUrl) ||
            ((source.category !== "database" || isOpenStreetMapUrl(source.url)) &&
              hostnamesShareDomain(getHostname(source.url), getHostname(sourceUrl))),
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
    validateSourceUrls(`Suggested ${suggestion.collection} entity`, suggestion.sourceUrls);
  }

  for (const relatedChange of result.relatedEntityChanges) {
    validateSourceUrls(`Related entity ${relatedChange.target}`, relatedChange.sourceUrls);
    for (const change of relatedChange.changes) {
      validateSourceUrls(
        `Related entity ${relatedChange.target} change ${change.path}`,
        change.sourceUrls,
      );
    }
  }

  return [...approvedSources.values()];
}

function validateWorkerEvidence(
  result: WorkerResearchResult,
  task: ResearchTask,
  consultedUrls: Set<string>,
) {
  if (result.taskId !== task.id) {
    throw new Error(`Worker returned taskId "${result.taskId}" for task "${task.id}".`);
  }

  validateEvidence(
    {
      summary: result.summary,
      changes: result.findings.map((finding, index) => ({
        operation: "add",
        path: `/finding/${index}`,
        valueJson: null,
        reason: finding.claim,
        sourceUrls: finding.sourceUrls,
      })),
      suggestedEntities: [],
      relatedEntityChanges: [],
      sources: result.sources,
      complianceChecks: result.complianceChecks,
      limitations: result.limitations,
    },
    consultedUrls,
  );
}

function isGoogleMapsUrl(value: string) {
  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase().replace(/^www\./, "");
    return (
      hostname === "maps.app.goo.gl" ||
      hostname.startsWith("maps.google.") ||
      (/^google\.[a-z.]+$/.test(hostname) && url.pathname.startsWith("/maps"))
    );
  } catch {
    return false;
  }
}

function excludeGoogleMapsEvidence(result: WorkerResearchResult) {
  const excludedUrls = new Set(
    [
      ...result.sources.map(({ url }) => url),
      ...result.findings.flatMap(({ sourceUrls }) => sourceUrls),
    ].filter(isGoogleMapsUrl),
  );
  if (excludedUrls.size === 0) {
    return result;
  }

  result.sources = result.sources.filter(({ url }) => !isGoogleMapsUrl(url));
  result.findings = result.findings
    .map((finding) => ({
      ...finding,
      sourceUrls: finding.sourceUrls.filter((url) => !isGoogleMapsUrl(url)),
    }))
    .filter(({ sourceUrls }) => sourceUrls.length > 0);
  result.limitations.push(
    "Google Maps evidence was excluded because OADB does not treat proprietary map listings as a reusable source.",
  );
  return result;
}

function excludeInvalidWorkerEvidence(result: WorkerResearchResult) {
  for (const compliance of result.complianceChecks) {
    if (compliance.termsUrl && !isValidHttpUrl(compliance.termsUrl)) {
      compliance.termsUrl = null;
    }
    if (compliance.robotsUrl && !isValidHttpUrl(compliance.robotsUrl)) {
      compliance.robotsUrl = null;
    }
  }
  const originalFindingCount = result.findings.length;
  const originalSourceCount = result.sources.length;
  result.sources = result.sources.filter(({ url }) => isValidHttpUrl(url));
  result.findings = result.findings
    .map((finding) => ({
      ...finding,
      sourceUrls: finding.sourceUrls.filter(isValidHttpUrl),
    }))
    .filter(({ sourceUrls }) => sourceUrls.length > 0);
  const omittedCount =
    originalFindingCount - result.findings.length + (originalSourceCount - result.sources.length);
  if (omittedCount > 0) {
    result.limitations.push(
      `Omitted ${omittedCount} findings or sources containing malformed URLs.`,
    );
  }
  return result;
}

function getComplianceOnlyUrls(complianceChecks: ComplianceCheck[]) {
  return new Set(
    complianceChecks
      .flatMap(({ termsUrl, robotsUrl }) => [termsUrl, robotsUrl])
      .filter((url): url is string => Boolean(url))
      .filter(isValidHttpUrl)
      .map(normalizeUrl),
  );
}

function isComplianceOnlyUrl(value: string, complianceUrls: Set<string>) {
  try {
    return complianceUrls.has(normalizeUrl(value));
  } catch {
    return false;
  }
}

function excludeWorkerComplianceEvidence(result: WorkerResearchResult) {
  const complianceUrls = getComplianceOnlyUrls(result.complianceChecks);
  const originalFindingCount = result.findings.length;
  result.sources = result.sources.filter(({ url }) => !isComplianceOnlyUrl(url, complianceUrls));
  result.findings = result.findings
    .map((finding) => ({
      ...finding,
      sourceUrls: finding.sourceUrls.filter((url) => !isComplianceOnlyUrl(url, complianceUrls)),
    }))
    .filter(({ sourceUrls }) => sourceUrls.length > 0);
  const omittedFindingCount = originalFindingCount - result.findings.length;
  if (omittedFindingCount > 0) {
    result.limitations.push(
      `Omitted ${omittedFindingCount} findings supported only by terms-of-use or robots.txt metadata.`,
    );
  }
  return result;
}

function excludeResultEvidenceUrls(
  result: ResearchResult,
  shouldExclude: (url: string) => boolean,
  limitation: string,
) {
  const filterSourceUrls = (sourceUrls: string[]) =>
    sourceUrls.filter((url) => !shouldExclude(url));
  result.sources = result.sources.filter(({ url }) => !shouldExclude(url));

  const originalChangeCount = result.changes.length;
  result.changes = result.changes
    .map((change) => ({
      ...change,
      sourceUrls: filterSourceUrls(change.sourceUrls),
    }))
    .filter(({ sourceUrls }) => sourceUrls.length > 0);

  const originalSuggestionCount = result.suggestedEntities.length;
  result.suggestedEntities = result.suggestedEntities
    .map((suggestion) => ({
      ...suggestion,
      sourceUrls: filterSourceUrls(suggestion.sourceUrls),
    }))
    .filter(({ sourceUrls }) => sourceUrls.length > 0);

  const originalRelatedChangeCount = result.relatedEntityChanges.length;
  result.relatedEntityChanges = result.relatedEntityChanges
    .map((relatedChange) => {
      const changes = relatedChange.changes
        .map((change) => ({
          ...change,
          sourceUrls: filterSourceUrls(change.sourceUrls),
        }))
        .filter(({ sourceUrls }) => sourceUrls.length > 0);
      const directSourceUrls = filterSourceUrls(relatedChange.sourceUrls);
      return {
        ...relatedChange,
        changes,
        sourceUrls:
          directSourceUrls.length > 0
            ? directSourceUrls
            : [...new Set(changes.flatMap(({ sourceUrls }) => sourceUrls))],
      };
    })
    .filter(
      ({ deleteEntity, changes, sourceUrls }) =>
        sourceUrls.length > 0 && (deleteEntity || changes.length > 0),
    );

  const omittedProposalCount =
    originalChangeCount -
    result.changes.length +
    (originalSuggestionCount - result.suggestedEntities.length) +
    (originalRelatedChangeCount - result.relatedEntityChanges.length);
  if (omittedProposalCount > 0) {
    result.limitations.push(`Omitted ${omittedProposalCount} ${limitation}.`);
  }
  return omittedProposalCount;
}

function excludeResultComplianceEvidence(result: ResearchResult) {
  const complianceUrls = getComplianceOnlyUrls(result.complianceChecks);
  return excludeResultEvidenceUrls(
    result,
    (url) => isComplianceOnlyUrl(url, complianceUrls),
    "proposals supported only by terms-of-use or robots.txt metadata",
  );
}

function excludeInvalidResultEvidence(result: ResearchResult) {
  for (const compliance of result.complianceChecks) {
    if (compliance.termsUrl && !isValidHttpUrl(compliance.termsUrl)) {
      compliance.termsUrl = null;
    }
    if (compliance.robotsUrl && !isValidHttpUrl(compliance.robotsUrl)) {
      compliance.robotsUrl = null;
    }
  }
  return excludeResultEvidenceUrls(
    result,
    (url) => !isValidHttpUrl(url),
    "proposals containing malformed source URLs",
  );
}

function selectSources(sourceUrls: string[], approvedSources: ResearchSource[]) {
  const selected = approvedSources.filter((source) =>
    sourceUrls.some((sourceUrl) => {
      if (normalizeUrl(source.url) === normalizeUrl(sourceUrl)) return true;

      return (
        openStreetMapUrlsMatch(source.url, sourceUrl) ||
        ((source.category !== "database" || isOpenStreetMapUrl(source.url)) &&
          hostnamesShareDomain(getHostname(source.url), getHostname(sourceUrl)))
      );
    }),
  );

  return [...new Map(selected.map((source) => [normalizeUrl(source.url), source])).values()];
}

async function prepareSuggestedEntities(
  suggestions: ResearchResult["suggestedEntities"],
  approvedSources: ResearchSource[],
) {
  const entities = await loadEntities();

  const mergeSuggestedEntity = (
    suggestion: ResearchResult["suggestedEntities"][number],
    data: Record<string, unknown>,
    existingData: Record<string, unknown>,
    filePath: string,
    originalContent: string,
  ) => {
    const mergedData: Record<string, unknown> = {
      ...existingData,
      ...data,
      id: existingData.id,
      slug: existingData.slug,
      draft: typeof existingData.draft === "boolean" ? existingData.draft : data.draft,
    };
    mergedData.sources = Array.isArray(existingData.sources) ? existingData.sources : [];
    mergeSources(mergedData, Array.isArray(data.sources) ? (data.sources as ResearchSource[]) : []);
    if (
      Array.isArray(existingData.history) &&
      Array.isArray(data.history) &&
      data.history.length === 0
    ) {
      mergedData.history = existingData.history;
    }
    if (
      suggestion.collection === "attractions" &&
      typeof existingData.type === "string" &&
      existingData.type !== data.type
    ) {
      mergedData.type = existingData.type;
      if (existingData.type === "rollerCoaster") {
        mergedData.coaster = existingData.coaster;
      } else {
        delete mergedData.coaster;
      }
    }

    return {
      ...suggestion,
      action: isDeepStrictEqual(existingData, mergedData) ? ("noop" as const) : ("update" as const),
      data: mergedData,
      filePath,
      relativePath: path.relative(process.cwd(), filePath),
      originalContent,
    };
  };

  return Promise.all(
    suggestions.map(async (suggestion) => {
      const data = JSON.parse(suggestion.entityJson) as Record<string, unknown>;
      const id = typeof data.id === "string" ? data.id : "";
      let slug = typeof data.slug === "string" ? data.slug : "";

      const slugLikePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

      if (!slugLikePattern.test(id) || !slugLikePattern.test(slug)) {
        throw new Error(
          `Suggested ${suggestion.collection} entity must have valid kebab-case id and slug values.`,
        );
      }

      data.draft = true;
      mergeSources(data, selectSources(suggestion.sourceUrls, approvedSources));

      const matchingEntity = findEntityByIdentity(suggestion.collection, data, entities);
      if (matchingEntity) {
        return mergeSuggestedEntity(
          suggestion,
          data,
          matchingEntity.data,
          matchingEntity.filePath,
          await readFile(matchingEntity.filePath, "utf8"),
        );
      }

      let filePath = path.join(
        process.cwd(),
        "src",
        "content",
        suggestion.collection,
        `${suggestion.collection === "attractions" ? id : slug}.json`,
      );

      try {
        const candidatePaths =
          suggestion.collection === "attractions"
            ? [
                ...new Set([
                  filePath,
                  path.join(process.cwd(), "src", "content", suggestion.collection, `${slug}.json`),
                ]),
              ]
            : [filePath];

        let collisionHandled = false;
        for (const candidatePath of candidatePaths) {
          try {
            const originalContent = await readFile(candidatePath, "utf8");
            const existingData = JSON.parse(originalContent) as Record<string, unknown>;
            if (entitiesShareIdentity(suggestion.collection, existingData, data)) {
              return mergeSuggestedEntity(
                suggestion,
                data,
                existingData,
                candidatePath,
                originalContent,
              );
            }

            if (suggestion.collection !== "attractions") {
              throw new Error(
                `Suggested entity conflicts with existing file: ${path.relative(process.cwd(), candidatePath)}`,
              );
            }

            const parkId = typeof data.parkId === "string" ? data.parkId : "";
            if (!parkId) {
              throw new Error(
                `Suggested attraction "${String(data.name ?? slug)}" must include parkId when its file collides with another attraction.`,
              );
            }

            const qualifiedId = buildQualifiedAttractionId(id, parkId, entities);
            data.id = qualifiedId;
            filePath = path.join(
              process.cwd(),
              "src",
              "content",
              suggestion.collection,
              `${qualifiedId}.json`,
            );
            collisionHandled = true;
            break;
          } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
          }
        }

        if (collisionHandled) {
          const qualifiedMatch = findEntityByIdentity(suggestion.collection, data, entities);
          if (qualifiedMatch) {
            return mergeSuggestedEntity(
              suggestion,
              data,
              qualifiedMatch.data,
              qualifiedMatch.filePath,
              await readFile(qualifiedMatch.filePath, "utf8"),
            );
          }

          try {
            const qualifiedOriginalContent = await readFile(filePath, "utf8");
            const qualifiedExistingData = JSON.parse(qualifiedOriginalContent) as Record<
              string,
              unknown
            >;
            if (entitiesShareIdentity(suggestion.collection, qualifiedExistingData, data)) {
              return mergeSuggestedEntity(
                suggestion,
                data,
                qualifiedExistingData,
                filePath,
                qualifiedOriginalContent,
              );
            }

            throw new Error(
              `Suggested entity conflicts with existing file: ${path.relative(process.cwd(), filePath)}`,
            );
          } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
          }
        }
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      }

      return {
        ...suggestion,
        action: "create" as const,
        data,
        filePath,
        relativePath: path.relative(process.cwd(), filePath),
        originalContent: undefined,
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

  const preparedPaths = new Set(paths);
  const dependentAttractionDeletions = (
    await Promise.all(
      prepared.map(async (relatedChange) => {
        const nameAndNotes = `${String(relatedChange.data.name ?? "")} ${String(
          relatedChange.data.notes ?? "",
        )}`;
        const isWaterpark =
          relatedChange.data.parkType === "waterPark" ||
          /\b(?:aqua|water)\s*-?park\b/i.test(nameAndNotes) ||
          /\b(?:aqua|water)\s*-?park\b/i.test(relatedChange.reason);
        if (
          !relatedChange.deleteEntity ||
          relatedChange.collection !== "parks" ||
          !isWaterpark ||
          typeof relatedChange.data.id !== "string"
        ) {
          return [];
        }

        const attractions = await getAttractionsForPark(relatedChange.data.id);
        return Promise.all(
          attractions
            .filter(({ filePath }) => !preparedPaths.has(filePath))
            .map(async (attraction) => ({
              target: `${attraction.collection}/${String(attraction.data.id)}`,
              deleteEntity: true,
              changes: [],
              reason: `Delete attraction because its standalone waterpark parent ${String(
                relatedChange.data.name,
              )} is being migrated into a destination.`,
              sourceUrls: relatedChange.sourceUrls,
              ...attraction,
              originalContent: await readFile(attraction.filePath, "utf8"),
            })),
        );
      }),
    )
  ).flat();

  return [...prepared, ...dependentAttractionDeletions];
}

async function run() {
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
  const runId = createRunId(entity.relativePath, entity.data, inquiry);
  const runDirectory = path.join(AGENT_STATE_DIRECTORY, "research-runs", runId);
  let totalEstimatedCostUsd = 0;

  console.log(`\nResearching ${entity.relativePath} with ${MODEL} (run ${runId})...`);
  console.log(
    `Pipeline safeguards: up to 4 focused tasks, ${WORKER_CONCURRENCY} concurrent workers, ${WORKER_MAX_TOOL_CALLS} searches per worker, and a shared $${PER_INQUIRY_LIMIT_USD.toFixed(2)} budget.`,
  );

  const planPath = path.join(runDirectory, "plan.json");
  let planArtifact = await readArtifact<PlanArtifact>(planPath);
  if (planArtifact) {
    console.log("[planner] Reusing saved research plan.");
  } else {
    const plannerPrompt = createResearchPlanPrompt({
      collection: entity.collection,
      entity: entity.data,
      inquiry,
    });
    assertWithinInquiryBudget(
      totalEstimatedCostUsd,
      estimateStageMaximumCost(plannerPrompt, PLANNER_MAX_OUTPUT_TOKENS),
      "Research planning",
    );
    const plannerResponse = await createResearchResponse(
      client,
      {
        model: MODEL,
        store: false,
        reasoning: { effort: "low" },
        input: plannerPrompt,
        max_output_tokens: PLANNER_MAX_OUTPUT_TOKENS,
        text: {
          format: {
            type: "json_schema",
            name: "oadb_research_plan",
            strict: true,
            schema: RESEARCH_PLAN_SCHEMA,
          },
        },
      },
      "planner",
    );
    if (plannerResponse.status !== "completed") {
      throw new Error(`Planner ended with status "${plannerResponse.status}".`);
    }
    const plan = parseStructuredResponse<ResearchPlan>(plannerResponse, "Planner");
    if (new Set(plan.tasks.map(({ id }) => id)).size !== plan.tasks.length) {
      throw new Error("Planner returned duplicate task IDs.");
    }
    const cost = await recordResponseCost(plannerResponse, {
      entity: entity.relativePath,
      inquiry,
      runId,
      stage: "planner",
    });
    planArtifact = { plan, cost };
    await writeArtifact(planPath, planArtifact);
  }
  totalEstimatedCostUsd += planArtifact.cost.estimatedCostUsd;
  console.log(`[planner] ${planArtifact.plan.summary}`);
  for (const task of planArtifact.plan.tasks) {
    console.log(`[planner] ${task.id}: ${task.title}`);
  }

  const workerPrompts = planArtifact.plan.tasks.map((task) =>
    createWorkerResearchPrompt({
      entityName: String(entity.data.name ?? entity.data.id),
      inquiry,
      task,
    }),
  );
  const savedWorkerArtifacts = await Promise.all(
    planArtifact.plan.tasks.map((task) =>
      readArtifact<WorkerArtifact>(path.join(runDirectory, `worker-${task.id}.json`)),
    ),
  );
  const savedPartialWorkerArtifacts = await Promise.all(
    planArtifact.plan.tasks.map((task) =>
      readArtifact<PartialWorkerArtifact>(
        path.join(runDirectory, `worker-${task.id}-partial.json`),
      ),
    ),
  );
  const knownWorkerCostUsd = savedWorkerArtifacts.reduce(
    (total, artifact, index) =>
      total +
      (artifact?.cost.estimatedCostUsd ??
        combineStageCosts(savedPartialWorkerArtifacts[index]?.costs ?? []).estimatedCostUsd),
    0,
  );
  const maximumWorkerCostUsd = workerPrompts.reduce(
    (total, prompt, index) =>
      savedWorkerArtifacts[index]
        ? total
        : total +
          estimateStageMaximumCost(prompt, WORKER_MAX_OUTPUT_TOKENS, WORKER_MAX_TOOL_CALLS) *
            (savedPartialWorkerArtifacts[index]
              ? MAX_WORKER_RECOVERY_ATTEMPTS + 1
              : MAX_WORKER_RECOVERY_ATTEMPTS + 2),
    0,
  );
  assertWithinInquiryBudget(
    totalEstimatedCostUsd + knownWorkerCostUsd,
    maximumWorkerCostUsd,
    "Parallel research workers",
  );

  const workerArtifacts = await runWithConcurrency(
    planArtifact.plan.tasks,
    WORKER_CONCURRENCY,
    async (task, index) => {
      const workerPath = path.join(runDirectory, `worker-${task.id}.json`);
      const savedArtifact = savedWorkerArtifacts[index];
      if (savedArtifact) {
        savedArtifact.result = excludeWorkerComplianceEvidence(
          excludeGoogleMapsEvidence(excludeInvalidWorkerEvidence(savedArtifact.result)),
        );
        validateWorkerEvidence(savedArtifact.result, task, new Set(savedArtifact.consultedUrls));
        await writeArtifact(workerPath, savedArtifact);
        console.log(
          `[worker ${index + 1}/${planArtifact.plan.tasks.length}] Reusing ${task.title}.`,
        );
        return savedArtifact;
      }

      const label = `worker ${index + 1}/${planArtifact.plan.tasks.length}`;
      const partialPath = path.join(runDirectory, `worker-${task.id}-partial.json`);
      const savedPartialArtifact = savedPartialWorkerArtifacts[index];
      const partialArtifact: PartialWorkerArtifact = savedPartialArtifact ?? {
        partialOutputs: [],
        consultedUrls: [],
        costs: [],
      };
      const consultedUrls = new Set(partialArtifact.consultedUrls);
      let workerResponse: OpenAIResponse | undefined;
      let fallbackResult: WorkerResearchResult | undefined;

      if (savedPartialArtifact) {
        console.log(`[${label}] Recovering saved partial research for ${task.title}.`);
      } else {
        console.log(`[${label}] Starting ${task.title}.`);
        workerResponse = await createResearchResponse(
          client,
          {
            model: MODEL,
            store: false,
            reasoning: { effort: "medium" },
            input: workerPrompts[index]!,
            tools: [{ type: "web_search", search_context_size: "medium" }],
            tool_choice: "required",
            include: ["web_search_call.action.sources"],
            max_tool_calls: WORKER_MAX_TOOL_CALLS,
            max_output_tokens: WORKER_MAX_OUTPUT_TOKENS,
            text: {
              format: {
                type: "json_schema",
                name: "oadb_worker_research",
                strict: true,
                schema: WORKER_RESEARCH_SCHEMA,
              },
            },
          },
          label,
        );
        partialArtifact.costs.push(
          await recordResponseCost(workerResponse, {
            entity: entity.relativePath,
            inquiry,
            runId,
            stage: `worker:${task.id}`,
          }),
        );
        for (const url of getConsultedUrls(workerResponse.output as WebSearchOutput[])) {
          consultedUrls.add(url);
        }
      }

      for (
        let recoveryAttempt = 1;
        workerResponse?.status !== "completed" &&
        recoveryAttempt <=
          MAX_WORKER_RECOVERY_ATTEMPTS + (partialArtifact.contentFilterRetries ? 1 : 0);
        recoveryAttempt += 1
      ) {
        let useCleanRecoveryPrompt = false;
        if (workerResponse) {
          const incompleteReason = getIncompleteReason(workerResponse);
          if (incompleteReason === "content_filter") {
            if ((partialArtifact.contentFilterRetries ?? 0) >= 1) {
              fallbackResult = {
                taskId: task.id,
                summary: `${task.title} could not be completed because OpenAI's content filter stopped two responses.`,
                findings: [],
                sources: [],
                complianceChecks: [],
                limitations: [
                  `Research for "${task.title}" was omitted after OpenAI's content filter stopped the original response and one clean retry.`,
                ],
              };
              console.warn(
                `[${label}] Content filtering repeated after a clean retry. Continuing with this task recorded as a limitation.`,
              );
              break;
            }
            partialArtifact.contentFilterRetries = (partialArtifact.contentFilterRetries ?? 0) + 1;
            useCleanRecoveryPrompt = true;
            console.warn(
              `[${label}] Response was stopped by OpenAI's content filter. Discarding its partial text and starting one clean recovery attempt.`,
            );
          } else {
            const partialOutput = getResponseOutputText(workerResponse);
            if (partialOutput) {
              partialArtifact.partialOutputs.push(partialOutput);
            }
            console.warn(
              `[${label}] Response was incomplete because of ${incompleteReason}. Preserving partial results and starting recovery ${recoveryAttempt}/${MAX_WORKER_RECOVERY_ATTEMPTS}.`,
            );
          }
        }
        partialArtifact.consultedUrls = [...consultedUrls];
        await writeArtifact(partialPath, partialArtifact);

        const recoveryPrompt = createWorkerRecoveryPrompt({
          entityName: String(entity.data.name ?? entity.data.slug ?? entity.data.id),
          inquiry,
          task,
          partialOutputs: useCleanRecoveryPrompt
            ? []
            : partialArtifact.partialOutputs
                .slice(-1)
                .map((partialOutput) => partialOutput.slice(0, 24_000)),
          consultedUrls: partialArtifact.consultedUrls,
        });
        workerResponse = await createResearchResponse(
          client,
          {
            model: MODEL,
            store: false,
            reasoning: { effort: "medium" },
            input: recoveryPrompt,
            tools: [{ type: "web_search", search_context_size: "medium" }],
            tool_choice: "auto",
            include: ["web_search_call.action.sources"],
            max_tool_calls: WORKER_RECOVERY_MAX_TOOL_CALLS,
            max_output_tokens: WORKER_MAX_OUTPUT_TOKENS,
            text: {
              format: {
                type: "json_schema",
                name: "oadb_worker_research_recovery",
                strict: true,
                schema: WORKER_RESEARCH_SCHEMA,
              },
            },
          },
          `${label} recovery ${recoveryAttempt}`,
        );
        partialArtifact.costs.push(
          await recordResponseCost(workerResponse, {
            entity: entity.relativePath,
            inquiry,
            runId,
            stage: `worker:${task.id}:recovery-${recoveryAttempt}`,
          }),
        );
        for (const url of getConsultedUrls(workerResponse.output as WebSearchOutput[])) {
          consultedUrls.add(url);
        }
      }

      if (!fallbackResult && (!workerResponse || workerResponse.status !== "completed")) {
        if (workerResponse) {
          if (getIncompleteReason(workerResponse) !== "content_filter") {
            const partialOutput = getResponseOutputText(workerResponse);
            if (partialOutput) {
              partialArtifact.partialOutputs.push(partialOutput);
            }
          }
        }
        partialArtifact.consultedUrls = [...consultedUrls];
        await writeArtifact(partialPath, partialArtifact);
        throw new Error(
          `${label} remained incomplete after ${MAX_WORKER_RECOVERY_ATTEMPTS} recovery attempts. Partial progress was saved; rerun the inquiry to continue recovery.`,
        );
      }

      const result = excludeWorkerComplianceEvidence(
        excludeGoogleMapsEvidence(
          excludeInvalidWorkerEvidence(
            fallbackResult ?? parseStructuredResponse<WorkerResearchResult>(workerResponse!, label),
          ),
        ),
      );
      validateWorkerEvidence(result, task, consultedUrls);
      const cost = combineStageCosts(partialArtifact.costs);
      const artifact = {
        result,
        consultedUrls: [...consultedUrls],
        cost,
      };
      await writeArtifact(workerPath, artifact);
      await unlink(partialPath).catch((error: NodeJS.ErrnoException) => {
        if (error.code !== "ENOENT") throw error;
      });
      console.log(`[${label}] Saved ${result.findings.length} sourced findings.`);
      return artifact;
    },
  );

  totalEstimatedCostUsd += workerArtifacts.reduce(
    (total, artifact) => total + artifact.cost.estimatedCostUsd,
    0,
  );
  if (totalEstimatedCostUsd > PER_INQUIRY_LIMIT_USD) {
    throw new Error(
      `Research workers exceeded the $${PER_INQUIRY_LIMIT_USD.toFixed(2)} inquiry budget.`,
    );
  }

  const workerResults = workerArtifacts.map(({ result }) => result);
  const relevantRepositoryIndex = getRelevantEntityIndex(
    repositoryIndex,
    entity.data,
    workerResults,
  );
  const synthesisPrompt = createResearchPrompt({
    collection: entity.collection,
    entity: entity.data,
    inquiry,
    contentSchema,
    repositoryIndex: relevantRepositoryIndex,
    openStreetMapLocation,
    researchBriefs: workerResults,
  });
  const synthesisPath = path.join(runDirectory, "synthesis.json");
  let synthesisArtifact = await readArtifact<SynthesisArtifact>(synthesisPath);
  const consultedUrls = new Set(workerArtifacts.flatMap((artifact) => artifact.consultedUrls));
  if (openStreetMapLocation) {
    consultedUrls.add(normalizeUrl(openStreetMapLocation.sourceUrl));
  }

  if (synthesisArtifact) {
    const omittedInvalidUrlProposals = excludeInvalidResultEvidence(synthesisArtifact.result);
    const omittedComplianceProposals = excludeResultComplianceEvidence(synthesisArtifact.result);
    const malformedSuggestions = excludeMalformedSuggestedEntities(synthesisArtifact.result);
    if (
      malformedSuggestions.length > 0 ||
      omittedComplianceProposals > 0 ||
      omittedInvalidUrlProposals > 0
    ) {
      console.warn(
        `[synthesis] Sanitized saved proposal (${malformedSuggestions.length} malformed suggestions, ${omittedComplianceProposals} compliance-only proposals, ${omittedInvalidUrlProposals} invalid-URL proposals omitted); valid output will be reused.`,
      );
      await writeArtifact(synthesisPath, synthesisArtifact);
    }
    const embeddedJsonErrors = getEmbeddedJsonErrors(synthesisArtifact.result);
    if (embeddedJsonErrors.length > 0) {
      totalEstimatedCostUsd += synthesisArtifact.cost.estimatedCostUsd;
      console.warn(
        `[synthesis] Saved proposal contains malformed embedded JSON and will be regenerated:\n- ${embeddedJsonErrors.join(
          "\n- ",
        )}`,
      );
      synthesisArtifact = undefined;
    }
  }

  if (synthesisArtifact) {
    console.log("[synthesis] Reusing saved sourced proposal.");
  } else {
    assertWithinInquiryBudget(
      totalEstimatedCostUsd,
      estimateStageMaximumCost(synthesisPrompt, SYNTHESIS_MAX_OUTPUT_TOKENS),
      "Final synthesis",
    );
    const synthesisResponse = await createResearchResponse(
      client,
      {
        model: MODEL,
        store: false,
        reasoning: { effort: "medium" },
        input: synthesisPrompt,
        max_output_tokens: SYNTHESIS_MAX_OUTPUT_TOKENS,
        text: {
          format: {
            type: "json_schema",
            name: "oadb_entity_research",
            strict: true,
            schema: RESEARCH_RESULT_SCHEMA,
          },
        },
      },
      "synthesis",
    );
    if (synthesisResponse.status !== "completed") {
      throw new Error(`Synthesis ended with status "${synthesisResponse.status}".`);
    }
    const result = parseStructuredResponse<ResearchResult>(synthesisResponse, "Synthesis");
    const omittedInvalidUrlProposals = excludeInvalidResultEvidence(result);
    if (omittedInvalidUrlProposals > 0) {
      console.warn(`[synthesis] Omitted ${omittedInvalidUrlProposals} invalid-URL proposals.`);
    }
    const omittedComplianceProposals = excludeResultComplianceEvidence(result);
    if (omittedComplianceProposals > 0) {
      console.warn(`[synthesis] Omitted ${omittedComplianceProposals} compliance-only proposals.`);
    }
    const malformedSuggestions = excludeMalformedSuggestedEntities(result);
    if (malformedSuggestions.length > 0) {
      console.warn(
        `[synthesis] Omitted malformed suggested entities at indexes ${malformedSuggestions.join(
          ", ",
        )}.`,
      );
    }
    addOpenStreetMapLocationChanges(result, entity.data, openStreetMapLocation);
    const cost = await recordResponseCost(synthesisResponse, {
      entity: entity.relativePath,
      inquiry,
      runId,
      stage: "synthesis",
    });
    const embeddedJsonErrors = getEmbeddedJsonErrors(result);
    if (embeddedJsonErrors.length > 0) {
      throw new Error(
        `Synthesis returned malformed embedded JSON:\n- ${embeddedJsonErrors.join("\n- ")}`,
      );
    }
    validateEvidence(result, consultedUrls);
    synthesisArtifact = { result, cost };
    await writeArtifact(synthesisPath, synthesisArtifact);
  }
  totalEstimatedCostUsd += synthesisArtifact.cost.estimatedCostUsd;
  if (totalEstimatedCostUsd > PER_INQUIRY_LIMIT_USD) {
    throw new Error(
      `Research pipeline exceeded the $${PER_INQUIRY_LIMIT_USD.toFixed(2)} inquiry budget.`,
    );
  }

  const result = synthesisArtifact.result;
  addOpenStreetMapLocationChanges(result, entity.data, openStreetMapLocation);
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
  const actionableSuggestedEntities = suggestedEntities.filter(({ action }) => action !== "noop");
  const relatedEntityChanges = await prepareRelatedEntityChanges(
    result.relatedEntityChanges,
    entity.filePath,
    approvedSources,
  );
  const relatedEntityPaths = new Set(relatedEntityChanges.map(({ filePath }) => filePath));
  const conflictingSuggestion = actionableSuggestedEntities.find(
    ({ filePath }) => filePath === entity.filePath || relatedEntityPaths.has(filePath),
  );
  if (conflictingSuggestion) {
    throw new Error(
      `Entity is proposed through multiple change mechanisms: ${conflictingSuggestion.relativePath}`,
    );
  }

  console.log(`\n${result.summary}`);
  console.log(`\nProposed changes (${result.changes.length}):`);
  for (const change of result.changes) {
    console.log(`- ${change.operation} ${change.path}: ${change.reason}`);
  }
  console.log(`\nSuggested entities (${suggestedEntities.length}):`);
  for (const suggestion of suggestedEntities) {
    console.log(`- ${suggestion.action} ${suggestion.relativePath}: ${suggestion.reason}`);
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
  console.log(`\nEstimated pipeline cost: $${totalEstimatedCostUsd.toFixed(4)}`);

  const hasProposals =
    result.changes.length > 0 ||
    actionableSuggestedEntities.length > 0 ||
    relatedEntityChanges.length > 0;
  const affectedFileCount =
    (result.changes.length ? 1 : 0) +
    actionableSuggestedEntities.length +
    relatedEntityChanges.length;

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
  const updatedSuggestedEntities: typeof actionableSuggestedEntities = [];
  let targetWritten = false;

  try {
    if (result.changes.length) {
      await writeFile(entity.filePath, `${JSON.stringify(updatedEntity, null, 2)}\n`, "utf8");
      targetWritten = true;
    }

    for (const suggestion of actionableSuggestedEntities) {
      if (suggestion.action === "create") {
        await writeFile(suggestion.filePath, `${JSON.stringify(suggestion.data, null, 2)}\n`, {
          encoding: "utf8",
          flag: "wx",
        });
        createdFilePaths.push(suggestion.filePath);
      } else {
        updatedSuggestedEntities.push(suggestion);
        await writeFile(
          suggestion.filePath,
          `${JSON.stringify(suggestion.data, null, 2)}\n`,
          "utf8",
        );
      }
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
    await Promise.all(
      updatedSuggestedEntities.map((suggestion) =>
        writeFile(suggestion.filePath, suggestion.originalContent as string, "utf8"),
      ),
    );
    const message = error instanceof Error ? error.message : String(error);

    throw new Error(`Generated data failed validation and was rolled back.\n${message}`);
  }

  if (targetWritten) console.log(`Updated ${entity.relativePath}.`);
  for (const suggestion of suggestedEntities) {
    if (suggestion.action === "noop") {
      console.log(`No changes needed for ${suggestion.relativePath}.`);
    } else {
      console.log(
        `${suggestion.action === "create" ? "Created" : "Updated"} ${suggestion.relativePath}.`,
      );
    }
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
