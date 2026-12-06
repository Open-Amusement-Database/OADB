import fs from "node:fs";
const attractionDir = new URL("../../../src/content/attractions/", import.meta.url);
const parkDir = new URL("../../../src/content/parks/", import.meta.url);
const search = JSON.parse(
  fs.readFileSync(new URL("./commons-attraction-search-cache.json", import.meta.url), "utf8"),
);
const imports = JSON.parse(
  fs.readFileSync(new URL("./commons-attraction-imports.json", import.meta.url), "utf8"),
);
const parkSearch = JSON.parse(
  fs.readFileSync(new URL("./commons-park-search-cache.json", import.meta.url), "utf8"),
);
const parks = new Map();
for (const file of fs.readdirSync(parkDir).filter((file) => file.endsWith(".json"))) {
  const park = JSON.parse(fs.readFileSync(new URL(file, parkDir), "utf8"));
  if (park.address?.countryCode === "DK") parks.set(park.id, park);
}
const attractions = new Map();
for (const file of fs.readdirSync(attractionDir).filter((file) => file.endsWith(".json"))) {
  const attraction = JSON.parse(fs.readFileSync(new URL(file, attractionDir), "utf8"));
  if (attraction.draft === false && attraction.parkId && parks.has(attraction.parkId))
    attractions.set(attraction.id, attraction);
}
const importsByAttraction = new Map();
for (const item of imports.imported)
  importsByAttraction.set(item.attractionId, [
    ...(importsByAttraction.get(item.attractionId) ?? []),
    item,
  ]);
const generic =
  /(^|\b)(playground|legeplads|legeområde|play area|sand pit|bouncy castle|hoppepude|trampolin|trampoline|splash pad|water playground|vandlegeplads|water zone|swimming pool|pool|badeland|sauna|adventure golf|golf|fodboldgolf|håndboldgolf|discgolf|krolf|minigolf|mini golf|petanque|bowls|fodbold pool|kajak|kano|mooncar|rullerør|rutschebaner?|skovlabyrint|labyrint|tarzanbane|klatre|klatrenet|samarbejdsklatring|sansesti|skattejagt|sommerspil|stjernegåde|venskabsdyst|udspring|zorbing|hunde-parkour|aktivitetshuset|5-kamp|pyramiden|puslespil|tangram|domino|skak|kryds og bolle|4 på stribe|mega|shop|restaurant|café|cafe|toilet|parking|parkering|picnic)(\b|$)/i;
const rows = [];
for (const attraction of attractions.values()) {
  const row = search.results.find((candidate) => candidate.attractionId === attraction.id);
  const foundImports = importsByAttraction.get(attraction.id) ?? [];
  const candidates = row?.results ?? [];
  let status;
  let reason;
  if (foundImports.length) {
    status = "imported";
    reason = `Imported ${foundImports.length} directly matching Commons image${foundImports.length === 1 ? "" : "s"}; metadata, supported license, dimensions, byte size, and SHA-1 revalidated immediately before import.`;
  } else if (row?.error) {
    status = "reviewRequired";
    reason = `Commons search error requires retry: ${row.error}`;
  } else if (
    candidates.some(
      (candidate) =>
        candidate.eligibleByCommonsRules &&
        (candidate.subjectMatch ||
          candidate.title.toLowerCase().includes(attraction.name.toLowerCase())),
    )
  ) {
    status = "reviewRequired";
    reason =
      "Commons returned eligible metadata but the result was not imported because the attraction/image subject match remains ambiguous; inspect the candidate before import.";
  } else if (generic.test(attraction.name)) {
    status = "notApplicable";
    reason =
      "Generic activity, play, sport, amenity, or water/play area; search recorded without treating it as a substantive named ride, building, show, or exhibit.";
  } else {
    status = "notFound";
    reason = candidates.length
      ? "Commons returned no unambiguous eligible image after subject and license screening."
      : "No Commons file result was returned for the park-plus-attraction search.";
  }
  rows.push({
    attractionId: attraction.id,
    parkId: attraction.parkId,
    parkName: parks.get(attraction.parkId).name,
    attractionName: attraction.name,
    status,
    reason,
    searchedTerms: row?.searchedTerms ?? [
      `${parks.get(attraction.parkId).name} ${attraction.name} Denmark`,
    ],
    searchUrl: row?.searchUrl ?? null,
    resultCount: row?.resultCount ?? 0,
    searchResults: candidates.map((candidate) => ({
      ...candidate,
      disposition: foundImports.some((item) => item.filePageUrl === candidate.filePageUrl)
        ? "imported"
        : candidate.eligibleByCommonsRules
          ? "reviewRequired"
          : "screenedOut",
    })),
    importedImages: foundImports,
  });
}
const counts = Object.fromEntries(
  ["imported", "reviewRequired", "notFound", "notApplicable"].map((status) => [
    status,
    rows.filter((row) => row.status === status).length,
  ]),
);
const report = {
  generatedAt: new Date().toISOString(),
  source: "Wikimedia Commons API",
  scope:
    "Every non-draft Denmark attraction attached to a current Denmark park; named rides, buildings, shows, exhibits, and substantive attractions prioritized over generic activities.",
  rules: {
    statuses: ["imported", "reviewRequired", "notFound", "notApplicable"],
    imageEligibility:
      "Named creator, supported MIME, complete Commons file/original URLs, exact supported CC BY/CC BY-SA/CC0 license, no restrictions, <=15 MB, dimensions and SHA-1 verified against downloaded bytes immediately before import; deduplicated by Commons file URL and SHA-1.",
    parkSearchCoverage:
      "Park-level Commons searches included for every current Denmark park, including parks added during the OSM-derived audit.",
  },
  attractionsSearched: rows.length,
  statusCounts: counts,
  importedImageCount: imports.imported.length,
  newImageCount: imports.imported.filter((item) => !item.reused).length,
  importFailures: imports.failures,
  attractions: rows,
  parkLevelSearches: parkSearch.results,
  parkLevelSearchSummary: {
    parksSearched: parkSearch.results.length,
    resultRows: parkSearch.results.reduce((n, row) => n + row.results.length, 0),
    errors: parkSearch.results.filter((row) => row.error).map((row) => row.parkId),
  },
};
fs.writeFileSync(
  new URL("./shared-commons-attraction-image-audit.json", import.meta.url),
  `${JSON.stringify(report, null, 2)}\n`,
);
console.log(
  JSON.stringify(
    {
      attractionsSearched: rows.length,
      statusCounts: counts,
      importedImages: imports.imported.length,
      parkLevelParksSearched: parkSearch.results.length,
    },
    null,
    2,
  ),
);
