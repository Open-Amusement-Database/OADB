import { appendFile, mkdir } from "node:fs/promises";

import {
  AGENT_STATE_DIRECTORY,
  COST_LOG_PATH,
  MODEL,
  PER_INQUIRY_LIMIT_USD,
  PRICING_USD,
} from "./config";

interface ResponseUsage {
  input_tokens?: number;
  input_tokens_details?: { cached_tokens?: number };
  output_tokens?: number;
}

interface CostedResponse {
  id: string;
  output: { type: string }[];
  usage?: ResponseUsage | null;
}

export function estimateResponseCost(response: CostedResponse) {
  const usage = response.usage ?? {};
  const inputTokens = usage.input_tokens ?? 0;
  const cachedInputTokens = usage.input_tokens_details?.cached_tokens ?? 0;
  const uncachedInputTokens = Math.max(0, inputTokens - cachedInputTokens);
  const outputTokens = usage.output_tokens ?? 0;
  const webSearchCalls = response.output.filter(({ type }) => type === "web_search_call").length;
  const estimatedCostUsd =
    (uncachedInputTokens / 1_000_000) * PRICING_USD.inputPerMillionTokens +
    (cachedInputTokens / 1_000_000) * PRICING_USD.cachedInputPerMillionTokens +
    (outputTokens / 1_000_000) * PRICING_USD.outputPerMillionTokens +
    webSearchCalls * PRICING_USD.webSearchPerCall;

  return {
    inputTokens,
    cachedInputTokens,
    outputTokens,
    webSearchCalls,
    estimatedCostUsd,
  };
}

export async function recordResponseCost(
  response: CostedResponse,
  details: { entity: string; inquiry: string; runId?: string; stage?: string },
) {
  const cost = estimateResponseCost(response);

  await mkdir(AGENT_STATE_DIRECTORY, { recursive: true });
  await appendFile(
    COST_LOG_PATH,
    `${JSON.stringify({
      timestamp: new Date().toISOString(),
      responseId: response.id,
      model: MODEL,
      ...details,
      ...cost,
    })}\n`,
    "utf8",
  );

  if (cost.estimatedCostUsd > PER_INQUIRY_LIMIT_USD) {
    throw new Error(
      `Estimated inquiry cost $${cost.estimatedCostUsd.toFixed(4)} exceeded the $${PER_INQUIRY_LIMIT_USD.toFixed(2)} safeguard.`,
    );
  }

  return cost;
}
