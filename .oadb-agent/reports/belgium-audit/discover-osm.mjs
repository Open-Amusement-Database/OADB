import { writeFile } from "node:fs/promises";

const query = `[out:json][timeout:180];
area["ISO3166-1"="BE"][admin_level=2]->.belgium;
(
  nwr["tourism"="theme_park"](area.belgium);
  nwr["leisure"="water_park"](area.belgium);
);
out center tags;`;

const endpoints = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];
let response;
let endpoint;
for (const candidate of endpoints) {
  endpoint = candidate;
  response = await fetch(candidate, {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded;charset=UTF-8",
      "user-agent": "OADB-Belgium-Audit/1.0",
    },
    body: new URLSearchParams({ data: query }),
  });
  if (response.ok) break;
}
if (!response?.ok) throw new Error(`Overpass endpoints failed; last status ${response?.status}`);
const payload = await response.json();
const candidates = payload.elements
  .map((element) => ({
    osmId: `${element.type}:${element.id}`,
    name: element.tags?.name ?? element.tags?.["name:nl"] ?? element.tags?.["name:fr"] ?? null,
    classification: element.tags?.tourism ?? element.tags?.leisure ?? null,
    website: element.tags?.website ?? element.tags?.["contact:website"] ?? null,
    wikidataId: element.tags?.wikidata ?? null,
    lat: element.lat ?? element.center?.lat ?? null,
    lng: element.lon ?? element.center?.lon ?? null,
    identityState: "unresolvedDiscoveryCandidate",
    auditState: "unassigned",
  }))
  .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? "", "nl"));

const output = {
  generatedAt: new Date().toISOString(),
  source: {
    name: "OpenStreetMap Overpass: tourism=theme_park and leisure=water_park in Belgium",
    url: endpoint,
    reuse: "ODbL with attribution; pre-approved by the OADB research workflow",
    query,
  },
  candidates,
};
await writeFile(
  new URL("./osm-theme-park-candidates.json", import.meta.url),
  `${JSON.stringify(output, null, 2)}\n`,
);
console.log(`Wrote ${candidates.length} OSM discovery candidates.`);
