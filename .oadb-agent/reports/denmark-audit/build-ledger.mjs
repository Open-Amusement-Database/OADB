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
const baseline = await readJson(new URL("./baseline.json", import.meta.url));
const candidates = await readJson(new URL("./scope-candidates.json", import.meta.url));
const scopeDecisions = await readJson(new URL("./scope-decisions.json", import.meta.url));
const osmDiscovery = await readJson(new URL("./osm-theme-park-candidates.json", import.meta.url));
const outOfScopeRepository = await readJson(
  new URL("./out-of-scope-repository-parks.json", import.meta.url),
);
const candidateScopeReconciliation = await readJson(
  new URL("./candidate-scope-reconciliation.json", import.meta.url),
);
const explicitRepositoryMatches = new Set(
  candidates.candidates.map((candidate) => candidate.repositoryParkId).filter(Boolean),
);
const parks = allParks.filter(
  ({ data }) => data.address?.countryCode === "DK" || explicitRepositoryMatches.has(data.id),
);
const normalizeName = (value) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("da")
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
  // Workers add fragments only to their assigned report paths.
}
const fragments = Object.fromEntries(
  await Promise.all(
    fragmentFiles.map(async (file) => {
      const fragment = await readJson(new URL(file, fragmentFolder));
      return [fragment.parkId ?? path.basename(file, ".json"), fragment];
    }),
  ),
);
for (const row of outOfScopeRepository.rows) {
  fragments[row.parkId] ??= {
    parkId: row.parkId,
    status: row.classification,
    completenessLanes: outOfScopeRepository.sharedLaneRule,
    inventoryBaseline: {
      currentOfficialAttractionCount: 0,
      repositoryAttractionCount: row.repositoryAttractionCount,
      remainingDiscrepancyCount: 0,
      sources: row.sourcesChecked,
    },
    remainingDecision: row.remainingDecision,
  };
}
const scopeByParkId = Object.fromEntries(scopeDecisions.rows.map((row) => [row.parkId, row]));
const candidateResultByName = new Map(
  candidateScopeReconciliation.rows.map((row) => [normalizeName(row.candidateName), row]),
);
const repositoryParks = parks
  .map(({ file, data }) => {
    const parkAttractions = attractions.filter(
      ({ data: attraction }) => attraction.parkId === data.id,
    );
    return {
      identityState: "repository-only",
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
      scopeDecision: scopeByParkId[data.id] ?? null,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, "da"));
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
  purpose: "Living evidence-reconciled ledger for the Denmark amusement/theme park estate audit",
  completionRule: "No row may remain unclassified; discovery states are not completion states.",
  counts: {
    repositoryDenmarkParks: repositoryParks.length,
    curatedCandidates: candidates.candidates.length,
    osmDiscoveryCandidates: osmCandidates.length,
    baselineRepositoryDenmarkAttractions: baseline.repositoryDenmarkAttractionCount,
    currentRepositoryDenmarkAttractions: repositoryParks.reduce(
      (sum, park) => sum + park.repositoryAttractionCount,
      0,
    ),
    parkFragmentsPresent: Object.keys(fragments).length,
  },
  discoverySources: candidates.discoverySources,
  repositoryParks,
  sourceOnlyCandidates: candidates.candidates.map((candidate) => {
    const matchedParkId =
      candidate.repositoryParkId ?? repositoryByName.get(normalizeName(candidate.name)) ?? null;
    const candidateResult = candidateResultByName.get(normalizeName(candidate.name)) ?? null;
    return {
      ...candidate,
      matchedParkId,
      identityState: matchedParkId
        ? "confirmed-match"
        : candidateResult
          ? "classified-candidate"
          : "source-only",
      auditState:
        matchedParkId && fragments[matchedParkId]
          ? "worker-fragment-present"
          : candidateResult
            ? candidateResult.classification
            : "unassigned",
      candidateResult,
    };
  }),
  osmDiscovery: { source: osmDiscovery.source, candidates: osmCandidates },
};
await writeFile(
  new URL("./master-ledger.json", import.meta.url),
  `${JSON.stringify(ledger, null, 2)}\n`,
);
console.log(
  `Ledger generated: ${ledger.counts.repositoryDenmarkParks} repository parks, ` +
    `${ledger.counts.curatedCandidates} curated candidates, ` +
    `${ledger.counts.osmDiscoveryCandidates} OSM candidates, ` +
    `${ledger.counts.currentRepositoryDenmarkAttractions} current repository attractions ` +
    `(${ledger.counts.baselineRepositoryDenmarkAttractions} at baseline).`,
);
