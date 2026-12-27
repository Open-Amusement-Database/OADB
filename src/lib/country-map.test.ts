import { describe, expect, it } from "vitest";
import {
  buildCountryParksGeoJson,
  countryMapBounds,
  countryOverviewBounds,
  DEFAULT_CLUSTER_TEXT_FONT,
  extractClickedParks,
  isCountryMapParkVisible,
  selectClusterTextFont,
  type CountryMapPark,
  type CountryOutline,
} from "./country-map";

const sampleParks: CountryMapPark[] = [
  {
    name: "Efteling",
    slug: "efteling",
    status: "operating",
    geo: { lat: 51.65, lng: 5.05 },
  },
  {
    name: "Toverland",
    slug: "toverland",
    status: "operating",
    seasonal: true,
    geo: { lat: 51.396, lng: 5.984 },
  },
  {
    name: "Land van Ooit",
    slug: "land-van-ooit",
    status: "defunct",
    geo: { lat: 51.69, lng: 5.15 },
  },
  {
    name: "Future Park",
    slug: "future-park",
    status: "planned",
    geo: { lat: 52.1, lng: 4.5 },
  },
  {
    name: "Unmapped Park",
    slug: "unmapped-park",
    status: "operating",
    geo: undefined,
  },
];

describe("country overview", () => {
  const mainland = [[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]];
  const lake = [[3, 3], [3, 5], [5, 5], [5, 3], [3, 3]];
  const island = [[20, 0], [24, 0], [20, 4], [20, 0]];
  const outline: CountryOutline = {
    type: "FeatureCollection",
    features: [{
      type: "Feature",
      properties: {},
      geometry: { type: "MultiPolygon", coordinates: [[mainland, lake], [island]] },
    }],
  };

  it("frames only occupied landmasses and keeps the full outline intact", () => {
    expect(countryOverviewBounds(outline, [[2, 2]])).toEqual([0, 0, 10, 10]);
    expect(countryOverviewBounds(outline, [[21, 1]])).toEqual([20, 0, 24, 4]);
    expect(countryOverviewBounds(outline, [[2, 2], [21, 1]])).toEqual([0, 0, 24, 10]);
    expect(countryOverviewBounds(outline, [])).toEqual([0, 0, 24, 10]);
  });

  it("retains pins outside the coastline or in a hole without including empty land", () => {
    expect(countryOverviewBounds(outline, [[4, 4], [23, 3]])).toEqual([4, 3, 23, 4]);
  });

  it("includes a single polygon and a coastal pin just beyond its edge", () => {
    const feature = outline.features[0];
    const geometry = { type: "Polygon" as const, coordinates: [mainland] };
    expect(countryOverviewBounds({ ...outline, features: [{ ...feature, geometry }] }, [[2, 2], [-0.1, 2]]))
      .toEqual([-0.1, 0, 10, 10]);
  });
});

describe("country-map helpers", () => {
  it("keeps the Aleutians and mainland US together across the date line", () => {
    const points = [[179, 52], [-179, 51], [-157, 21], [-67, 45], [-155, 71]];
    expect(countryMapBounds(points)).toEqual([179, 21, 293, 71]);
  });

  it("keeps ordinary bounds across Greenwich and handles sparse locations", () => {
    expect(countryMapBounds([[-6, 50], [2, 59]])).toEqual([-6, 50, 2, 59]);
    expect(countryMapBounds([[-75, 42]])).toEqual([-75, 42, -75, 42]);
    expect(countryMapBounds([])).toBeUndefined();
  });

  it("only maps cancelled projects when explicitly included", () => {
    const filters = { includeDefunct: true, includePlanned: true };
    const project = { status: "cancelled" } as const;
    expect(isCountryMapParkVisible(project, filters)).toBe(false);
    expect(isCountryMapParkVisible(project, { ...filters, includeCancelled: true })).toBe(true);
  });

  it("filters parks according to defunct and planned toggles", () => {
    expect(
      sampleParks
        .filter((park) =>
          isCountryMapParkVisible(park, { includeDefunct: false, includePlanned: false }),
        )
        .map((park) => park.slug),
    ).toEqual(["efteling", "toverland", "unmapped-park"]);

    expect(
      sampleParks
        .filter((park) =>
          isCountryMapParkVisible(park, { includeDefunct: true, includePlanned: false }),
        )
        .map((park) => park.slug),
    ).toEqual(["efteling", "toverland", "land-van-ooit", "unmapped-park"]);

    expect(
      sampleParks
        .filter((park) =>
          isCountryMapParkVisible(park, { includeDefunct: false, includePlanned: true }),
        )
        .map((park) => park.slug),
    ).toEqual(["efteling", "toverland", "future-park", "unmapped-park"]);
  });

  it("carries estimated locations through to the country map popup", () => {
    const { features } = buildCountryParksGeoJson(
      [{ ...sampleParks[2], geo: { lat: 32, lng: -91, approximate: true } }],
      { includeDefunct: true, includePlanned: false },
    );
    expect(extractClickedParks(features)).toEqual([
      { name: "Land van Ooit", slug: "land-van-ooit", status: "defunct", approximate: true },
    ]);
  });

  it("builds a GeoJSON FeatureCollection containing only mapped visible parks", () => {
    const geoJson = buildCountryParksGeoJson(sampleParks, {
      includeDefunct: false,
      includePlanned: true,
    });

    expect(geoJson).toEqual({
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          geometry: { type: "Point", coordinates: [5.05, 51.65] },
          properties: { name: "Efteling", slug: "efteling", status: "operating" },
        },
        {
          type: "Feature",
          geometry: { type: "Point", coordinates: [5.984, 51.396] },
          properties: { name: "Toverland", slug: "toverland", status: "operating", seasonal: true },
        },
        {
          type: "Feature",
          geometry: { type: "Point", coordinates: [4.5, 52.1] },
          properties: { name: "Future Park", slug: "future-park", status: "planned" },
        },
      ],
    });
  });

  it("prefers a bold font stack already present in the map style", () => {
    expect(
      selectClusterTextFont([
        { type: "fill" },
        { type: "symbol", layout: { "text-font": ["Noto Sans Regular"] } },
        { type: "symbol", layout: { "text-font": ["Noto Sans Bold"] } },
      ]),
    ).toEqual(["Noto Sans Bold"]);

    expect(
      selectClusterTextFont([
        { type: "symbol", layout: { "text-font": ["Klokantech Noto Sans Regular"] } },
      ]),
    ).toEqual(["Klokantech Noto Sans Regular"]);

    expect(selectClusterTextFont([])).toEqual(DEFAULT_CLUSTER_TEXT_FONT);
  });

  it("extracts and deduplicates clicked park features", () => {
    expect(
      extractClickedParks([
        { properties: { name: "Efteling", slug: "efteling", status: "operating" } },
        { properties: { name: "Efteling", slug: "efteling", status: "operating" } },
        { properties: { name: "Toverland", slug: "toverland", status: "operating", seasonal: true } },
        { properties: { name: "Land van Ooit", slug: "land-van-ooit", status: "defunct" } },
        { properties: { cluster: true, point_count: 3 } },
      ]),
    ).toEqual([
      { name: "Efteling", slug: "efteling", status: "operating" },
      { name: "Toverland", slug: "toverland", status: "operating", seasonal: true },
      { name: "Land van Ooit", slug: "land-van-ooit", status: "defunct" },
    ]);
  });
});
