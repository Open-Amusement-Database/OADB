import fs from "node:fs";

const auditDir = new URL("./", import.meta.url);
const cache = JSON.parse(
  fs.readFileSync(new URL("./commons-park-search-cache.json", auditDir), "utf8"),
);
const imports = JSON.parse(
  fs.readFileSync(new URL("./commons-park-imports.json", auditDir), "utf8"),
);
const parkFiles = fs
  .readdirSync(new URL("../../../src/content/parks/", import.meta.url))
  .filter((file) => file.endsWith(".json"));
const parkRecords = parkFiles
  .map((file) =>
    JSON.parse(
      fs.readFileSync(new URL(file, new URL("../../../src/content/parks/", import.meta.url)), "utf8"),
    ),
  )
  .filter((park) => park.address?.countryCode === "DK");
const parkIds = new Set(parkRecords.map((park) => park.id));
const probableOutOfScope = new Set([
  "q23754151",
  "q12309590",
  "q1553178",
  "q12322793",
  "q12301345",
  "q133260078",
]);
const scopeReview = new Set(["q51127878"]);
const nameMatch = (park, result) => {
  const haystack = `${result.title ?? ""} ${result.description ?? ""}`.toLowerCase();
  if (["q12301022", "q17312081", "alhambra-park-amager"].includes(park.parkId)) return false;
  const terms = park.name
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((term) => term.length > 3 && !["park", "denmark", "the", "and"].includes(term));
  return terms.some((term) => haystack.includes(term));
};

const workerProposals = [
  {
    parkId: "q6206829",
    filePageUrl:
      "https://commons.wikimedia.org/wiki/File:Bornholm_Br%C3%A6ndesg%C3%A5rdshaven_asv2024-07.jpg",
    status: "reviewRequired",
    reason:
      "Unambiguous park subject, but Free Art License is not supported by src/studio/commons.ts.",
  },
  {
    parkId: "q1777677",
    filePageUrl: "https://commons.wikimedia.org/wiki/File:Knuthenborg_Safaripark_entrance.jpg",
    status: "reviewRequired",
    reason:
      "Unambiguous park entrance, but CC BY-SA 2.5 is not supported by src/studio/commons.ts.",
  },
  {
    parkId: "q3529963",
    filePageUrl: "https://commons.wikimedia.org/wiki/File:Tivoli_friheden.JPG",
    status: "reviewRequired",
    reason:
      "Park entrance candidate is marked Public domain (PD-self), but the file does not expose a supported Creative Commons/CC0 license URL.",
  },
];

const importedByPark = new Map();
for (const item of imports.imported)
  importedByPark.set(item.parkId, [...(importedByPark.get(item.parkId) ?? []), item]);
const importedUrls = new Set(imports.imported.map((item) => item.filePageUrl));
const workerByPark = new Map();
for (const item of workerProposals)
  workerByPark.set(item.parkId, [...(workerByPark.get(item.parkId) ?? []), item]);

const reasonFor = (result) => {
  if (result.eligibleByCommonsRules)
    return "Metadata satisfies the Commons importer checks; subject fit still requires the park-level match recorded below.";
  if (!result.creator) return "No named creator in Commons metadata.";
  if (!result.licenseUrl) return "Commons metadata lacks a complete license URL.";
  if (result.restrictions) return `Additional Commons restrictions: ${result.restrictions}`;
  return "Not eligible under src/studio/commons.ts (unsupported format, incomplete metadata, or upload limit).";
};

const parks = cache.results.map((park) => {
  const imported = importedByPark.get(park.parkId) ?? [];
  const worker = workerByPark.get(park.parkId) ?? [];
  const eligible = park.results.filter((result) => result.eligibleByCommonsRules);
  const matchedEligible = eligible.filter((result) => nameMatch(park, result));
  const status = probableOutOfScope.has(park.parkId)
    ? "notApplicableOutOfScope"
    : imported.length
      ? "imported"
      : worker.length || scopeReview.has(park.parkId)
        ? "reviewRequired"
        : matchedEligible.length
          ? "reviewRequired"
          : "notFound";
  return {
    parkId: park.parkId,
    name: park.name,
    searchedTerms: [park.query],
    searchUrl: park.searchUrl,
    resultCount: park.resultCount,
    status,
    importedImageIds: imported.map((item) => item.imageId),
    importedCandidates: imported.map(
      ({
        imageId,
        file,
        role,
        subjectFit,
        filePageUrl,
        originalUrl,
        creator,
        licenseName,
        licenseUrl,
        licenseId,
        mimeType,
        width,
        height,
        byteSize,
        sha1,
        restrictions,
      }) => ({
        imageId,
        file,
        role,
        subjectFit,
        filePageUrl,
        originalUrl,
        creator,
        licenseName,
        licenseUrl,
        licenseId,
        mimeType,
        width,
        height,
        byteSize,
        sha1,
        restrictions,
      }),
    ),
    workerReviewCandidates: worker,
    searchCandidates: park.results.map((result) => ({
      filePageUrl: result.filePageUrl,
      title: result.title,
      creator: result.creator,
      licenseName: result.licenseName,
      licenseUrl: result.licenseUrl,
      mimeType: result.mimeType,
      width: result.width,
      height: result.height,
      byteSize: result.byteSize,
      sha1: result.sha1,
      eligibleByCommonsRules: result.eligibleByCommonsRules,
      subjectNameMatch: nameMatch(park, result),
      reason: probableOutOfScope.has(park.parkId)
        ? "Park is outside the amusement/theme-park image scope; search results are retained for audit only."
        : reasonFor(result),
    })),
    limitation:
      status === "notFound"
        ? "No eligible park-level image matching the represented Danish venue was found in the top Commons search results for the searched term."
        : undefined,
  };
});

