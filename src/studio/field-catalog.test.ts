import { describe, expect, it } from "vitest";
import { missingParkLocations } from "./park-locations";
import { nearbyParks, photoTargets } from "./photos";
import { buildFieldCatalog, fieldEntries } from "./field-catalog";

const source = {
  parks: [
    {
      id: "park-file",
      data: {
        id: "park",
        name: "Park",
        draft: false,
        address: { locality: "Wavre", countryCode: "BE", full: "Wavre" },
        geo: { lat: 50.7, lng: 4.6 },
      },
    },
    {
      id: "far-file",
      data: { id: "far", name: "Far", address: { countryCode: "FR", full: "France" } },
    },
  ],
  attractions: [
    {
      id: "ride-file",
      data: { id: "ride", name: "Ride", parkId: "park", status: "operating", draft: true },
    },
    {
      id: "mapped-file",
      data: {
        id: "mapped",
        name: "Mapped",
        parkId: "park",
        status: "operating",
        location: { lat: 50.7, lng: 4.6 },
      },
    },
  ],
  restaurants: [
    { id: "cafe-file", data: { id: "cafe", name: "Cafe", parkId: "park" } },
    {
      id: "district-file",
      data: { id: "district-cafe", name: "District", districtId: "district" },
    },
  ],
  shops: [{ id: "shop-file", data: { id: "shop", name: "Shop", parkId: "park" } }],
  licenses: [
    {
      id: "cc-by-4-0",
      data: {
        id: "cc-by-4-0",
        name: "CC BY 4.0",
        shortName: "CC BY 4.0",
        canonicalUrl: "https://creativecommons.org/licenses/by/4.0/",
        kind: "license",
        version: "4.0",
        requiresAttribution: true,
        requiresShareAlike: false,
        draft: false,
      },
    },
  ],
};

describe("field catalog", () => {
  const entries = fieldEntries(buildFieldCatalog(source));

  it("keeps the fields the photo and location tools read", () => {
    expect(entries.find((entry) => entry.data.id === "park")?.data).toMatchObject({
      name: "Park",
      geo: { lat: 50.7, lng: 4.6 },
      address: { locality: "Wavre", countryCode: "BE" },
    });
    expect(entries.find((entry) => entry.data.id === "ride")).toMatchObject({
      path: "src/content/attractions/ride-file.json",
      data: { draft: true, status: "operating", parkId: "park" },
    });
    expect(entries.find((entry) => entry.data.id === "cc-by-4-0")?.data).toMatchObject({
      shortName: "CC BY 4.0",
      kind: "license",
      version: "4.0",
      requiresAttribution: true,
      requiresShareAlike: false,
    });
    expect(entries.some((entry) => entry.data.id === "district-cafe")).toBe(false);
  });

  it("feeds nearby parks, photo subjects, and missing locations", () => {
    expect(nearbyParks(entries, { lat: 50.7, lng: 4.6 }).map(({ entry }) => entry.data.id)).toEqual(
      ["park"],
    );
    expect(photoTargets(entries, "park").map((entry) => entry.data.id)).toEqual([
      "park",
      "ride",
      "mapped",
      "cafe",
      "shop",
    ]);
    expect(missingParkLocations(entries, "park").map((entry) => entry.data.id)).toEqual(["ride"]);
  });
});
