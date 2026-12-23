const commonsHost = "commons.wikimedia.org";
const commonsApi = `https://${commonsHost}/w/api.php`;
const commonsUserAgent =
  "OADB/0.1 (https://github.com/frederikcreemers/oadb; Wikimedia Commons image import)";
const supportedMimeTypes: Record<string, string> = {
  "image/avif": ".avif",
  "image/gif": ".gif",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};
const maximumImageSize = 15 * 1024 * 1024;
const fallbackThumbWidths = [2560, 1280, 960];
/** Minimum gap between Commons API/upload requests in this process. */
const defaultMinIntervalMs = 1_000;
const defaultMaxRetries = 5;
const retryableStatuses = new Set([429, 502, 503, 504]);

export interface CommonsFetchOptions {
  /** Floor between Commons requests (default 1000). Set 0 in tests. */
  minIntervalMs?: number;
  /** Retries for temporary HTTP and network failures (default 5). */
  maxRetries?: number;
  sleep?: (ms: number) => Promise<void>;
}

let nextCommonsRequestAt = 0;
let commonsRequestChain: Promise<void> = Promise.resolve();

function defaultSleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function retryAfterMs(response: Response, attempt: number) {
  const header = response.headers.get("retry-after");
  if (header) {
    const asSeconds = Number(header);
    if (Number.isFinite(asSeconds) && asSeconds >= 0) return asSeconds * 1_000;
    const asDate = Date.parse(header);
    if (Number.isFinite(asDate)) return Math.max(0, asDate - Date.now());
  }
  const exponential = Math.min(60_000, 1_000 * 2 ** attempt);
  return exponential + Math.floor(Math.random() * 250);
}

async function fetchCommons(
  input: string | URL | Request,
  init: RequestInit | undefined,
  fetcher: typeof fetch,
  options: CommonsFetchOptions = {},
) {
  const minIntervalMs = options.minIntervalMs ?? defaultMinIntervalMs;
  const maxRetries = options.maxRetries ?? defaultMaxRetries;
  const sleep = options.sleep ?? defaultSleep;
  const headers = new Headers(init?.headers);
  if (!headers.has("User-Agent")) headers.set("User-Agent", commonsUserAgent);
  if (!headers.has("Api-User-Agent")) headers.set("Api-User-Agent", commonsUserAgent);

  const run = async () => {
    let lastResponse: Response | undefined;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const waitMs = Math.max(0, nextCommonsRequestAt - Date.now());
      if (waitMs > 0) await sleep(waitMs);
      let response: Response;
      try {
        response = await fetcher(input, { ...init, headers });
      } catch (error) {
        if (!(error instanceof TypeError) || attempt === maxRetries || init?.signal?.aborted)
          throw error;
        await sleep(Math.max(minIntervalMs, 1_000 * 2 ** attempt));
        continue;
      }
      nextCommonsRequestAt = Date.now() + minIntervalMs;
      lastResponse = response;
      if (!retryableStatuses.has(response.status)) return response;
      if (attempt === maxRetries) return response;
      await sleep(retryAfterMs(response, attempt));
    }
    return lastResponse!;
  };

  // Serialize Commons traffic so parallel Studio/script imports stay polite.
  const scheduled = commonsRequestChain.then(run, run);
  commonsRequestChain = scheduled.then(
    () => undefined,
    () => undefined,
  );
  return scheduled;
}
const commonsLicenseIds = new Map([
  ["/licenses/by-sa/2.0", "cc-by-sa-2-0"],
  ["/licenses/by-sa/3.0", "cc-by-sa-3-0"],
  ["/licenses/by-sa/4.0", "cc-by-sa-4-0"],
  ["/licenses/by/2.0", "cc-by-2-0"],
  ["/licenses/by/2.5", "cc-by-2-5"],
  ["/licenses/by/3.0", "cc-by-3-0"],
  ["/licenses/by/4.0", "cc-by-4-0"],
  ["/publicdomain/zero/1.0", "cc0-1-0"],
]);
const pdSelfUrl = "https://commons.wikimedia.org/wiki/Template:PD-self";

type ExtendedMetadataValue = { value?: string };

