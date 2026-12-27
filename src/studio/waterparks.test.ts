import { describe, expect, it } from "vitest";
import { parksSchema } from "../content/schemas";
import { hasWaterpark, waterparksForPark } from "../lib/waterparks";
import { collections } from "./core/collections";
import { inboundReferences, validateRepository, type RepositoryEntry } from "./core/repository";
import { normalizeRecord, schemaFields } from "./forms/schema-fields";

const park = {
  id: "park",
  slug: "park",
  name: "Park",
  draft: false,
  status: "operating",
  address: { countryCode: "NL", locality: "Example" },
};
const facility = {
  id: "former-waterpark",
  name: "Former water park",
  status: "defunct",
  draft: false,
  imageIds: ["photo"],
  primaryImageId: "photo",
  sources: [{ name: "Map", imageId: "map" }],
  history: [
    {
      date: "1999",
      title: "Construction started",
      sources: [{ name: "Construction photo", imageId: "building" }],
    },
  ],
};

describe("water-park facilities", () => {
  it.each(["restaurants", "shops"] as const)(
    "keeps %s attached to a single place when a water park becomes a facility",
    (collection) => {
      const amenity = { id: "cafe", slug: "cafe", name: "Cafe", destinationId: "site" };
      expect(collections[collection].schema.safeParse(amenity).success).toBe(true);
      expect(collections[collection].schema.safeParse({ ...amenity, parkId: "park" }).success).toBe(
        false,
      );
      expect(
        collections[collection].schema.safeParse({ id: "cafe", slug: "cafe", name: "Cafe" })
          .success,
      ).toBe(false);
      const entry: RepositoryEntry = {
        collection,
        path: `src/content/${collection}/cafe.json`,
        data: amenity,
      };
      expect(validateRepository([entry]).some(({ field }) => field === "destinationId")).toBe(true);
    },
  );
  it("preserves optional facilities and historical records without requiring a live website", () => {
    expect(collections.parks.schema.parse(park)).not.toHaveProperty("waterparks");
    const record = { ...park, waterparks: [facility] };
    expect(collections.parks.schema.parse(record)).toMatchObject(record);
    expect(normalizeRecord(collections.parks.schema as never, record)).toEqual(record);
    expect(
      collections.destinations.schema.safeParse({
        id: "site",
        slug: "site",
        name: "Site",
        kind: "shared-site",
        waterparks: [{ name: "Existing facility", website: "https://example.com" }],
      }).success,
    ).toBe(true);
    expect(
      collections.parks.schema.safeParse({
        ...park,
        waterparks: [{ ...facility, imageIds: [] }],
      }).success,
    ).toBe(false);
  });

  it("resolves published facilities only from the park and its own destination", () => {
    const destination = { id: "site", draft: false, waterparks: [{ name: "Shared" }] };
    expect(hasWaterpark({}, destination)).toBe(false);
    expect(hasWaterpark({ destinationId: "site" }, destination)).toBe(true);
    expect(hasWaterpark({ destinationId: "site" }, { ...destination, draft: true })).toBe(false);
    const cancelled = parksSchema.parse({
      ...park,
      status: "cancelled",
      waterparks: [{ name: "Unbuilt", status: "cancelled" }],
    });
    expect(cancelled.status).toBe("cancelled");
    expect(hasWaterpark(cancelled)).toBe(false);
    const historical = { name: "Old", status: "defunct" as const };
    const candidate = {
      waterparks: [
        historical,
        { name: "Draft", draft: true },
        { name: "Future", status: "planned" as const },
      ],
    };
    expect(waterparksForPark(candidate).map(({ name }) => name)).toEqual(["Old", "Future"]);
    expect(hasWaterpark(candidate)).toBe(false);
    expect(
      hasWaterpark({ waterparks: [{ name: "Seasonal", status: "operating", seasonal: true }] }),
    ).toBe(true);
    expect(
      collections.parks.schema.safeParse({
        ...park,
        waterparks: [{ name: "Legacy seasonal", status: "seasonal" }],
      }).success,
    ).toBe(false);
    const parsedSeasonal = parksSchema.parse({
      ...park,
      waterparks: [{ name: "Seasonal", status: "operating", seasonal: true }],
    });
    expect(parsedSeasonal.waterparks?.[0]).toMatchObject({
      status: "operating",
      seasonal: true,
    });
    const parsedDefault = parksSchema.parse({
      ...park,
      waterparks: [{ name: "Standard", status: "operating" }],
    });
    expect(parsedDefault.waterparks?.[0]).not.toHaveProperty("seasonal");
  });

  it.each(["parks", "destinations"] as const)(
    "protects nested images and history references in %s",
    (collection) => {
      const entry: RepositoryEntry = {
        collection,
        path: `src/content/${collection}/site.json`,
        data: {
          ...(collection === "parks"
            ? park
            : { id: "site", slug: "site", name: "Site", kind: "shared-site" }),
          waterparks: [facility],
        },
      };
      const fields = schemaFields(
        collections[collection],
        {
          entries: [],
          files: [],
          revision: "test",
          backend: {},
        } as never,
        entry.data,
      );
      expect(fields.find((field) => field.name === "waterparks")).toMatchObject({
        kind: "array",
        of: expect.arrayContaining([expect.objectContaining({ name: "imageIds", kind: "select" })]),
      });
      const issues = validateRepository([entry]).filter(({ field }) =>
        field?.startsWith("waterparks."),
      );
      expect(issues.map(({ field }) => field)).toEqual([
        "waterparks.*.imageIds.*",
        "waterparks.*.primaryImageId",
        "waterparks.*.sources.*.imageId",
        "waterparks.*.history.*.sources.*.imageId",
      ]);
      expect(inboundReferences([entry], "images", "photo")).toHaveLength(2);
    },
  );
});
