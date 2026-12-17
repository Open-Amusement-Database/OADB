import { distanceKm } from "./distance";
import { searchEntries, type SearchEntry } from "./search";

export const apiOrigin = "https://oadb.fyi";
export const maxLimit = 100;
export const defaultLimit = 25;
const maxRadiusKm = 500;
const defaultRadiusKm = 50;

type Row = Record<string, unknown>;
type Statement = {
  all(...params: (string | number)[]): Row[];
  get(...params: (string | number)[]): Row | undefined;
};
/** The subset of `node:sqlite` `DatabaseSync` that the API needs. */
export type ApiDatabase = { prepare(sql: string): Statement };
export type ApiContext = { db: ApiDatabase; searchIndex: () => SearchEntry[] };

const nearbyTypes = ["park", "ride", "attraction"] as const;
const searchTypes = ["park", "attraction", "show", "event", "organization", "ride model"];

class ApiError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

export const jsonHeaders = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "public, max-age=300",
};

function respond(body: unknown, status = 200, extra: Record<string, string> = {}) {
  const headers = status === 200 ? jsonHeaders : { ...jsonHeaders, "Cache-Control": "no-store" };
  return new Response(JSON.stringify(body), { status, headers: { ...headers, ...extra } });
}

type Table = "parks" | "attractions";
const flags = (row: Row, key: string) =>
  row[key] === undefined || row[key] === null ? undefined : row[key] === 1;

/** Drops missing values and empty objects. */
function compact<T extends Row>(value: T): T {
  const out: Row = {};
  for (const [key, item] of Object.entries(value)) {
    const next =
      item && typeof item === "object" && !Array.isArray(item) ? compact(item as Row) : item;
    if (next === undefined || next === null) continue;
    if (typeof next === "object" && !Array.isArray(next) && Object.keys(next).length === 0)
      continue;
    out[key] = next;
  }
  return out as T;
}

/**
 * Shapes a flat query row like the record it links to: the same field names and
 * nesting, with derived summary values (years, counts) alongside.
 */
function present(row: Row, table: Table): Row {
  const id = typeof row.id === "string" ? row.id : undefined;
  const shared = {
    id,
    name: row.name,
    status: row.status,
    seasonal: flags(row, "seasonal"),
    openingYear: row.opened,
    closingYear: row.closed,
    address: {
      countryCode: row.country_code,
      country: row.country,
      region: row.region,
      locality: row.city,
    },
  };
  const geo =
    typeof row.latitude === "number" && typeof row.longitude === "number"
      ? { lat: row.latitude, lng: row.longitude }
      : undefined;
  const image = typeof row.image === "string" ? JSON.parse(row.image) : undefined;
  const links = {
    image,
    url: typeof row.url === "string" ? apiOrigin + row.url : undefined,
    // Complete record, served as a static file.
    record: id ? `${apiOrigin}/api/v1/${table}/${encodeURIComponent(id)}.json` : undefined,
  };

  if (table === "parks") {
    return compact({
      ...shared,
      geo,
      areaHectares: row.area_ha,
      attractionCount: row.attraction_count,
      rideCount: row.ride_count,
      hasWaterpark: flags(row, "has_water_park"),
      ...links,
    });
  }
  return compact({
    ...shared,
    parkId: row.park_id,
    parkName: row.park,
    attractionType: row.type,
    environment: row.environment,
    convertedFromAttractionId: row.converted_from_id,
    manufacturer: row.manufacturer,
    rideModel: row.ride_model_id ? { rideModelId: row.ride_model_id, name: row.model } : undefined,
    heightRestrictionCm: { min: row.min_height_cm },
    capacity: { ridersPerHour: row.riders_per_hour },
    trajectory: {
      trackMaterial: row.track_material,
      lengthM: row.length_m,
      metrics: {
        heightM: row.height_m,
        dropM: row.drop_m,
        maxSpeedKmh: row.speed_kmh,
        inversionsCount: row.inversions,
      },
    },
    ...links,
  });
}

function integer(
  params: URLSearchParams,
  name: string,
  fallback: number,
  min: number,
  max: number,
) {
  const raw = params.get(name);
  if (raw === null || raw === "") return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new ApiError(`${name} must be an integer from ${min} to ${max}.`);
  }
  return value;
}

