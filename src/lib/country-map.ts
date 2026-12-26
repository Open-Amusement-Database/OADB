import type { CollectionEntry } from "astro:content";

export type CountryMapPark = Pick<
  CollectionEntry<"parks">["data"],
  "name" | "slug" | "status" | "seasonal" | "geo"
>;

export type CountryMapFilters = {
  includeDefunct: boolean;
  includePlanned: boolean;
  includeCancelled?: boolean;
};

export type CountryMapParkProperties = {
  name: string;
  slug: string;
  status: CountryMapPark["status"];
  seasonal?: boolean;
  approximate?: boolean;
};

export type CountryParksFeatureCollection = {
  type: "FeatureCollection";
  features: {
    type: "Feature";
    geometry: {
      type: "Point";
      coordinates: [number, number];
    };
    properties: CountryMapParkProperties;
  }[];
};

export const PARKS_SOURCE_ID = "parks";
export const PARKS_CLUSTERS_LAYER_ID = "parks-clusters";
export const PARKS_CLUSTER_COUNT_LAYER_ID = "parks-cluster-count";
export const PARKS_UNCLUSTERED_LAYER_ID = "parks-unclustered";
export const CLUSTER_RADIUS = 22;
export const CLUSTER_MAX_ZOOM = 13;

export const DEFAULT_CLUSTER_TEXT_FONT = ["Noto Sans Bold", "Noto Sans Regular"];

export type CountryOutline = {
  type: "FeatureCollection";
  overviewBounds?: [number, number, number, number];
  features: {
    type: "Feature";
    properties: Record<string, unknown>;
    geometry:
      | { type: "Polygon"; coordinates: number[][][] }
      | { type: "MultiPolygon"; coordinates: number[][][][] };
  }[];
};

// Count eastward ray crossings across the outer ring and any holes.
export function containsPoint(polygon: number[][][], [lng, lat]: number[]) {
  let inside = false;
  for (const ring of polygon) {
    for (let i = 1; i < ring.length; i++) {
      const [x1, y1] = ring[i - 1];
      const [x2, y2] = ring[i];
      if ((y1 > lat) === (y2 > lat)) continue;
      if (lng < x1 + (lat - y1) * (x2 - x1) / (y2 - y1)) inside = !inside;
    }
  }
  return inside;
}

export function countryOverviewBounds(outline: CountryOutline, parks: readonly number[][]) {
  // Always include pins, even just outside a simplified coast (e.g. Sea Life Park Hawaii).
  const points = [...parks];
  for (const { geometry } of outline.features) {
    const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
    for (const polygon of polygons) {
      if (parks.length && !parks.some((point) => containsPoint(polygon, point))) continue;
      for (const point of polygon[0]) points.push(point);
    }
  }
  return countryMapBounds(points);
}

// Compare the usual longitude range with one continuous across the date line.
// The Aleutians, for example, put the US outline on both sides of ±180°.
export function countryMapBounds(points: readonly number[][]): [number, number, number, number] | undefined {
  if (!points.length) return;
  let west = Infinity, east = -Infinity, south = Infinity, north = -Infinity;
  let pacificWest = Infinity, pacificEast = -Infinity;
  for (const [lng, lat] of points) {
    west = Math.min(west, lng);
    east = Math.max(east, lng);
    south = Math.min(south, lat);
    north = Math.max(north, lat);
    const shifted = lng < 0 ? lng + 360 : lng;
    pacificWest = Math.min(pacificWest, shifted);
    pacificEast = Math.max(pacificEast, shifted);
  }
  return east - west > 180 && pacificEast - pacificWest < east - west
    ? [pacificWest, south, pacificEast, north]
    : [west, south, east, north];
}

export function isCountryMapParkVisible(
  park: Pick<CountryMapPark, "status">,
  filters: CountryMapFilters,
): boolean {
  return (
    (park.status !== "defunct" || filters.includeDefunct) &&
    (park.status !== "planned" || filters.includePlanned) &&
    (park.status !== "cancelled" || filters.includeCancelled === true)
  );
}

export function buildCountryParksGeoJson(
  parks: readonly CountryMapPark[],
  filters: CountryMapFilters,
): CountryParksFeatureCollection {
  return {
    type: "FeatureCollection",
    features: parks.flatMap((park) => {
      if (!park.geo || !isCountryMapParkVisible(park, filters)) return [];
      return [
        {
          type: "Feature" as const,
          geometry: {
            type: "Point" as const,
            coordinates: [park.geo.lng, park.geo.lat],
          },
          properties: {
            name: park.name,
            slug: park.slug,
            status: park.status,
            ...(park.geo.approximate ? { approximate: true } : {}),
            ...(park.seasonal ? { seasonal: true } : {}),
          },
        },
      ];
    }),
  };
}

type MinimalStyleLayer = {
  type?: string;
  layout?: Record<string, unknown>;
};

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === "string")
  );
}

/**
 * Pick a font stack already referenced by the active map style so cluster count
 * labels always request valid glyphs from whichever style server is configured.
 */
export function selectClusterTextFont(layers: readonly MinimalStyleLayer[] | undefined): string[] {
  let fallback: string[] | undefined;
  for (const layer of layers ?? []) {
    if (layer.type !== "symbol") continue;
    const textFont = layer.layout?.["text-font"];
    if (!isStringArray(textFont)) continue;
    if (textFont.some((font) => /bold|semibold|medium/i.test(font))) {
      return [...textFont];
    }
    fallback ??= [...textFont];
  }
  return fallback ?? [...DEFAULT_CLUSTER_TEXT_FONT];
}

export function extractClickedParks(
  features: ReadonlyArray<{ properties?: Record<string, unknown> | null }> | undefined,
): CountryMapParkProperties[] {
  const seen = new Set<string>();
  const clicked: CountryMapParkProperties[] = [];
  for (const feature of features ?? []) {
    const props = feature.properties;
    if (!props) continue;
    const name = typeof props.name === "string" ? props.name : "";
    const slug = typeof props.slug === "string" ? props.slug : "";
    const status =
      typeof props.status === "string" ? (props.status as CountryMapPark["status"]) : undefined;
    if (!name || !slug || !status || seen.has(slug)) continue;
    seen.add(slug);
    clicked.push({
      name,
      slug,
      status,
      ...(props.seasonal === true ? { seasonal: true } : {}),
      ...(props.approximate === true ? { approximate: true } : {}),
    });
  }
  return clicked;
}