interface CommonsImageInfo {
  url?: string;
  thumburl?: string;
  thumbwidth?: number;
  thumbheight?: number;
  thumbmime?: string;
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
  licenseName: string;
  licenseUrl: string;
  metadata: {
    attribution: string;
    attributionUrl: string;
    licenseId: string;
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
  // A raw title is already decoded. Only decode escapes on actual page URLs.
  if (/^File:/i.test(input)) {
    const name = input.slice(5).replaceAll("_", " ").trim();
    if (!name || /^[\/]/.test(name) || /[|#\r\n]/.test(name))
      throw new CommonsImportError("Enter one Commons File: title.");
    return `File:${name}`;
  }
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

export function normalizeSupportedCommonsLicenseUrl(licenseUrl: string) {
  if (licenseUrl === pdSelfUrl) return pdSelfUrl;
  let url: URL;
  try {
    url = new URL(licenseUrl);
  } catch {
    return undefined;
  }
  const hostname = url.hostname.toLowerCase();
  if (url.protocol === "http:" && hostname === "creativecommons.org") url.protocol = "https:";
  if (url.protocol !== "https:" || !/(^|\.)creativecommons\.org$/.test(hostname)) return undefined;
  const supported =
    /^\/licenses\/(?:by|by-sa)\/\d+(?:\.\d+)?\/?/i.test(url.pathname) ||
    /^\/publicdomain\/(?:zero|mark)\/\d+(?:\.\d+)?\/?/i.test(url.pathname);
  return supported ? url.href : undefined;
}

export function isSupportedCommonsLicense(licenseUrl: string) {
  return commonsLicenseId(licenseUrl) !== undefined;
}

export function commonsLicenseId(licenseUrl: string) {
  if (licenseUrl === pdSelfUrl) return "commons-pd-self";
  const normalized = normalizeSupportedCommonsLicenseUrl(licenseUrl);
  if (!normalized) return undefined;
  const path = new URL(normalized).pathname
    .replace(/\/(?:deed\.[a-z-]+|legalcode)\/?$/i, "")
    .replace(/\/$/, "");
  return commonsLicenseIds.get(path);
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

async function fetchDownscaledCommonsVariant(
  pageTitle: string,
  info: CommonsImageInfo,
  fetcher: typeof fetch,
  options: CommonsFetchOptions,
): Promise<{ bytes: Uint8Array<ArrayBuffer>; mime: string; width: number; height: number } | undefined> {
  const originalWidth = info.width!;
  const candidates = fallbackThumbWidths.filter((width) => width < originalWidth);
  const targetWidths =
    candidates.length > 0
      ? candidates
      : originalWidth > 1
        ? [Math.max(1, Math.floor(originalWidth / 2))]
        : [];

  for (const targetWidth of targetWidths) {
    const thumbEndpoint = new URL(commonsApi);
    thumbEndpoint.search = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      origin: "*",
      prop: "imageinfo",
      titles: pageTitle,
      iiprop: "url|mime|size",
      iiurlwidth: String(targetWidth),
    }).toString();
    const thumbResponse = await fetchCommons(thumbEndpoint, undefined, fetcher, options);
    if (!thumbResponse.ok) continue;
    const thumbPayload = (await thumbResponse.json()) as CommonsApiResponse;
    const thumbInfo = thumbPayload.query?.pages?.[0]?.imageinfo?.[0];
    if (
      !thumbInfo?.thumburl ||
      !thumbInfo.thumbwidth ||
      !thumbInfo.thumbheight ||
      thumbInfo.thumburl === info.url
    ) {
      continue;
    }
    const thumbMime = thumbInfo.thumbmime || info.mime;
    if (!thumbMime || !supportedMimeTypes[thumbMime]) continue;

    const download = await fetchCommons(thumbInfo.thumburl, undefined, fetcher, options);
    if (!download.ok)
      throw new CommonsImportError(`The image download returned HTTP ${download.status}.`);
    const bytes = new Uint8Array(await download.arrayBuffer());
    if (bytes.byteLength === 0 || bytes.byteLength > maximumImageSize) continue;

    return {
      bytes,
      mime: thumbMime,
      width: thumbInfo.thumbwidth,
      height: thumbInfo.thumbheight,
    };
  }

  return undefined;
}

export async function importCommonsImage(
  input: string,
  fetcher: typeof fetch = fetch,
  options: CommonsFetchOptions = {},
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
      "Artist|Credit|ImageDescription|LicenseShortName|LicenseUrl|UsageTerms|AttributionRequired|Copyrighted|Restrictions|Permission",
  }).toString();
  const response = await fetchCommons(endpoint, undefined, fetcher, options);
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
  // Commons can publish the author's PD-self release without a LicenseUrl.
  const pdSelf =
    metadataValue(metadata, "Permission") === "PD-self" &&
    metadataValue(metadata, "Copyrighted").toLowerCase() === "false" &&
    metadataValue(metadata, "LicenseShortName") === "Public domain";
  const rawLicenseUrl = metadataValue(metadata, "LicenseUrl") || (pdSelf ? pdSelfUrl : undefined);
  const restrictions = metadataValue(metadata, "Restrictions");
  if (!attribution) throw new CommonsImportError("The Commons file does not identify its creator.");
  if (!licenseName || !rawLicenseUrl)
    throw new CommonsImportError("The Commons file does not provide complete license metadata.");
  const licenseUrl = normalizeSupportedCommonsLicenseUrl(rawLicenseUrl);
  const licenseId = licenseUrl ? commonsLicenseId(licenseUrl) : undefined;
  if (!licenseUrl || !licenseId)
    throw new CommonsImportError(`The image license is not supported: ${licenseName}.`);
  if (restrictions)
    throw new CommonsImportError(`The Commons file has additional restrictions: ${restrictions}`);
  if (!info.mime || !supportedMimeTypes[info.mime])
    throw new CommonsImportError(`The image format is not supported: ${info.mime ?? "unknown"}.`);
  if (!info.size)
    throw new CommonsImportError("The Commons file metadata is incomplete.");
  if (!info.url || !info.descriptionurl || !info.sha1 || !info.width || !info.height)
    throw new CommonsImportError("The Commons file metadata is incomplete.");

  const resolvedTitle = page.title ?? title;
  let bytes: Uint8Array<ArrayBuffer>;
  let mime = info.mime;
  let width = info.width;
  let height = info.height;
  let resolvedSha1 = info.sha1.toLowerCase();
  let isDownscaled = false;

  if (info.size > maximumImageSize) {
    const variant = await fetchDownscaledCommonsVariant(resolvedTitle, info, fetcher, options);
    if (!variant)
      throw new CommonsImportError("The Commons image is larger than the 15 MB upload limit.");
    bytes = variant.bytes;
    mime = variant.mime;
    width = variant.width;
    height = variant.height;
    resolvedSha1 = await sha1(bytes);
    isDownscaled = true;
  } else {
    const download = await fetchCommons(info.url, undefined, fetcher, options);
    if (!download.ok)
      throw new CommonsImportError(`The image download returned HTTP ${download.status}.`);
    bytes = new Uint8Array(await download.arrayBuffer());
    if (bytes.byteLength !== info.size)
      throw new CommonsImportError("The downloaded image size does not match the Commons metadata.");
    if ((await sha1(bytes)) !== resolvedSha1)
      throw new CommonsImportError(
        "The downloaded image checksum does not match the Commons metadata.",
      );
  }

  const file = new File([bytes], safeFileName(resolvedTitle, supportedMimeTypes[mime]), {
    type: mime,
  });
  const description = metadataValue(metadata, "ImageDescription") || undefined;
  return {
    file,
    title: resolvedTitle,
    ...(description ? { description } : {}),
    width,
    height,
    sha1: resolvedSha1,
    licenseName,
    licenseUrl,
    metadata: {
      attribution,
      attributionUrl: info.descriptionurl,
      licenseId,
      sources: [
        {
          name: `Wikimedia Commons — ${resolvedTitle}`,
          url: info.descriptionurl,
          description: isDownscaled
            ? "Original image page and licensing metadata (downscaled derivative imported from Wikimedia Commons)."
            : "Original image and licensing metadata.",
        },
      ],
    },
  };
}
