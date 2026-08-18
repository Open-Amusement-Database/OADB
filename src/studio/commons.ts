const commonsHost = "commons.wikimedia.org";
const commonsApi = `https://${commonsHost}/w/api.php`;
const supportedMimeTypes: Record<string, string> = {
  "image/avif": ".avif",
  "image/gif": ".gif",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};
const maximumImageSize = 15 * 1024 * 1024;

type ExtendedMetadataValue = { value?: string };

interface CommonsImageInfo {
  url?: string;
  descriptionurl?: string;
  mime?: string;
  size?: number;
  width?: number;
  height?: number;
  sha1?: string;
  extmetadata?: Record<string, ExtendedMetadataValue>;
}

interface CommonsApiResponse {
  query?: {
    pages?: Array<{
      missing?: boolean;
      title?: string;
      imageinfo?: CommonsImageInfo[];
    }>;
  };
  error?: { info?: string };
}

export interface CommonsImageImport {
  file: File;
  title: string;
  description?: string;
  width: number;
  height: number;
  sha1: string;
  metadata: {
    attribution: string;
    attributionUrl: string;
    licenseName: string;
    licenseUrl: string;
    sources: Array<{ name: string; url: string; description: string }>;
  };
}

export class CommonsImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CommonsImportError";
  }
}

function decodeHtml(value: string) {
  if (typeof DOMParser !== "undefined") {
    const document = new DOMParser().parseFromString(value, "text/html");
    return document.body.textContent?.replace(/\s+/g, " ").trim() ?? "";
  }
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 16)),
    )
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replace(/\s+/g, " ")
    .trim();
}

function metadataValue(metadata: Record<string, ExtendedMetadataValue>, key: string) {
  const value = metadata[key]?.value;
  return typeof value === "string" ? decodeHtml(value) : "";
}

export function commonsFileTitle(input: string) {
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw new CommonsImportError("Enter a valid Wikimedia Commons file URL.");
  }
  if (url.protocol !== "https:" || url.hostname !== commonsHost)
    throw new CommonsImportError("Only https://commons.wikimedia.org file URLs are supported.");
  let pageTitle: string;
  try {
    pageTitle = decodeURIComponent(url.pathname.replace(/^\/wiki\//, ""));
  } catch {
    throw new CommonsImportError("The Wikimedia Commons URL contains invalid encoding.");
  }
  if (!url.pathname.startsWith("/wiki/") || !/^File:/i.test(pageTitle))
    throw new CommonsImportError(
      "Use a Wikimedia Commons file page URL beginning with /wiki/File:.",
    );
  return `File:${pageTitle.slice(pageTitle.indexOf(":") + 1).replaceAll("_", " ")}`;
}

export function isSupportedCommonsLicense(licenseUrl: string) {
  let url: URL;
  try {
    url = new URL(licenseUrl);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" || !/(^|\.)creativecommons\.org$/.test(url.hostname)) return false;
  return (
    /^\/licenses\/(?:by|by-sa)\/\d+(?:\.\d+)?\/?/i.test(url.pathname) ||
    /^\/publicdomain\/(?:zero|mark)\/\d+(?:\.\d+)?\/?/i.test(url.pathname)
  );
}

function safeFileName(title: string, extension: string) {
  const base = title
    .replace(/^File:/i, "")
    .replace(/\.[^.]+$/, "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
  return `${base || "commons-image"}${extension}`;
}

async function sha1(data: Uint8Array) {
  const digest = await crypto.subtle.digest("SHA-1", Uint8Array.from(data).buffer);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function importCommonsImage(
  input: string,
  fetcher: typeof fetch = fetch,
): Promise<CommonsImageImport> {
  const title = commonsFileTitle(input.trim());
  const endpoint = new URL(commonsApi);
  endpoint.search = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    origin: "*",
    prop: "imageinfo",
    titles: title,
    iiprop: "url|mime|size|sha1|extmetadata",
    iiextmetadatafilter:
      "Artist|Credit|ImageDescription|LicenseShortName|LicenseUrl|UsageTerms|AttributionRequired|Copyrighted|Restrictions",
  }).toString();
  const response = await fetcher(endpoint, {
    headers: { "Api-User-Agent": "OADB Studio/0.1 (https://github.com/frederik/oadb)" },
  });
  if (!response.ok)
    throw new CommonsImportError(`Wikimedia Commons returned HTTP ${response.status}.`);
  const payload = (await response.json()) as CommonsApiResponse;
  if (payload.error?.info) throw new CommonsImportError(payload.error.info);
  const page = payload.query?.pages?.[0];
  const info = page?.imageinfo?.[0];
  if (!page || page.missing || !info)
    throw new CommonsImportError("Wikimedia Commons could not find that image.");
  const metadata = info.extmetadata ?? {};
  const attribution = metadataValue(metadata, "Artist");
  const licenseName =
    metadataValue(metadata, "UsageTerms") || metadataValue(metadata, "LicenseShortName");
  const licenseUrl = metadataValue(metadata, "LicenseUrl");
  const restrictions = metadataValue(metadata, "Restrictions");
  if (!attribution) throw new CommonsImportError("The Commons file does not identify its creator.");
  if (!licenseName || !licenseUrl)
    throw new CommonsImportError("The Commons file does not provide complete license metadata.");
  if (!isSupportedCommonsLicense(licenseUrl))
    throw new CommonsImportError(`The image license is not supported: ${licenseName}.`);
  if (restrictions)
    throw new CommonsImportError(`The Commons file has additional restrictions: ${restrictions}`);
  if (!info.mime || !supportedMimeTypes[info.mime])
    throw new CommonsImportError(`The image format is not supported: ${info.mime ?? "unknown"}.`);
  if (!info.size || info.size > maximumImageSize)
    throw new CommonsImportError("The Commons image is larger than the 15 MB upload limit.");
  if (!info.url || !info.descriptionurl || !info.sha1 || !info.width || !info.height)
    throw new CommonsImportError("The Commons file metadata is incomplete.");

  const download = await fetcher(info.url);
  if (!download.ok)
    throw new CommonsImportError(`The image download returned HTTP ${download.status}.`);
  const bytes = new Uint8Array(await download.arrayBuffer());
  if (bytes.byteLength !== info.size)
    throw new CommonsImportError("The downloaded image size does not match the Commons metadata.");
  if ((await sha1(bytes)) !== info.sha1.toLowerCase())
    throw new CommonsImportError(
      "The downloaded image checksum does not match the Commons metadata.",
    );

  const file = new File([bytes], safeFileName(page.title ?? title, supportedMimeTypes[info.mime]), {
    type: info.mime,
  });
  const description = metadataValue(metadata, "ImageDescription") || undefined;
  return {
    file,
    title: page.title ?? title,
    ...(description ? { description } : {}),
    width: info.width,
    height: info.height,
    sha1: info.sha1.toLowerCase(),
    metadata: {
      attribution,
      attributionUrl: info.descriptionurl,
      licenseName,
      licenseUrl,
      sources: [
        {
          name: `Wikimedia Commons — ${page.title ?? title}`,
          url: info.descriptionurl,
          description: "Original image and licensing metadata.",
        },
      ],
    },
  };
}
