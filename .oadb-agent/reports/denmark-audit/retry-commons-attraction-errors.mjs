import fs from "node:fs";
const path = new URL("./commons-attraction-search-cache.json", import.meta.url);
const data = JSON.parse(fs.readFileSync(path, "utf8"));
const apiUrl = "https://commons.wikimedia.org/w/api.php";
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const api = async (query) => {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    await wait(attempt ? 5000 : 2000);
    const url = new URL(apiUrl);
    url.search = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      origin: "*",
      generator: "search",
      gsrsearch: query,
      gsrnamespace: "6",
      gsrlimit: "5",
      prop: "imageinfo",
      iiprop: "url|mime|size|width|height|sha1|extmetadata",
      iiextmetadatafilter:
        "Artist|Credit|ImageDescription|LicenseShortName|LicenseUrl|UsageTerms|AttributionRequired|Copyrighted|Restrictions",
    }).toString();
    const response = await fetch(url, {
      headers: {
        "User-Agent": "OADB Denmark attraction image audit/1.0 (https://github.com/frederik/oadb)",
      },
    });
    if (response.ok) return response.json();
  }
  throw new Error("Commons remained unavailable after retries");
};
const clean = (value = "") =>
  value
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
const val = (metadata, key) => clean(metadata?.[key]?.value ?? "");
const licenses = new Set([
  "https://creativecommons.org/licenses/by-sa/2.0",
  "https://creativecommons.org/licenses/by-sa/3.0",
  "https://creativecommons.org/licenses/by-sa/4.0",
  "https://creativecommons.org/licenses/by/3.0",
  "https://creativecommons.org/licenses/by/4.0",
  "https://creativecommons.org/publicdomain/zero/1.0",
]);
const mime = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);
const normalise = (value) =>
  value
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9æøå]+/gi, " ")
    .trim();
const generic =
  /^(playground|legeplads|adventure golf|golf|fodboldgolf|håndboldgolf|bowls|fodbold pool|minigolf|mini golf|petanque|shop|restaurant|café|cafe|toilet|parking|parkering|picnic|flower park|water playground|legeområde|play area|sand pit|bouncy castle|trampoline|trampolin|splash pad|water zone|pool|swimming pool)$/i;
for (const row of data.results.filter((row) => row.error)) {
  try {
    const payload = await api(row.query);
    const pages = payload.query?.pages ?? [];
    row.resultCount = payload.query?.searchinfo?.totalhits ?? pages.length;
    row.results = pages.map((page) => {
      const info = page.imageinfo?.[0] ?? {};
      const md = info.extmetadata ?? {};
      const licenseUrl = val(md, "LicenseUrl")
        .replace(/^http:/, "https:")
        .replace(/\/$/, "");
      const restrictions = val(md, "Restrictions");
      const creator = val(md, "Artist") || val(md, "Credit");
      const eligibleByCommonsRules = Boolean(
        creator &&
        licenses.has(licenseUrl) &&
        !restrictions &&
        mime.has(info.mime) &&
        info.size &&
        info.size <= 15 * 1024 * 1024 &&
        info.url &&
        info.descriptionurl &&
        info.sha1 &&
        info.width &&
        info.height,
      );
      const title = page.title ?? "";
      return {
        title,
        filePageUrl:
          info.descriptionurl ?? `https://commons.wikimedia.org/wiki/${encodeURIComponent(title)}`,
        originalUrl: info.url ?? null,
        creator: creator || null,
        licenseName: val(md, "UsageTerms") || val(md, "LicenseShortName") || null,
        licenseUrl: licenseUrl || null,
        restrictions: restrictions || null,
        mimeType: info.mime ?? null,
        width: info.width ?? null,
        height: info.height ?? null,
        byteSize: info.size ?? null,
        sha1: info.sha1?.toLowerCase() ?? null,
        description: val(md, "ImageDescription") || null,
        eligibleByCommonsRules,
        subjectMatch: normalise(`${title} ${val(md, "ImageDescription")}`).includes(
          normalise(row.attractionName),
        ),
        genericAttraction: generic.test(row.attractionName),
      };
    });
    delete row.error;
    console.log(`retried ${row.attractionId}`);
  } catch (error) {
    row.error = String(error);
    console.log(`still failed ${row.attractionId}`);
  }
}
data.generatedAt = new Date().toISOString();
fs.writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
console.log(JSON.stringify({ errors: data.results.filter((row) => row.error).length }, null, 2));
