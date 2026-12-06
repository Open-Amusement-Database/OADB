import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const cachePath = new URL("./commons-attraction-search-cache.json", import.meta.url);
const cache = JSON.parse(fs.readFileSync(cachePath, "utf8"));
const attractionDir = new URL("../../../src/content/attractions/", import.meta.url);
const imageDir = new URL("../../../src/content/images/", import.meta.url);
const uploadsDir = new URL("../../../public/uploads/", import.meta.url);
const supported = new Map([
  ["https://creativecommons.org/licenses/by-sa/2.0", "cc-by-sa-2-0"],
  ["https://creativecommons.org/licenses/by-sa/3.0", "cc-by-sa-3-0"],
  ["https://creativecommons.org/licenses/by-sa/4.0", "cc-by-sa-4-0"],
  ["https://creativecommons.org/licenses/by/3.0", "cc-by-3-0"],
  ["https://creativecommons.org/licenses/by/4.0", "cc-by-4-0"],
  ["https://creativecommons.org/publicdomain/zero/1.0", "cc0-1-0"],
]);
const mimeExtensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};
const badAttractions = new Set([
  "q131421777",
  "caterpillar-legoland-billund",
  "mini-boats-legoland-billund",
  "western-ride-legoland-billund",
  "tivoli-friheden-cobra",
  "tivoli-friheden-tyfonen",
  "q131454117",
  "knuthenborg-safaripark-vandlegeplads",
  "lego-duplo-peppa-pig-playground-legoland-billund",
  "duplo-playhouses-legoland-billund",
]);
const directTitleOverrides = new Map([
  ["q131466702", (candidate) => /Fårup Sommerland - Saven/i.test(candidate.title)],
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
const val = (metadata, key) => decode(metadata?.[key]?.value ?? "");
const sha1 = (bytes) => crypto.createHash("sha1").update(bytes).digest("hex");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const api = async (title) => {
  let last;
  for (const delay of [0, 1000, 3000, 7000]) {
    if (delay) await wait(delay);
    const url = new URL("https://commons.wikimedia.org/w/api.php");
    url.search = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      origin: "*",
      prop: "imageinfo",
      titles: title,
      iiprop: "url|mime|size|width|height|sha1|extmetadata",
      iiextmetadatafilter:
        "Artist|Credit|ImageDescription|LicenseShortName|LicenseUrl|UsageTerms|AttributionRequired|Copyrighted|Restrictions",
    }).toString();
    const response = await fetch(url, {
      headers: {
        "User-Agent": "OADB Denmark attraction image import/1.0 (https://github.com/frederik/oadb)",
      },
    });
    last = response;
    if (response.ok) return response.json();
    if (response.status !== 429) break;
  }
  throw new Error(`Commons HTTP ${last?.status ?? "unknown"}`);
};
const download = async (url) => {
  let last;
  for (const delay of [0, 1000, 4000, 9000]) {
    if (delay) await wait(delay);
    const response = await fetch(url, {
      headers: {
        "User-Agent": "OADB Denmark attraction image import/1.0 (https://github.com/frederik/oadb)",
      },
    });
    last = response;
    if (response.ok) return response;
    if (response.status !== 429) break;
  }
  throw new Error(`Download HTTP ${last?.status ?? "unknown"}`);
};
const attractions = new Map();
for (const file of fs.readdirSync(attractionDir).filter((file) => file.endsWith(".json"))) {
  const attraction = JSON.parse(fs.readFileSync(new URL(file, attractionDir), "utf8"));
  if (attraction.draft === false) attractions.set(attraction.id, { attraction, file });
}
const existingByUrl = new Map();
const existingByHash = new Map();
for (const file of fs.readdirSync(imageDir).filter((file) => file.endsWith(".json"))) {
  const image = JSON.parse(fs.readFileSync(new URL(file, imageDir), "utf8"));
  if (image.attributionUrl) existingByUrl.set(image.attributionUrl, image.id);
  if (image.path) {
    const upload = path.join(
      new URL("../../../", import.meta.url).pathname,
      image.path.replace(/^\//, ""),
    );
    if (fs.existsSync(upload)) existingByHash.set(sha1(fs.readFileSync(upload)), image.id);
  }
}
const selected = [];
for (const row of cache.results) {
  if (badAttractions.has(row.attractionId)) continue;
  for (const candidate of row.results) {
    if (!candidate.eligibleByCommonsRules || !candidate.subjectMatch) continue;
    if (
      directTitleOverrides.has(row.attractionId) &&
      !directTitleOverrides.get(row.attractionId)(candidate)
    )
      continue;
    if (
      /Windsor|Whitfield|Bayombong|caterpillar|AC Cobra|Dipsas|Tyfonen 1|Studio, Tyfonen|Tommy|Blue Cube|Bjorn Saven/i.test(
        `${candidate.title} ${candidate.description ?? ""}`,
      )
    )
      continue;
    selected.push({ row, candidate });
  }
}
const imported = [];
const failures = [];
for (const { row, candidate } of selected) {
  try {
    const payload = await api(candidate.title);
    const page = payload.query?.pages?.[0];
    const info = page?.imageinfo?.[0];
    if (!page || page.missing || !info) throw new Error("Commons file missing");
    const md = info.extmetadata ?? {};
    const creator = val(md, "Artist") || val(md, "Credit");
    const licenseUrl = val(md, "LicenseUrl")
      .replace(/^http:/, "https:")
      .replace(/\/$/, "");
    const restrictions = val(md, "Restrictions");
    const licenseId = supported.get(licenseUrl);
    if (
      !creator ||
      !licenseId ||
      restrictions ||
      !mimeExtensions[info.mime] ||
      !info.size ||
      info.size > 15 * 1024 * 1024 ||
      !info.url ||
      !info.descriptionurl ||
      !info.sha1 ||
      !info.width ||
      !info.height
    )
      throw new Error("Commons eligibility changed");
    const digest = info.sha1.toLowerCase();
    let imageId = existingByUrl.get(info.descriptionurl) ?? existingByHash.get(digest);
    let reused = Boolean(imageId);
    if (!imageId) {
      const response = await download(info.url);
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length !== info.size || sha1(bytes) !== digest)
        throw new Error("Downloaded bytes failed size/SHA-1 verification");
      imageId = crypto.randomUUID();
      fs.writeFileSync(
        path.join(uploadsDir.pathname, `${imageId}${mimeExtensions[info.mime]}`),
        bytes,
      );
      const image = {
        id: imageId,
        draft: false,
        path: `/uploads/${imageId}${mimeExtensions[info.mime]}`,
        description: val(md, "ImageDescription") || undefined,
        attribution: creator,
        attributionUrl: info.descriptionurl,
        licenseId,
        sources: [
          {
            name: `Wikimedia Commons — ${page.title ?? candidate.title}`,
            url: info.descriptionurl,
            description: "Original image and licensing metadata; revalidated at import.",
          },
        ],
        history: [],
      };
      fs.writeFileSync(new URL(`${imageId}.json`, imageDir), `${JSON.stringify(image, null, 2)}\n`);
      existingByUrl.set(info.descriptionurl, imageId);
      existingByHash.set(digest, imageId);
    }
    const target = attractions.get(row.attractionId);
    if (!target) throw new Error("Attraction missing");
    target.attraction.imageIds = [...new Set([...(target.attraction.imageIds ?? []), imageId])];
    if (!target.attraction.primaryImageId) target.attraction.primaryImageId = imageId;
    fs.writeFileSync(
      new URL(target.file, attractionDir),
      `${JSON.stringify(target.attraction, null, 2)}\n`,
    );
    imported.push({
      attractionId: row.attractionId,
      parkId: row.parkId,
      attractionName: row.attractionName,
      imageId,
      title: candidate.title,
      filePageUrl: info.descriptionurl,
      originalUrl: info.url,
      creator,
      licenseName: val(md, "UsageTerms") || val(md, "LicenseShortName") || null,
      licenseUrl,
      licenseId,
      restrictions: restrictions || null,
      mimeType: info.mime,
      width: info.width,
      height: info.height,
      byteSize: info.size,
      sha1: digest,
      description: val(md, "ImageDescription") || null,
      reused,
    });
  } catch (error) {
    failures.push({ attractionId: row.attractionId, title: candidate.title, error: String(error) });
  }
}
fs.writeFileSync(
  new URL("./commons-attraction-imports.json", import.meta.url),
  `${JSON.stringify({ importedAt: new Date().toISOString(), selectedCandidates: selected.length, imported, failures }, null, 2)}\n`,
);
console.log(
  JSON.stringify(
    {
      selected: selected.length,
      imported: imported.length,
      failures: failures.length,
      newImages: imported.filter((item) => !item.reused).length,
    },
    null,
    2,
  ),
);