function number(
  params: URLSearchParams,
  name: string,
  min: number,
  max: number,
  fallback?: number,
) {
  const raw = params.get(name);
  if (raw === null || raw.trim() === "") {
    if (fallback === undefined) throw new ApiError(`${name} is required.`);
    return fallback;
  }
  const value = Number(raw);
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new ApiError(`${name} must be a number from ${min} to ${max}.`);
  }
  return value;
}

function page(params: URLSearchParams) {
  return {
    limit: integer(params, "limit", defaultLimit, 1, maxLimit),
    offset: integer(params, "offset", 0, 0, 100_000),
  };
}

type Filter = { param: string; column: string };

function list(
  table: "parks" | "attractions",
  filters: Filter[],
  params: URLSearchParams,
  ctx: ApiContext,
) {
  const clauses: string[] = [];
  const values: string[] = [];
  for (const { param, column } of filters) {
    const value = params.get(param);
    if (value) {
      clauses.push(`${column} = ?`);
      values.push(value);
    }
  }
  const where = clauses.length ? " WHERE " + clauses.join(" AND ") : "";
  const { limit, offset } = page(params);
  const total = Number(
    ctx.db.prepare(`SELECT COUNT(*) AS n FROM ${table}${where}`).get(...values)?.n ?? 0,
  );
  const rows = ctx.db
    .prepare(`SELECT * FROM ${table}${where} ORDER BY name COLLATE NOCASE, id LIMIT ? OFFSET ?`)
    .all(...values, limit, offset);
  return respond({
    data: withImages(rows, table, ctx).map((row) => present(row, table)),
    meta: { total, limit, offset },
  });
}

function withImages(rows: Row[], table: Table, ctx: ApiContext) {
  const statement = ctx.db.prepare(
    "SELECT image FROM primary_images WHERE kind = ? AND entity_id = ?",
  );
  const kind = table === "parks" ? "park" : "attraction";
  return rows.map((row) => ({ ...row, image: statement.get(kind, String(row.id))?.image }));
}

function search(params: URLSearchParams, ctx: ApiContext) {
  const q = params.get("q")?.trim() ?? "";
  if (!q) throw new ApiError("q is required.");
  if (q.length > 100) throw new ApiError("q must be at most 100 characters.");
  const type = params.get("type")?.toLowerCase();
  if (type && !searchTypes.includes(type)) {
    throw new ApiError(`type must be one of: ${searchTypes.join(", ")}.`);
  }
  const { limit, offset } = page(params);
  const matches = searchEntries(ctx.searchIndex(), q).filter(
    (entry) => !type || entry.type.toLowerCase() === type,
  );
  const idByUrl = {
    park: ctx.db.prepare("SELECT id FROM parks WHERE url = ?"),
    attraction: ctx.db.prepare("SELECT id FROM attractions WHERE url = ?"),
  };
  const data = matches.slice(offset, offset + limit).map((entry) => {
    const type = entry.type.toLowerCase();
    // Parks and attractions can be followed to their complete record.
    const id =
      type === "park" || type === "attraction" ? idByUrl[type].get(entry.url)?.id : undefined;
    return {
      ...(typeof id === "string"
        ? {
            id,
            record: `${apiOrigin}/api/v1/${type === "park" ? "parks" : "attractions"}/${encodeURIComponent(id)}.json`,
          }
        : {}),
      name: entry.name,
      type,
      context: entry.context,
      ...(entry.aliases ? { aliases: entry.aliases } : {}),
      url: apiOrigin + entry.url,
    };
  });
  return respond({ data, meta: { total: matches.length, limit, offset } });
}

