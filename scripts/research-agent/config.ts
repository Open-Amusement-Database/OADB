import path from "node:path";

export const MODEL = "gpt-5.6-terra";
export const MODEL_CONTEXT_TOKENS = 1_050_000;
export const MAX_OUTPUT_TOKENS = 20_000;
export const MAX_TOOL_CALLS = 20;
export const PER_INQUIRY_LIMIT_USD = 5;
export const MAX_RATE_LIMIT_RETRIES = 5;
export const RESEARCH_PROGRESS_INTERVAL_MS = 15_000;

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

// The API enforces both limits. Even if every remaining context token is billed as uncached input,
// the request cannot reach the $5 inquiry cap at current published pricing.
export const MAX_THEORETICAL_COST_USD =
  ((MODEL_CONTEXT_TOKENS - MAX_OUTPUT_TOKENS) / 1_000_000) *
    PRICING_USD.inputPerMillionTokens +
  (MAX_OUTPUT_TOKENS / 1_000_000) * PRICING_USD.outputPerMillionTokens +
  MAX_TOOL_CALLS * PRICING_USD.webSearchPerCall;

export const AGENT_STATE_DIRECTORY = path.join(process.cwd(), ".oadb-agent");
export const COST_LOG_PATH = path.join(AGENT_STATE_DIRECTORY, "costs.jsonl");
