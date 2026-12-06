import fs from "node:fs";

const commonsApi = "https://commons.wikimedia.org/w/api.php";
const parksDir = new URL("../../../src/content/parks/", import.meta.url);
const outputPath = new URL("./commons-park-search-cache.json", import.meta.url);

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
const api = async (params) => {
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
      "User-Agent": "OADB Denmark park image audit/1.0 (https://github.com/frederik/oadb)",
    },
  });
  if (!response.ok) throw new Error(`Commons HTTP ${response.status}`);
  return response.json();
};

const parks = fs
  .readdirSync(parksDir)
  .filter((file) => file.endsWith(".json"))
  .map((file) => JSON.parse(fs.readFileSync(new URL(file, parksDir), "utf8")))
  .filter((park) => park.address?.countryCode === "DK")
  .sort((a, b) => a.name.localeCompare(b.name));

const results = [];
for (const park of parks) {
  const query = `${park.name} Denmark`;
  try {
    const payload = await api({
      generator: "search",
      gsrsearch: query,
      gsrnamespace: "6",
      gsrlimit: "8",
      prop: "imageinfo",
      iiprop: "url|mime|size|width|height|sha1|extmetadata",
      iiextmetadatafilter:
        "Artist|Credit|ImageDescription|LicenseShortName|LicenseUrl|UsageTerms|AttributionRequired|Copyrighted|Restrictions",
    });
    const pages = payload.query?.pages ?? [];
    results.push({
      parkId: park.id,
      name: park.name,
      query,
      searchUrl: `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(query)}&title=Special:MediaSearch&type=image`,
      resultCount: payload.query?.searchinfo?.totalhits ?? pages.length,
      results: pages.map((page) => {
        const info = page.imageinfo?.[0] ?? {};
        const metadata = info.extmetadata ?? {};
        const licenseUrl = metadataValue(metadata, "LicenseUrl").replace(/\/$/, "");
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
        return {
          title: page.title,
          filePageUrl:
            info.descriptionurl ??
            `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title ?? "")}`,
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
        };
      }),
    });
  } catch (error) {
    results.push({
      parkId: park.id,
      name: park.name,
      query,
      searchUrl: `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(query)}&title=Special:MediaSearch&type=image`,
      error: String(error),
      results: [],
    });
  }
}
fs.writeFileSync(
  outputPath,
  `${JSON.stringify({ generatedAt: new Date().toISOString(), source: "Wikimedia Commons API", parksSearched: parks.length, results }, null, 2)}\n`,
);
console.log(
  JSON.stringify(
    {
      parksSearched: parks.length,
      resultRows: results.reduce((n, row) => n + row.results.length, 0),
      errors: results.filter((row) => row.error).map((row) => row.parkId),
    },
    null,
    2,
  ),
);
