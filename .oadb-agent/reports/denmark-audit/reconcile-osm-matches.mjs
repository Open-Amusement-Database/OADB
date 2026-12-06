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
    .replace(/\b(dk|danmark|denmark)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const host = (value) => {
  try {
    return new URL(value).hostname.replace(/^www\./, "").toLocaleLowerCase();
  } catch {
    return null;
  }
};

const parkFolder = path.join(root, "src/content/parks");
const parks = (
  await Promise.all(
    (await readdir(parkFolder))
      .filter((file) => file.endsWith(".json"))
      .map((file) => readJson(path.join(parkFolder, file))),
  )
).filter((park) => park.address?.countryCode === "DK");
const osmUrl = new URL("./osm-theme-park-candidates.json", import.meta.url);
const osm = await readJson(osmUrl);
const changes = [];

for (const candidate of osm.candidates) {
  if (candidate.matchedParkId) continue;
  const matches = parks.filter((park) => {
    if (candidate.wikidataId && park.wikidataId === candidate.wikidataId) return true;
    if (candidate.name && normalize(park.name) === normalize(candidate.name)) return true;
    const candidateHost = host(candidate.website);
    return candidateHost && host(park.website) === candidateHost;
  });
  if (matches.length !== 1) continue;
  const [park] = matches;
  candidate.matchedParkId = park.id;
  candidate.auditState = "confirmed-match";
  candidate.auditReason = `${candidate.auditReason} Reconciled to repository park ${park.id} by unique official identity/name/website match.`;
  changes.push({ osmId: candidate.osmId, name: candidate.name, parkId: park.id });
}

await writeFile(osmUrl, `${JSON.stringify(osm, null, 2)}\n`);
await writeFile(
  new URL("./osm-match-reconciliation.json", import.meta.url),
  `${JSON.stringify({ generatedAt: new Date().toISOString(), changes }, null, 2)}\n`,
);
console.log(`Reconciled ${changes.length} OSM candidates to unique repository parks.`);
