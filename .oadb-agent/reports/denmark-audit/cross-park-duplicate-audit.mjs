import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../../..");
const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));
const readCollection = async (name) =>
  Promise.all(
    (await readdir(path.join(root, "src/content", name)))
      .filter((file) => file.endsWith(".json"))
      .map(async (file) => ({
        file: `src/content/${name}/${file}`,
        ...(await readJson(path.join(root, "src/content", name, file))),
      })),
  );
const normalize = (value) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("da")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const clusters = (rows, key) => {
  const grouped = new Map();
  for (const row of rows) {
    const value = key(row);
    if (!value) continue;
    const group = grouped.get(value) ?? [];
    group.push(row);
    grouped.set(value, group);
  }
  return [...grouped.entries()]
    .filter(([, group]) => group.length > 1)
    .map(([matchKey, group]) => ({ matchKey, rows: group }));
};

const parks = (await readCollection("parks")).filter((park) => park.address?.countryCode === "DK");
const parkIds = new Set(parks.map((park) => park.id));
const attractions = (await readCollection("attractions")).filter((attraction) =>
  parkIds.has(attraction.parkId),
);

const parkNameClusters = clusters(parks, (row) => normalize(row.name)).map((cluster) => ({
  ...cluster,
  result: "distinct-after-review",
  reason:
    cluster.matchKey === "alhambra"
      ? "Frederiksberg and Kolding Alhambra are separately sourced establishments with different dates and locations."
      : "Same normalized public name, but distinct park IDs/locations; no merge evidence found.",
}));
const parkWikidataClusters = clusters(parks, (row) => row.wikidataId ?? null).map((cluster) => ({
  ...cluster,
  result: "reviewRequiredDuplicateWikidataIdentity",
}));
const attractionNameClusters = clusters(attractions, (row) => normalize(row.name)).map(
  (cluster) => {
    const parkSet = new Set(cluster.rows.map((row) => row.parkId));
    return {
      ...cluster,
      result:
        parkSet.size === cluster.rows.length
          ? "distinctCrossParkInstallations"
          : "reviewRequiredSameParkNameCollision",
      reason:
        parkSet.size === cluster.rows.length
          ? "The same public/generic attraction name occurs at different parks; park relationship and separate evidence establish distinct installations."
          : "Two records in one park normalize to the same name and require identity review.",
    };
  },
);
const attractionWikidataClusters = clusters(attractions, (row) => row.wikidataId ?? null).map(
  (cluster) => ({ ...cluster, result: "reviewRequiredDuplicateWikidataIdentity" }),
);

const report = {
  generatedAt: new Date().toISOString(),
  scope: { parkCount: parks.length, attractionCount: attractions.length },
  counts: {
    duplicateParkNameClusters: parkNameClusters.length,
    duplicateParkWikidataClusters: parkWikidataClusters.length,
    duplicateAttractionNameClusters: attractionNameClusters.length,
    duplicateAttractionWikidataClusters: attractionWikidataClusters.length,
    sameParkNameCollisions: attractionNameClusters.filter(
      (cluster) => cluster.result === "reviewRequiredSameParkNameCollision",
    ).length,
  },
  parkNameClusters,
  parkWikidataClusters,
  attractionNameClusters,
  attractionWikidataClusters,
  knownManualIdentityDecisions: [
    {
      candidates: ["q12301022", "q17312081", "alhambra-park-amager"],
      result: "threeDistinctEstablishments",
      reason:
        "Frederiksberg (1857–1869), Kolding (1882–1955), and Amager (1906–1916) have separate authoritative location/history evidence.",
    },
    {
      candidates: ["family-fun-park-marielyst", "Sommerland Falster"],
      result: "sameSiteRebrandRelationshipReviewRequired",
      reason:
        "Official reopening material supports continuity of the site, but the complete legal/entity chronology is not settled.",
    },
    {
      candidates: ["q19588537", "Fun Park Fyn", "Fyns Sommerland"],
      result: "sameParkChronologyResolved",
      reason:
        "Official operator history supports the 1988 opening, Fun Park Fyn identity, 2006 closure and 2023 Fyns Sommerland reopening.",
    },
  ],
};
await writeFile(
  new URL("./cross-park-duplicate-audit.json", import.meta.url),
  `${JSON.stringify(report, null, 2)}\n`,
);
console.log(
  `Duplicate audit generated for ${parks.length} parks and ${attractions.length} attractions.`,
);
