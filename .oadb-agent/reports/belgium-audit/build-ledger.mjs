import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../../..");
const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));
const readCollection = async (name) => {
  const folder = path.join(root, "src/content", name);
  return Promise.all(
    (await readdir(folder))
      .filter((file) => file.endsWith(".json"))
      .map(async (file) => ({
        file: `src/content/${name}/${file}`,
        data: await readJson(path.join(folder, file)),
      })),
  );
};

const allParks = await readCollection("parks");
const attractions = await readCollection("attractions");
const candidates = await readJson(new URL("./scope-candidates.json", import.meta.url));
const osmDiscovery = await readJson(new URL("./osm-theme-park-candidates.json", import.meta.url));
const explicitRepositoryMatches = new Set(
  candidates.candidates.map((candidate) => candidate.repositoryParkId).filter(Boolean),
);
const parks = allParks.filter(
  ({ data }) => data.address?.countryCode === "BE" || explicitRepositoryMatches.has(data.id),
);
const normalizeName = (value) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("nl")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const hostname = (value) => {
  try {
    return new URL(value).hostname.replace(/^www\./, "").toLocaleLowerCase();
  } catch {
    return null;
  }
};
const distanceKm = (a, b) => {
  if (a.lat == null || a.lng == null || b.lat == null || b.lng == null) return null;
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const dLat = radians(b.lat - a.lat);
  const dLng = radians(b.lng - a.lng);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
};
const fragmentFolder = new URL("./parks/", import.meta.url);
let fragmentFiles = [];
try {
  fragmentFiles = (await readdir(fragmentFolder)).filter((file) => file.endsWith(".json"));
} catch {
  // Workers create fragments only when the coordinator assigns a report file.
}
const fragments = Object.fromEntries(
  await Promise.all(
    fragmentFiles.map(async (file) => {
      const fragment = await readJson(new URL(file, fragmentFolder));
      return [fragment.parkId ?? path.basename(file, ".json"), fragment];
    }),
  ),
);
const repositoryParks = parks
  .map(({ file, data }) => {
    const parkAttractions = attractions.filter(
      ({ data: attraction }) => attraction.parkId === data.id,
    );
    return {
      identityState:
        data.address?.countryCode === "BE"
          ? "repository-only"
          : "confirmedBelgiumRecordMissingCountry",
      parkId: data.id,
      name: data.name,
      status: data.status,
      draft: data.draft,
      parkFile: file,
      repositoryAttractionCount: parkAttractions.length,
      repositoryAttractionFiles: parkAttractions.map(({ file: attractionFile }) => attractionFile),
      auditState: fragments[data.id] ? "worker-fragment-present" : "unassigned",
      website: data.website ?? null,
      geo: data.geo ?? null,
      workerFragment: fragments[data.id] ?? null,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, "nl"));
const repositoryByName = new Map(
  repositoryParks.map((park) => [normalizeName(park.name), park.parkId]),
);
const curatedByName = new Map(
  candidates.candidates.map((candidate) => [normalizeName(candidate.name), candidate.name]),
);
const osmCandidates = osmDiscovery.candidates.map((candidate) => {
  const normalized = candidate.name ? normalizeName(candidate.name) : "";
  const repositoryParkId = normalized ? repositoryByName.get(normalized) : null;
  const curatedCandidateName = normalized ? curatedByName.get(normalized) : null;
  const candidateHost = hostname(candidate.website);
  const websiteMatchParkIds = candidateHost
    ? repositoryParks
        .filter((park) => hostname(park.website) === candidateHost)
        .map((park) => park.parkId)
    : [];
  const nearbyRepositoryParks = repositoryParks
    .map((park) => ({ parkId: park.parkId, distanceKm: distanceKm(candidate, park.geo ?? {}) }))
    .filter((match) => match.distanceKm != null && match.distanceKm <= 1)
    .sort((a, b) => a.distanceKm - b.distanceKm);
  return {
    ...candidate,
    identityState: repositoryParkId
      ? "confirmedExactNameMatch"
      : curatedCandidateName
        ? "confirmedCandidateMatch"
        : candidate.identityState,
    repositoryParkId,
    curatedCandidateName,
    websiteMatchParkIds,
    nearbyRepositoryParks,
  };
});
const ledger = {
  generatedAt: new Date().toISOString(),
  purpose: "Living evidence-reconciled ledger for the Belgium amusement/theme park estate audit",
  completionRule: "No row may remain unclassified; discovery states are not completion states.",
  counts: {
    repositoryBelgiumParks: repositoryParks.length,
    sourceOnlyCandidates: candidates.candidates.length,
    osmDiscoveryCandidates: osmCandidates.length,
    baselineRepositoryBelgiumAttractions: 244,
    currentRepositoryBelgiumAttractions: repositoryParks.reduce(
      (sum, park) => sum + park.repositoryAttractionCount,
      0,
    ),
    currentNonDraftBelgiumAttractions: attractions.filter(
      ({ data }) =>
        repositoryParks.some((park) => park.parkId === data.parkId) && data.draft === false,
    ).length,
    currentDraftBelgiumAttractions: attractions.filter(
      ({ data }) =>
        repositoryParks.some((park) => park.parkId === data.parkId) && data.draft === true,
    ).length,
    parkFragmentsPresent: Object.keys(fragments).length,
  },
  discoverySources: candidates.discoverySources,
  repositoryParks,
  sourceOnlyCandidates: candidates.candidates.map((candidate) => {
    const repositoryParkId =
      candidate.repositoryParkId ?? repositoryByName.get(normalizeName(candidate.name)) ?? null;
    return {
      ...candidate,
      identityState: repositoryParkId ? "confirmedRepositoryMatch" : candidate.initialDisposition,
      repositoryParkId,
      auditState: repositoryParkId
        ? fragments[repositoryParkId]
          ? "worker-fragment-present"
          : "repository-match-unassigned"
        : "unassigned",
    };
  }),
  osmDiscovery: { source: osmDiscovery.source, candidates: osmCandidates },
};
await writeFile(
  new URL("./master-ledger.json", import.meta.url),
  `${JSON.stringify(ledger, null, 2)}\n`,
);
console.log(
  `Ledger generated: ${ledger.counts.repositoryBelgiumParks} repository parks, ` +
    `${ledger.counts.sourceOnlyCandidates} curated candidates, ` +
    `${ledger.counts.osmDiscoveryCandidates} OSM candidates, ` +
    `${ledger.counts.currentRepositoryBelgiumAttractions} current repository attractions.`,
);
