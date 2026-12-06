import fs from "node:fs";

const commonsApi = "https://commons.wikimedia.org/w/api.php";
const attractionDir = new URL("../../../src/content/attractions/", import.meta.url);
const parkDir = new URL("../../../src/content/parks/", import.meta.url);
const outputPath = new URL("./commons-attraction-search-cache.json", import.meta.url);
const supportedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const supportedLicenses = new Set([
  "https://creativecommons.org/licenses/by-sa/2.0",
  "https://creativecommons.org/licenses/by-sa/3.0",
  "https://creativecommons.org/licenses/by-sa/4.0",
  "https://creativecommons.org/licenses/by/3.0",
  "https://creativecommons.org/licenses/by/4.0",
  "https://creativecommons.org/publicdomain/zero/1.0",
]);
const decode = (value = "") =>
  value
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
const metadataValue = (metadata, key) => decode(metadata?.[key]?.value ?? "");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const api = async (params) => {
  let last;
  for (const delay of [0, 500, 1500, 4000]) {
    if (delay) await wait(delay);
    const url = new URL(commonsApi);
    url.search = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      origin: "*",
      ...params,
    }).toString();
    const response = await fetch(url, {
      headers: {
        "User-Agent": "OADB Denmark attraction image audit/1.0 (https://github.com/frederik/oadb)",
      },
    });
    last = response;
    if (response.ok) return response.json();
    if (response.status !== 429) break;
  }
  throw new Error(`Commons HTTP ${last?.status ?? "unknown"}`);
};
const files = (dir) => fs.readdirSync(dir).filter((file) => file.endsWith(".json"));
const parks = new Map(
  files(parkDir)
    .map((file) => JSON.parse(fs.readFileSync(new URL(file, parkDir), "utf8")))
    .filter((park) => park.address?.countryCode === "DK")
    .map((park) => [park.id, park]),
);
const attractions = files(attractionDir)
  .map((file) => JSON.parse(fs.readFileSync(new URL(file, attractionDir), "utf8")))
  .filter(
    (attraction) => attraction.draft === false && attraction.parkId && parks.has(attraction.parkId),
  )
  .sort((a, b) =>
    `${parks.get(a.parkId).name} ${a.name}`.localeCompare(`${parks.get(b.parkId).name} ${b.name}`),
  );
const normalise = (value) =>
  value
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9æøå]+/gi, " ")
    .trim();
const generic =
  /^(playground|legeplads|adventure golf|golf|fodboldgolf|håndboldgolf|bowls|fodbold pool|minigolf|mini golf|petanque|shop|restaurant|café|cafe|toilet|parking|parkering|picnic|flower park|water playground|legeområde|play area|sand pit|bouncy castle|trampoline|trampolin|splash pad|water zone|pool|swimming pool)$/i;
const rows = [];
const batchSize = 6;
for (let offset = 0; offset < attractions.length; offset += batchSize) {
  const batch = attractions.slice(offset, offset + batchSize);
  const found = await Promise.all(
    batch.map(async (attraction) => {
      const park = parks.get(attraction.parkId);
      const query = `${park.name} ${attraction.name} Denmark`;
      const searchUrl = `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(query)}&title=Special:MediaSearch&type=image`;
      try {
        const payload = await api({
          generator: "search",
          gsrsearch: query,
          gsrnamespace: "6",
          gsrlimit: "5",
          prop: "imageinfo",
          iiprop: "url|mime|size|width|height|sha1|extmetadata",
          iiextmetadatafilter:
            "Artist|Credit|ImageDescription|LicenseShortName|LicenseUrl|UsageTerms|AttributionRequired|Copyrighted|Restrictions",
        });
        const pages = payload.query?.pages ?? [];
        return {
          attractionId: attraction.id,
          parkId: park.id,
          parkName: park.name,
          attractionName: attraction.name,
          searchedTerms: [query],
          query,
          searchUrl,
          resultCount: payload.query?.searchinfo?.totalhits ?? pages.length,
          results: pages.map((page) => {
            const info = page.imageinfo?.[0] ?? {};
            const metadata = info.extmetadata ?? {};
            const licenseUrl = metadataValue(metadata, "LicenseUrl")
              .replace(/^http:/, "https:")
              .replace(/\/$/, "");
            const restrictions = metadataValue(metadata, "Restrictions");
            const creator = metadataValue(metadata, "Artist") || metadataValue(metadata, "Credit");
            const eligible = Boolean(
              creator &&
              licenseUrl &&
              supportedLicenses.has(licenseUrl) &&
              !restrictions &&
              info.mime &&
              supportedMimeTypes.has(info.mime) &&
              info.size &&
              info.size <= 15 * 1024 * 1024 &&
              info.url &&
              info.descriptionurl &&
              info.sha1 &&
              info.width &&
              info.height,
            );
            const title = page.title ?? "";
            const haystack = normalise(`${title} ${metadataValue(metadata, "ImageDescription")}`);
            const exactName = normalise(attraction.name);
            const subjectMatch = exactName.length > 2 && haystack.includes(exactName);
            return {
              title,
              filePageUrl:
                info.descriptionurl ??
                `https://commons.wikimedia.org/wiki/${encodeURIComponent(title)}`,
              originalUrl: info.url ?? null,
              creator: creator || null,
              licenseName:
                metadataValue(metadata, "UsageTerms") ||
                metadataValue(metadata, "LicenseShortName") ||
                null,
              licenseUrl: licenseUrl || null,
              restrictions: restrictions || null,
              mimeType: info.mime ?? null,
              width: info.width ?? null,
              height: info.height ?? null,
              byteSize: info.size ?? null,
              sha1: info.sha1?.toLowerCase() ?? null,
              description: metadataValue(metadata, "ImageDescription") || null,
              eligibleByCommonsRules: eligible,
              subjectMatch,
              genericAttraction: generic.test(attraction.name),
            };
          }),
        };
      } catch (error) {
        return {
          attractionId: attraction.id,
          parkId: park.id,
          parkName: park.name,
          attractionName: attraction.name,
          searchedTerms: [query],
          query,
          searchUrl,
          resultCount: 0,
          results: [],
          error: String(error),
        };
      }
    }),
  );
  rows.push(...found);
  if ((offset + batchSize) % 60 === 0 || offset + batchSize >= attractions.length)
    console.log(
      `searched ${Math.min(offset + batchSize, attractions.length)}/${attractions.length}`,
    );
}
fs.writeFileSync(
  outputPath,
  `${JSON.stringify({ generatedAt: new Date().toISOString(), source: "Wikimedia Commons API", attractionsSearched: attractions.length, results: rows }, null, 2)}\n`,
);
console.log(
  JSON.stringify(
    {
      attractionsSearched: attractions.length,
      resultRows: rows.reduce((n, row) => n + row.results.length, 0),
      errors: rows.filter((row) => row.error).length,
    },
    null,
    2,
  ),
);
