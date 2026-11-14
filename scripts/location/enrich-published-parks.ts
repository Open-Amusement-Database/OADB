import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { createOpenStreetMapLocationClient } from "./openstreetmap";

type JsonRecord = Record<string, unknown>;

type Park = JsonRecord & {
  name: string;
  draft?: boolean;
  address: {
    locality?: string;
    countryCode: string;
    full?: string;
  };
  geo?: {
    lat: number;
    lng: number;
  };
  sources?: Array<{
    name: string;
    url?: string;
    description?: string;
  }>;
};

const parksDirectory = path.join(process.cwd(), "src/content/parks");
const shouldApply = process.argv.includes("--apply");
const client = createOpenStreetMapLocationClient();

function isPublishedPark(value: unknown): value is Park {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const park = value as Partial<Park>;
  return (
    park.draft === false &&
    typeof park.name === "string" &&
    !!park.address &&
    typeof park.address.countryCode === "string"
  );
}

function mergeOpenStreetMapSource(park: Park, sourceUrl: string) {
  const sources = park.sources ?? [];
  const retainedSources = sources.filter(
    (source) =>
      !(
        source.name === "OpenStreetMap contributors" &&
        source.description?.toLocaleLowerCase().includes("administrative hierarchy")
      ),
  );
  return [
    ...retainedSources,
    {
      name: "OpenStreetMap contributors",
      url: sourceUrl,
      description:
        "Administrative hierarchy from OpenStreetMap, using English boundary labels; OpenStreetMap data is licensed under ODbL.",
    },
  ];
}

const fileNames = (await readdir(parksDirectory))
  .filter((fileName) => fileName.endsWith(".json"))
  .sort();

let changed = 0;
let unchanged = 0;
const retained: string[] = [];
const unresolved: string[] = [];

for (const fileName of fileNames) {
  const filePath = path.join(parksDirectory, fileName);
  const original = await readFile(filePath, "utf8");
  const park: unknown = JSON.parse(original);
  if (!isPublishedPark(park)) continue;

  const location = await client.findAdministrativeHierarchy({
    name: park.name,
    address: park.address,
    geo: park.geo,
  });
  if (!location || location.administrativeHierarchy.length === 0) {
    if (Array.isArray(park.administrativeHierarchy) && park.administrativeHierarchy.length > 0) {
      retained.push(fileName);
    } else {
      unresolved.push(fileName);
    }
    continue;
  }

  const updated: Park = {
    ...park,
    administrativeHierarchy: location.administrativeHierarchy,
    sources: mergeOpenStreetMapSource(park, location.sourceUrl),
  };
  delete updated.administrativeRegionLevel1;

  const serialized = `${JSON.stringify(updated, null, 2)}\n`;
  if (serialized === original) {
    unchanged += 1;
    continue;
  }

  changed += 1;
  if (shouldApply) await writeFile(filePath, serialized, "utf8");
}

console.log(
  JSON.stringify(
    {
      mode: shouldApply ? "apply" : "dry-run",
      changed,
      unchanged,
      retained,
      unresolved,
    },
    null,
    2,
  ),
);
