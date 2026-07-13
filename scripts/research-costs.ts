import { readFile } from "node:fs/promises";

import { COST_LOG_PATH } from "./research-agent/config";

interface CostRecord {
  timestamp: string;
  entity: string;
  stage?: string;
  estimatedCostUsd: number;
}

async function run() {
  let content = "";

  try {
    content = await readFile(COST_LOG_PATH, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  const records = content
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as CostRecord);
  const total = records.reduce((sum, record) => sum + record.estimatedCostUsd, 0);

  console.log(`Research API stages: ${records.length}`);
  console.log(`Estimated total API cost: $${total.toFixed(4)}`);

  for (const record of records.slice(-10)) {
    console.log(
      `- ${record.timestamp} ${record.entity}${record.stage ? ` [${record.stage}]` : ""}: $${record.estimatedCostUsd.toFixed(4)}`,
    );
  }
}

run().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
