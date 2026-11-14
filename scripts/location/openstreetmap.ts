import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const DEFAULT_NOMINATIM_URL = "https://nominatim.openstreetmap.org";
const CACHE_PATH = path.join(process.cwd(), ".oadb-agent", "nominatim-cache.json");
const USER_AGENT = "oadb-location-enrichment/1.0 (https://github.com/frederikcreemers/oadb)";

type JsonRecord = Record<string, unknown>;

type NominatimFeature = {
  geometry?: {
    coordinates?: unknown;
  };
  properties?: {
    geocoding?: {
      admin?: Record<string, unknown>;
      country_code?: string;
      osm_id?: number | string;
      osm_type?: string;
    };
  };
};

type NominatimResponse = {
  features?: NominatimFeature[];
};

export type AdministrativeArea = {
  adminLevel: number;
  name: string;
};

export type OpenStreetMapLocation = {
  geo: {
    lat: number;
    lng: number;
  };
  geoSource: "openstreetmap" | "input";
  administrativeHierarchy: AdministrativeArea[];
  sourceUrl: string;
};

export type LocationLookupInput = {
  name: string;
  address?: {
    locality?: string;
    countryCode?: string;
    full?: string;
  };
  geo?: {
    lat: number;
    lng: number;
  };
};

type ClientOptions = {
  baseUrl?: string;
  minimumDelayMs?: number;
};

function isJsonRecord(value: unknown): value is JsonRecord {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

async function loadCache(): Promise<Record<string, NominatimResponse>> {
  try {
    const content = await readFile(CACHE_PATH, "utf8");
    const parsed = JSON.parse(content);
    return isJsonRecord(parsed) ? (parsed as Record<string, NominatimResponse>) : {};
  } catch {
    return {};
  }
}

async function saveCache(cache: Record<string, NominatimResponse>) {
  await mkdir(path.dirname(CACHE_PATH), { recursive: true });
  await writeFile(CACHE_PATH, `${JSON.stringify(cache, null, 2)}\n`, "utf8");
}

function parseLocation(
  response: NominatimResponse,
  expectedCountryCode?: string,
): OpenStreetMapLocation | undefined {
  const feature = response.features?.[0];
  const coordinates = feature?.geometry?.coordinates;
  const geocoding = feature?.properties?.geocoding;
  if (
    !Array.isArray(coordinates) ||
    typeof coordinates[0] !== "number" ||
    typeof coordinates[1] !== "number" ||
    !geocoding
  ) {
    return undefined;
  }

  const returnedCountryCode = geocoding.country_code?.trim().toUpperCase();
  if (
    expectedCountryCode &&
    returnedCountryCode &&
    returnedCountryCode !== expectedCountryCode.trim().toUpperCase()
  ) {
    return undefined;
  }

  const administrativeHierarchy = Object.entries(geocoding.admin ?? {})
    .map(([level, name]) => {
      const match = /^level(\d+)$/.exec(level);
      return match && typeof name === "string" ? { adminLevel: Number(match[1]), name } : undefined;
    })
    .filter((area): area is AdministrativeArea => !!area)
    .sort((first, second) => first.adminLevel - second.adminLevel);

  const osmType =
    geocoding.osm_type === "N"
      ? "node"
      : geocoding.osm_type === "W"
        ? "way"
        : geocoding.osm_type === "R"
          ? "relation"
          : geocoding.osm_type;
  const sourceUrl =
    osmType && geocoding.osm_id
      ? `https://www.openstreetmap.org/${osmType}/${geocoding.osm_id}`
      : "https://www.openstreetmap.org/copyright";

  return {
    geo: {
      lat: coordinates[1],
      lng: coordinates[0],
    },
    geoSource: "openstreetmap",
    administrativeHierarchy,
    sourceUrl,
  };
}

export function createOpenStreetMapLocationClient(options: ClientOptions = {}) {
  const baseUrl = (options.baseUrl ?? DEFAULT_NOMINATIM_URL).replace(/\/$/, "");
  const minimumDelayMs = options.minimumDelayMs ?? 1_100;
  let lastRequestAt = 0;

  async function request(endpoint: "search" | "reverse", parameters: URLSearchParams) {
    const url = `${baseUrl}/${endpoint}?${parameters.toString()}`;
    const cache = await loadCache();
    if (cache[url]) {
      return { response: cache[url], url };
    }

    const waitMs = Math.max(0, minimumDelayMs - (Date.now() - lastRequestAt));
    if (waitMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }

    const response = await fetch(url, {
      headers: {
        accept: "application/geocode+json",
        "user-agent": USER_AGENT,
      },
    });
    lastRequestAt = Date.now();
    if (!response.ok) {
      throw new Error(`Nominatim request failed with HTTP ${response.status}`);
    }

    const payload = (await response.json()) as NominatimResponse;
    cache[url] = payload;
    await saveCache(cache);
    return { response: payload, url };
  }

  return {
    async findLocation(input: LocationLookupInput): Promise<OpenStreetMapLocation | undefined> {
      const query = [
        input.name,
        input.address?.full,
        input.address?.locality,
        input.address?.countryCode,
      ]
        .filter(Boolean)
        .join(", ");
      const searchParameters = new URLSearchParams({
        format: "geocodejson",
        q: query,
        limit: "1",
        addressdetails: "1",
        layer: "address,poi",
        "accept-language": "en",
      });
      if (input.address?.countryCode) {
        const countryCode = input.address.countryCode.trim().toUpperCase();
        if (/^[A-Z]{2}$/.test(countryCode) && countryCode !== "ZZ") {
          searchParameters.set("countrycodes", countryCode.toLowerCase());
        }
      }
      const searchResult = await request("search", searchParameters);
      const searchedLocation = parseLocation(searchResult.response, input.address?.countryCode);
      if (searchedLocation) {
        return searchedLocation;
      }

      const localityQuery = [input.address?.locality, input.address?.countryCode]
        .filter(Boolean)
        .join(", ");
      if (input.address?.locality) {
        const localityParameters = new URLSearchParams(searchParameters);
        localityParameters.set("q", localityQuery);
        localityParameters.set("layer", "address");
        const localityResult = await request("search", localityParameters);
        const localityLocation = parseLocation(localityResult.response, input.address?.countryCode);
        if (localityLocation) {
          return localityLocation;
        }
      }

      if (!input.geo) {
        return undefined;
      }

      const reverseParameters = new URLSearchParams({
        format: "geocodejson",
        lat: String(input.geo.lat),
        lon: String(input.geo.lng),
        addressdetails: "1",
        layer: "address",
        "accept-language": "en",
      });
      const reverseResult = await request("reverse", reverseParameters);
      const reversedLocation = parseLocation(reverseResult.response, input.address?.countryCode);
      return reversedLocation
        ? {
            ...reversedLocation,
            geo: input.geo,
            geoSource: "input",
          }
        : undefined;
    },

    async findAdministrativeHierarchy(
      input: LocationLookupInput,
    ): Promise<OpenStreetMapLocation | undefined> {
      if (!input.geo) {
        return this.findLocation(input);
      }

      const reverseParameters = new URLSearchParams({
        format: "geocodejson",
        lat: String(input.geo.lat),
        lon: String(input.geo.lng),
        addressdetails: "1",
        layer: "address",
        "accept-language": "en",
      });
      const reverseResult = await request("reverse", reverseParameters);
      const reversedLocation = parseLocation(reverseResult.response, input.address?.countryCode);
      return reversedLocation
        ? {
            ...reversedLocation,
            geo: input.geo,
            geoSource: "input",
          }
        : undefined;
    },
  };
}
