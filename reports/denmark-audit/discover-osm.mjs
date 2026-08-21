import { writeFile } from "node:fs/promises";

const query = `[out:json][timeout:120];
area["ISO3166-1"="DK"][admin_level=2]->.country;
nwr["tourism"="theme_park"](area.country);
out center tags;`;

const response = await fetch("https://overpass-api.de/api/interpreter", {
  method: "POST",
  headers: {
    "content-type": "application/x-www-form-urlencoded",
    "user-agent": "OADB Denmark estate audit (https://github.com/FrederikBolding/oadb)",
  },
  body: new URLSearchParams({ data: query }),
});
if (!response.ok) throw new Error(`Overpass returned ${response.status}`);
const payload = await response.json();
const candidates = payload.elements
  .map((element) => ({
    osmId: `${element.type}/${element.id}`,
    identityState: "discovery-candidate",
    auditState: "unassigned",
    name: element.tags?.name ?? null,
    alternateNames: [element.tags?.["name:da"], element.tags?.["name:en"]].filter(Boolean),
    website: element.tags?.website ?? element.tags?.["contact:website"] ?? null,
    wikidataId: element.tags?.wikidata ?? null,
    lat: element.lat ?? element.center?.lat ?? null,
    lng: element.lon ?? element.center?.lon ?? null,
    tags: element.tags ?? {},
  }))
  .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? "", "da"));

await writeFile(
  new URL("./osm-theme-park-candidates.json", import.meta.url),
  `${JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      source: {
        name: "OpenStreetMap Overpass: tourism=theme_park in Denmark",
        url: "https://overpass-api.de/",
        reuse: "ODbL with attribution",
        query,
      },
      candidates,
    },
    null,
    2,
  )}\n`,
);
console.log(`Discovered ${candidates.length} OSM theme-park candidates.`);
