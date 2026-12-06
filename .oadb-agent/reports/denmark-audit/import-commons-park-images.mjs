import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const commonsApi = "https://commons.wikimedia.org/w/api.php";
const uploadsDir = new URL("../../../public/uploads/", import.meta.url);
const imageDir = new URL("../../../src/content/images/", import.meta.url);
const parkDir = new URL("../../../src/content/parks/", import.meta.url);

const selected = [
  {
    parkId: "birkegaardens-haver",
    file: "File:Birkegårdens Haver (20140615).jpeg",
    role: "primary",
    subjectFit: "Direct named park view; the file description identifies Birkegårdens Haver.",
  },
  {
    parkId: "q892017",
    file: "File:BonBon-Lands indgang.jpg",
    role: "primary",
    subjectFit: "Direct named park entrance; ideal park-level subject.",
  },
  {
    parkId: "q593464",
    file: "File:2016-07 Djurs Sommarland.jpg",
    role: "secondary",
    subjectFit:
      "Direct named Djurs Sommerland waterpark view; secondary because it shows one estate area rather than the whole park.",
  },
  {
    parkId: "q496893",
    file: "File:Dyrehavsbakken.jpg",
    role: "primary",
    subjectFit: "Direct named Bakken/Dyrehavsbakken amusement-park view.",
  },
  {
    parkId: "q125316",
    file: "File:Fårup Sommerland.jpg",
    role: "primary",
    subjectFit: "Direct named Fårup Sommerland entrance.",
  },
  {
    parkId: "q1688118",
    file: "File:101DK Jesperhus Blomsterpark (14655054756).jpg",
    role: "primary",
    subjectFit: "Direct named Jesperhus Blomsterpark view.",
  },
  {
    parkId: "q22087791",
    file: "File:LEGO house exterior 02.jpg",
    role: "primary",
    subjectFit: "Direct named LEGO House exterior in Billund.",
  },
  {
    parkId: "q1063513",
    file: "File:Legoland Billund Denmark 2012.JPG",
    role: "primary",
    subjectFit: "Direct named Legoland Billund overview from the Lego Top.",
  },
  {
    parkId: "q12336411",
    file: "File:Sommerland Syd - Danmark.JPG",
    role: "primary",
    subjectFit: "Direct named historical amusement-park view of Sommerland Syd.",
  },
  {
    parkId: "q3529963",
    file: "File:Tivoli Friheden.jpg",
    role: "primary",
    subjectFit: "Direct named Tivoli Friheden main entrance.",
  },
  {
    parkId: "q110289",
    file: "File:CopenhagenTivoliEntrance.jpg",
    role: "primary",
    subjectFit: "Direct named Tivoli amusement-park entrance.",
  },
  {
    parkId: "q1159506",
    file: "File:Danfoss Universe - panoramio.jpg",
    role: "primary",
    subjectFit:
      "Direct named historic Danfoss Universe view; historical branding is documented for the current Universe site.",
  },
];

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
const value = (metadata, key) => decode(metadata?.[key]?.value ?? "");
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
      "User-Agent": "OADB Denmark park image import/1.0 (https://github.com/frederik/oadb)",
    },
  });
  if (!response.ok) throw new Error(`Commons HTTP ${response.status}`);
  return response.json();
};
const sha1 = (bytes) => crypto.createHash("sha1").update(bytes).digest("hex");
const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const downloadWithRetry = async (url) => {
  let lastResponse;
  for (const delay of [0, 2500, 6000, 12000]) {
    if (delay) await wait(delay);
    const response = await fetch(url, {
      headers: {
        "User-Agent": "OADB Denmark park image import/1.0 (https://github.com/frederik/oadb)",
      },
    });
    if (response.ok) return response;
    lastResponse = response;
    if (response.status !== 429) break;
  }
  return lastResponse;
};

