import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../../..");
const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));
const normalize = (value) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("da")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const fragmentFolder = path.join(import.meta.dirname, "parks");
const fragmentFiles = (await readdir(fragmentFolder)).filter((file) => file.endsWith(".json"));
const byId = new Map();
const byParkAndName = new Map();
const accepted = new Set([
  "exactVariant",
  "modelFamily",
  "custom",
  "conflicting",
  "unresolved",
  "notApplicable",
]);
const canonical = (value) => {
  if (typeof value !== "string") return null;
  const compact = value.replace(/[\s_-]/g, "").toLocaleLowerCase();
  return (
    {
      exactvariant: "exactVariant",
      family: "modelFamily",
      modelfamily: "modelFamily",
      custom: "custom",
      conflicting: "conflicting",
      conflict: "conflicting",
      unresolved: "unresolved",
      unknown: "unresolved",
      notapplicable: "notApplicable",
    }[compact] ?? null
  );
};
const record = (parkId, node, classification) => {
  if (!accepted.has(classification) || !node || typeof node !== "object") return;
  if (typeof node.id === "string") byId.set(node.id, classification);
  if (parkId && typeof node.name === "string") {
    byParkAndName.set(`${parkId}:${normalize(node.name)}`, classification);
  }
};
const walk = (parkId, node, parentKey = "") => {
  if (Array.isArray(node)) {
    const parentClassification = canonical(parentKey);
    for (const child of node) {
      if (parentClassification) record(parkId, child, parentClassification);
      walk(parkId, child, parentKey);
    }
    return;
  }
  if (!node || typeof node !== "object") return;
  const classification = canonical(node.classification) ?? canonical(node.result);
  if (classification) record(parkId, node, classification);
  for (const [key, value] of Object.entries(node)) walk(parkId, value, key);
};

for (const file of fragmentFiles) {
  const fragment = await readJson(path.join(fragmentFolder, file));
  walk(fragment.parkId ?? path.basename(file, ".json"), fragment);
}

const parkFolder = path.join(root, "src/content/parks");
const attractionFolder = path.join(root, "src/content/attractions");
const denmarkParkIds = new Set(
  (
    await Promise.all(
      (await readdir(parkFolder))
        .filter((file) => file.endsWith(".json"))
        .map((file) => readJson(path.join(parkFolder, file))),
    )
  )
    .filter((park) => park.address?.countryCode === "DK")
    .map((park) => park.id),
);

const changes = [];
for (const file of (await readdir(attractionFolder)).filter((file) => file.endsWith(".json"))) {
  const absolute = path.join(attractionFolder, file);
  const attraction = await readJson(absolute);
  if (!denmarkParkIds.has(attraction.parkId) || attraction.rideModel !== undefined) continue;
  const classification =
    byId.get(attraction.id) ??
    byParkAndName.get(`${attraction.parkId}:${normalize(attraction.name)}`) ??
    "unresolved";
  attraction.rideModel = classification === "notApplicable" ? "notApplicable" : "unknown";
  await writeFile(absolute, `${JSON.stringify(attraction, null, 2)}\n`);
  changes.push({
    attractionId: attraction.id,
    parkId: attraction.parkId,
    name: attraction.name,
    classification,
    source: byId.has(attraction.id)
      ? "fragment-id"
      : byParkAndName.has(`${attraction.parkId}:${normalize(attraction.name)}`)
        ? "fragment-name"
        : "coordinator-conservative-default",
  });
}

await writeFile(
  new URL("./classification-application.json", import.meta.url),
  `${JSON.stringify({ generatedAt: new Date().toISOString(), changes }, null, 2)}\n`,
);
console.log(`Applied explicit rideModel values to ${changes.length} Denmark attraction records.`);
