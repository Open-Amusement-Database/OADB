import type { CollectionEntry } from "astro:content";

export type CountryMapPark = Pick<
  CollectionEntry<"parks">["data"],
  "name" | "slug" | "status" | "seasonal" | "geo"
>;

export type CountryMapFilters = {
  includeDefunct: boolean;
  includePlanned: boolean;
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

export function isCountryMapParkVisible(
  park: Pick<CountryMapPark, "status">,
  filters: CountryMapFilters,
): boolean {
  return (
    (park.status !== "defunct" || filters.includeDefunct) &&
    (park.status !== "planned" || filters.includePlanned)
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
