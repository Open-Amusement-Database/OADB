import { describe, expect, it } from "vitest";
import {
  buildCountryParksGeoJson,
  countryMapBounds,
  DEFAULT_CLUSTER_TEXT_FONT,
  extractClickedParks,
  isCountryMapParkVisible,
  selectClusterTextFont,
  type CountryMapPark,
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
