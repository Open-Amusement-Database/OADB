import path from "node:path";

export const MODEL = "gpt-5.6-terra";
export const PER_INQUIRY_LIMIT_USD = 5;
export const MAX_RATE_LIMIT_RETRIES = 5;
export const RESEARCH_PROGRESS_INTERVAL_MS = 15_000;
export const PLANNER_MAX_OUTPUT_TOKENS = 2_000;
export const WORKER_MAX_OUTPUT_TOKENS = 20_000;
export const WORKER_MAX_TOOL_CALLS = 6;
export const WORKER_CONCURRENCY = 2;
export const MAX_WORKER_RECOVERY_ATTEMPTS = 2;
export const WORKER_RECOVERY_MAX_TOOL_CALLS = 3;
export const SYNTHESIS_MAX_OUTPUT_TOKENS = 40_000;

export const PRICING_USD = {
  inputPerMillionTokens: 2.5,
  cachedInputPerMillionTokens: 0.25,
  outputPerMillionTokens: 15,
  webSearchPerCall: 0.01,
} as const;

export const DEFAULT_ALLOWED_DATABASES = {
  "wikidata.org": "Wikidata structured data is dedicated to the public domain under CC0.",
  "openstreetmap.org":
    "OpenStreetMap data may be used under ODbL with attribution; OADB location lookups are cached and rate-limited.",
} as const;

export const AGENT_STATE_DIRECTORY = path.join(process.cwd(), ".oadb-agent");
export const COST_LOG_PATH = path.join(AGENT_STATE_DIRECTORY, "costs.jsonl");
