import { describe, expect, it } from "vitest";
import { collections } from "./core/collections";
import { flatten, normalizeRecord, schemaFields } from "./forms/schema-fields";
import { locationPoint } from "./forms/attraction-locations";

const attraction = {
  id: "ride",
  slug: "ride",
  parkId: "park",
  name: "Ride",
  status: "operating",
  draft: true,
};

describe("attraction locations", () => {
  it("can save locations when unrelated optional list controls are empty", () => {
    const normalized = normalizeRecord(collections.attractions.schema as never, {
      ...attraction,
      "location.lat": "52.1475",
      "location.lng": "4.3803",
      courses: [],
      "trajectory.guidance": [],
      "trajectory.propulsion": [],
      "trajectory.elements": [],
    });
    expect(collections.attractions.schema.safeParse(normalized).success).toBe(true);
    expect(normalized.courses).toBeUndefined();
  });
  it("keeps each point optional and validates complete coordinates independently", () => {
    expect(collections.attractions.schema.safeParse(attraction).success).toBe(true);
    for (const field of ["location", "entranceLocation", "exitLocation"]) {
      expect(
        collections.attractions.schema.safeParse({ ...attraction, [field]: { lat: 0, lng: 0 } })
          .success,
      ).toBe(true);
      for (const point of [
        { lat: 52 },
        { lng: 4 },
        { lat: 91, lng: 4 },
        { lat: 52, lng: -181 },
        { lat: NaN, lng: 4 },
      ]) {
        expect(
          collections.attractions.schema.safeParse({ ...attraction, [field]: point }).success,
        ).toBe(false);
      }
    }
  });

  it("round-trips precise coordinates, removes cleared pairs and ignores map UI state", () => {
    const values = {
      ...attraction,
      location: { lat: 52.1475159, lng: 4.3803108 },
      entranceLocation: { lat: 0, lng: 0 },
    };
    const normalized = normalizeRecord(collections.attractions.schema as never, flatten(values));
    expect(normalized).toEqual(values);
    expect(
      normalizeRecord(collections.attractions.schema as never, {
        ...flatten(values),
        "location.lat": "",
        "location.lng": "",
        "exitLocation.lat": "-90",
        "exitLocation.lng": "180",
        __locationsMap: "satellite",
      }),
    ).toEqual({
      ...attraction,
      entranceLocation: { lat: 0, lng: 0 },
      exitLocation: { lat: -90, lng: 180 },
    });
  });

  it("does not turn empty or invalid input into a marker at zero", () => {
    expect(locationPoint("0", 0)).toEqual({ lat: 0, lng: 0 });
    for (const lat of ["", " ", undefined, null, false, "bad", Infinity, 91]) {
      expect(locationPoint(lat, 4)).toBeUndefined();
    }
    expect(locationPoint(52, "")).toBeUndefined();
    expect(locationPoint(52, 181)).toBeUndefined();
  });

  it("groups the standalone address, map and coordinate inputs on the attraction Locations tab only", () => {
    const state = { entries: [], files: [], revision: "test", backend: {} } as never;
    const fields = schemaFields(collections.attractions, state, attraction);
    expect(fields.filter((field) => field.tab === "Locations").map((field) => field.name)).toEqual([
      "standaloneAddress.streetAddress",
      "standaloneAddress.postalCode",
      "standaloneAddress.locality",
      "standaloneAddress.region",
      "standaloneAddress.countryCode",
      "standaloneAddress.full",
      "__locationsMap",
      "location.lat",
      "location.lng",
      "entranceLocation.lat",
      "entranceLocation.lng",
      "exitLocation.lat",
      "exitLocation.lng",
    ]);
    expect(
      schemaFields(collections.parks, state, {}).some((field) => field.name === "__locationsMap"),
    ).toBe(false);
  });
});