fs.mkdirSync(uploadsDir, { recursive: true });
const existingImages = new Map();
for (const file of fs.readdirSync(imageDir).filter((file) => file.endsWith(".json"))) {
  const image = JSON.parse(fs.readFileSync(new URL(file, imageDir), "utf8"));
  if (image.attributionUrl) existingImages.set(image.attributionUrl, image.id);
}
const imported = [];
for (const item of selected) {
  const payload = await api({
    prop: "imageinfo",
    titles: item.file,
    iiprop: "url|mime|size|width|height|sha1|extmetadata",
    iiextmetadatafilter:
      "Artist|Credit|ImageDescription|LicenseShortName|LicenseUrl|UsageTerms|AttributionRequired|Copyrighted|Restrictions",
  });
  const page = payload.query?.pages?.[0];
  const info = page?.imageinfo?.[0];
  if (!page || page.missing || !info) throw new Error(`Missing Commons file ${item.file}`);
  const metadata = info.extmetadata ?? {};
  const creator = value(metadata, "Artist") || value(metadata, "Credit");
  const licenseUrl = value(metadata, "LicenseUrl")
    .replace(/^http:/, "https:")
    .replace(/\/$/, "")
    .replace(/\/deed\.[a-z-]+$/, "");
  const restrictions = value(metadata, "Restrictions");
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
    throw new Error(`Commons eligibility changed for ${item.file}`);
  const existingId = existingImages.get(info.descriptionurl);
  if (existingId) {
    imported.push({
      ...item,
      imageId: existingId,
      filePageUrl: info.descriptionurl,
      originalUrl: info.url,
      creator,
      licenseName: value(metadata, "UsageTerms") || value(metadata, "LicenseShortName"),
      licenseUrl,
      licenseId,
      mimeType: info.mime,
      width: info.width,
      height: info.height,
      byteSize: info.size,
      sha1: info.sha1.toLowerCase(),
      restrictions: restrictions || null,
      description: value(metadata, "ImageDescription") || null,
      reused: true,
    });
    continue;
  }
  const download = await downloadWithRetry(info.url);
  if (!download.ok) throw new Error(`Download HTTP ${download.status} for ${item.file}`);
  const bytes = Buffer.from(await download.arrayBuffer());
  if (bytes.length !== info.size || sha1(bytes) !== info.sha1.toLowerCase())
    throw new Error(`Commons checksum/size mismatch for ${item.file}`);
  const id = crypto.randomUUID();
  const uploadPath = path.join(uploadsDir.pathname, `${id}${mimeExtensions[info.mime]}`);
  fs.writeFileSync(uploadPath, bytes);
  const image = {
    id,
    draft: false,
    path: `/uploads/${id}${mimeExtensions[info.mime]}`,
    description: value(metadata, "ImageDescription") || undefined,
    attribution: creator,
    attributionUrl: info.descriptionurl,
    licenseId,
    sources: [
      {
        name: `Wikimedia Commons — ${page.title ?? item.file}`,
        url: info.descriptionurl,
        description: "Original image and licensing metadata; revalidated at import.",
      },
    ],
    history: [],
  };
  fs.writeFileSync(new URL(`${id}.json`, imageDir), `${JSON.stringify(image, null, 2)}\n`);
  const parkFile = [...fs.readdirSync(parkDir)].find(
    (file) =>
      file.endsWith(".json") &&
      JSON.parse(fs.readFileSync(new URL(file, parkDir), "utf8")).id === item.parkId,
  );
  if (!parkFile) throw new Error(`Missing park ${item.parkId}`);
  const parkPath = new URL(parkFile, parkDir);
  const park = JSON.parse(fs.readFileSync(parkPath, "utf8"));
  park.imageIds = [...new Set([...(park.imageIds ?? []), id])];
  if (item.role === "primary" && !park.primaryImageId) park.primaryImageId = id;
  fs.writeFileSync(parkPath, `${JSON.stringify(park, null, 2)}\n`);
  imported.push({
    ...item,
    imageId: id,
    filePageUrl: info.descriptionurl,
    originalUrl: info.url,
    creator,
    licenseName: value(metadata, "UsageTerms") || value(metadata, "LicenseShortName"),
    licenseUrl,
    licenseId,
    mimeType: info.mime,
    width: info.width,
    height: info.height,
    byteSize: info.size,
    sha1: info.sha1.toLowerCase(),
    restrictions: restrictions || null,
    description: value(metadata, "ImageDescription") || null,
  });
}
fs.writeFileSync(
  new URL("./commons-park-imports.json", import.meta.url),
  `${JSON.stringify({ importedAt: new Date().toISOString(), imported }, null, 2)}\n`,
);
console.log(
  JSON.stringify({ imported: imported.length, imageIds: imported.map((x) => x.imageId) }, null, 2),
);
