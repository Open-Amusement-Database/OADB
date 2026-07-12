import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const COLLECTIONS = ["parks", "destinations", "attractions"] as const;
const shouldPublish = process.argv.includes("--publish");
const desiredDraftState = !shouldPublish;
let changed = 0;

for (const collection of COLLECTIONS) {
  const directory = path.join(process.cwd(), "src/content", collection);
  for (const filename of await readdir(directory)) {
    if (!filename.endsWith(".json")) continue;

    const filePath = path.join(directory, filename);
    const data = JSON.parse(await readFile(filePath, "utf8")) as Record<string, unknown>;
    if (typeof data.wikidataId !== "string" || data.draft === desiredDraftState) continue;

    data.draft = desiredDraftState;
    await writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
    changed += 1;
  }
}

console.log(`${shouldPublish ? "Published" : "Drafted"} ${changed} Wikidata-imported records.`);