function nearby(params: URLSearchParams, ctx: ApiContext) {
  const origin = { lat: number(params, "lat", -90, 90), lng: number(params, "lng", -180, 180) };
  const radius = number(params, "radiusKm", 0, maxRadiusKm, defaultRadiusKm);
  const type = params.get("type") ?? "park";
  if (!nearbyTypes.includes(type as (typeof nearbyTypes)[number])) {
    throw new ApiError(`type must be one of: ${nearbyTypes.join(", ")}.`);
  }
  const { limit, offset } = page(params);

  // Bounding box prefilter in SQL, exact great-circle distance in JS.
  const latDelta = radius / 111.19;
  const cos = Math.max(Math.cos((origin.lat * Math.PI) / 180), 0.01);
  const lngDelta = Math.min(180, radius / (111.19 * cos));
  const box = [origin.lat - latDelta, origin.lat + latDelta];
  const wraps = origin.lng - lngDelta < -180 || origin.lng + lngDelta > 180;
  const lngRange = wraps ? "" : " AND p.longitude BETWEEN ? AND ?";
  const bounds = wraps ? box : [...box, origin.lng - lngDelta, origin.lng + lngDelta];

  const rows =
    type === "park"
      ? ctx.db
          .prepare(`SELECT p.* FROM parks p WHERE p.latitude BETWEEN ? AND ?${lngRange}`)
          .all(...bounds)
      : ctx.db
          .prepare(
            `SELECT a.*, p.latitude AS latitude, p.longitude AS longitude FROM attractions a
             JOIN parks p ON p.id = a.park_id
             WHERE p.latitude BETWEEN ? AND ?${lngRange}${type === "ride" ? " AND a.type = 'ride'" : ""}`,
          )
          .all(...bounds);

  const matches = rows
    .flatMap((row) => {
      if (typeof row.latitude !== "number" || typeof row.longitude !== "number") return [];
      const distance = distanceKm(origin, { lat: row.latitude, lng: row.longitude });
      return distance <= radius ? [{ row, distance }] : [];
    })
    .sort(
      (a, b) =>
        a.distance - b.distance || String(a.row.name).localeCompare(String(b.row.name), "en"),
    );

  const table: Table = type === "park" ? "parks" : "attractions";
  const pageMatches = matches.slice(offset, offset + limit);
  const pageRows = withImages(
    pageMatches.map(({ row }) => row),
    table,
    ctx,
  );
  const data = pageRows.map((row, i) => ({
    ...present(row, table),
    distanceKm: Math.round(pageMatches[i].distance * 100) / 100,
  }));
  return respond({
    data,
    meta: {
      total: matches.length,
      limit,
      offset,
      lat: origin.lat,
      lng: origin.lng,
      radiusKm: radius,
      type,
    },
  });
}

const index = {
  name: "OADB API",
  version: 1,
  documentation: apiOrigin + "/api",
  endpoints: [
    "/api/v1/parks",
    "/api/v1/parks/{id}.json",
    "/api/v1/attractions",
    "/api/v1/attractions/{id}.json",
    "/api/v1/shows/{id}.json",
    "/api/v1/organizations/{id}.json",
    "/api/v1/ride-models/{id}.json",
    "/api/v1/search",
    "/api/v1/nearby",
  ],
};

export function handleApi(request: Request, ctx: ApiContext): Response {
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
        "Access-Control-Max-Age": "86400",
      },
    });
  }
  try {
    if (request.method !== "GET" && request.method !== "HEAD") {
      throw new ApiError("Use GET.", 405);
    }
    const url = new URL(request.url);
    const segments = url.pathname
      .replace(/^\/api\/v1\/?/, "")
      .split("/")
      .filter(Boolean);
    const params = url.searchParams;
    const [resource] = segments.map(decodeURIComponent);
    if (segments.length > 1) throw new ApiError("Not found.", 404);

    if (!resource) return respond(index);
    if (resource === "parks") {
      return list(
        "parks",
        [
          { param: "country", column: "country_code" },
          { param: "region", column: "region" },
          { param: "city", column: "city" },
          { param: "status", column: "status" },
        ],
        params,
        ctx,
      );
    }
    if (resource === "attractions") {
      return list(
        "attractions",
        [
          { param: "parkId", column: "park_id" },
          { param: "country", column: "country_code" },
          { param: "attractionType", column: "type" },
          { param: "status", column: "status" },
          { param: "manufacturer", column: "manufacturer" },
          { param: "model", column: "model" },
        ],
        params,
        ctx,
      );
    }
    if (resource === "search") return search(params, ctx);
    if (resource === "nearby") return nearby(params, ctx);
    throw new ApiError("Not found.", 404);
  } catch (error) {
    if (error instanceof ApiError) {
      return respond(
        { error: error.message },
        error.status,
        error.status === 405 ? { Allow: "GET, HEAD, OPTIONS" } : {},
      );
    }
    return respond({ error: "The API is temporarily unavailable." }, 503);
  }
}
