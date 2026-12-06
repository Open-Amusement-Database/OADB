import fs from "node:fs";
const cachePath = new URL("./commons-attraction-search-cache.json", import.meta.url);
const cache = JSON.parse(fs.readFileSync(cachePath, "utf8"));
const parks = new Map();
const parkDir = new URL("../../../src/content/parks/", import.meta.url);
for (const f of fs.readdirSync(parkDir).filter((f) => f.endsWith(".json"))) {
  const p = JSON.parse(fs.readFileSync(new URL(f, parkDir), "utf8"));
  if (p.address?.countryCode === "DK") parks.set(p.id, p);
}
const atDir = new URL("../../../src/content/attractions/", import.meta.url);
const existing = new Set(cache.results.map((r) => r.attractionId));
const ats = [];
for (const f of fs.readdirSync(atDir).filter((f) => f.endsWith(".json"))) {
  const a = JSON.parse(fs.readFileSync(new URL(f, atDir), "utf8"));
  if (a.draft === false && parks.has(a.parkId) && !existing.has(a.id)) ats.push(a);
}
const clean = (v = "") =>
  v
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
const val = (m, k) => clean(m?.[k]?.value ?? "");
const licenses = new Set([
  "https://creativecommons.org/licenses/by-sa/2.0",
  "https://creativecommons.org/licenses/by-sa/3.0",
  "https://creativecommons.org/licenses/by-sa/4.0",
  "https://creativecommons.org/licenses/by/3.0",
  "https://creativecommons.org/licenses/by/4.0",
  "https://creativecommons.org/publicdomain/zero/1.0",
]);
const mimes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);
const rows = [];
for (const a of ats) {
  const p = parks.get(a.parkId);
  const query = `${p.name} ${a.name} Denmark`;
  const url = new URL("https://commons.wikimedia.org/w/api.php");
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
      "Artist|Credit|ImageDescription|LicenseShortName|LicenseUrl|UsageTerms|Restrictions",
  }).toString();
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "OADB Denmark attraction image audit/1.0" },
    });
    const payload = await res.json();
    const pages = payload.query?.pages ?? [];
    rows.push({
      attractionId: a.id,
      parkId: p.id,
      parkName: p.name,
      attractionName: a.name,
      searchedTerms: [query],
      query,
      searchUrl: `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(query)}&title=Special:MediaSearch&type=image`,
      resultCount: payload.query?.searchinfo?.totalhits ?? pages.length,
      results: pages.map((page) => {
        const i = page.imageinfo?.[0] ?? {};
        const md = i.extmetadata ?? {};
        const lu = val(md, "LicenseUrl")
          .replace(/^http:/, "https:")
          .replace(/\/$/, "");
        const cr = val(md, "Artist") || val(md, "Credit");
        const rt = val(md, "Restrictions");
        return {
          title: page.title,
          filePageUrl: i.descriptionurl ?? null,
          originalUrl: i.url ?? null,
          creator: cr || null,
          licenseName: val(md, "UsageTerms") || val(md, "LicenseShortName") || null,
          licenseUrl: lu || null,
          restrictions: rt || null,
          mimeType: i.mime ?? null,
          width: i.width ?? null,
          height: i.height ?? null,
          byteSize: i.size ?? null,
          sha1: i.sha1?.toLowerCase() ?? null,
          description: val(md, "ImageDescription") || null,
          eligibleByCommonsRules: Boolean(
            cr &&
            licenses.has(lu) &&
            !rt &&
            mimes.has(i.mime) &&
            i.size &&
            i.size <= 15 * 1024 * 1024 &&
            i.url &&
            i.descriptionurl &&
            i.sha1 &&
            i.width &&
            i.height,
          ),
          subjectMatch: `${page.title} ${val(md, "ImageDescription")}`
            .toLowerCase()
            .includes(a.name.toLowerCase()),
        };
      }),
    });
  } catch (e) {
    rows.push({
      attractionId: a.id,
      parkId: p.id,
      parkName: p.name,
      attractionName: a.name,
      searchedTerms: [query],
      query,
      searchUrl: `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(query)}&title=Special:MediaSearch&type=image`,
      resultCount: 0,
      results: [],
      error: String(e),
    });
  }
  await new Promise((resolve) => setTimeout(resolve, 1000));
}
cache.results.push(...rows);
cache.attractionsSearched = cache.results.length;
cache.generatedAt = new Date().toISOString();
fs.writeFileSync(cachePath, `${JSON.stringify(cache, null, 2)}\n`);
console.log(JSON.stringify({ added: rows.length, total: cache.results.length }, null, 2));