// Preserve all already-proposed Commons file-page candidates, but defer attraction-level records.
const seen = new Set();
const deferredAttractionCandidates = [];
const walk = (value) => {
  if (!value || typeof value !== "object") return;
  if (!Array.isArray(value)) {
    const filePageUrl = value.filePageUrl ?? value.filePage;
    if (filePageUrl && !seen.has(filePageUrl) && !importedUrls.has(filePageUrl)) {
      seen.add(filePageUrl);
      const subjectId = value.subjectId ?? value.id ?? null;
      const subject = value.subject ?? value.name ?? subjectId ?? "unidentified candidate";
      const parkLevel =
        (subjectId && parkIds.has(subjectId)) ||
        /^(?:BonBon-Land|Fårup Sommerland|Jesperhus|Dyrehavsbakken|Tivoli Friheden|Tivoli Gardens|Universe|LEGOLAND|Legoland|Djurs Sommerland|Sommerland Syd|LEGO House|Birkegårdens Haver|Knuthenborg Safaripark)/i.test(
          subject,
        );
      if (!parkLevel)
        deferredAttractionCandidates.push({
          subjectId,
          subject,
          filePageUrl,
          originalUrl: value.originalUrl ?? value.original ?? null,
          status: "deferred-attraction",
          reason:
            "Attraction-level Commons candidates are recorded for a later attraction image pass; this assignment imports park images only.",
        });
    }
    for (const child of Object.values(value)) walk(child);
  } else value.forEach(walk);
};
for (const file of fs
  .readdirSync(new URL("./parks/", auditDir))
  .filter((file) => file.endsWith(".json")))
  walk(JSON.parse(fs.readFileSync(new URL(`./parks/${file}`, auditDir), "utf8")));
walk(JSON.parse(fs.readFileSync(new URL("./master-ledger.json", auditDir), "utf8")));

const eligibleSearchResults = parks.reduce(
  (n, park) =>
    n + park.searchCandidates.filter((candidate) => candidate.eligibleByCommonsRules).length,
  0,
);
const report = {
  generatedAt: new Date().toISOString(),
  scope:
    "Park-level Wikimedia Commons audit for every Denmark park currently represented in src/content/parks. Attraction-level proposals are preserved as deferred and are not imported.",
  rules: {
    source:
      "Wikimedia Commons API plus worker proposals; OSM/Wikidata were not used as image licenses.",
    eligibility:
      "Applied src/studio/commons.ts: named creator, complete supported CC/CC0 license, no restrictions, supported MIME, metadata completeness, <=15 MB, downloaded byte-size and SHA-1 match.",
    deduplication:
      "Existing image attributionUrl and downloaded SHA-1 were checked; imported records are reused by Commons file-page URL.",
  },
  counts: {
    parksSearched: parks.length,
    parksImported: parks.filter((park) => park.status === "imported").length,
    parksReviewRequired: parks.filter((park) => park.status === "reviewRequired").length,
    parksNotFound: parks.filter((park) => park.status === "notFound").length,
    parksNotApplicableOutOfScope: parks.filter((park) => park.status === "notApplicableOutOfScope")
      .length,
    imagesImported: imports.imported.length,
    imagesReusedDuringFinalVerification: imports.imported.filter((item) => item.reused).length,
    eligibleSearchResults,
    workerReviewCandidates: workerProposals.length,
    deferredAttractionCandidates: deferredAttractionCandidates.length,
  },
  parks,
  deferredAttractionCandidates,
  importedImages: imports.imported,
};
fs.writeFileSync(
  new URL("./shared-commons-park-image-audit.json", auditDir),
  `${JSON.stringify(report, null, 2)}\n`,
);
console.log(JSON.stringify(report.counts, null, 2));
