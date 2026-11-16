import { describe, expect, it } from "vitest";
import { collections } from "./core/collections";
import { inboundReferences, validateRepository, type RepositoryEntry } from "./core/repository";
import { normalizeRecord, schemaFields } from "./forms/schema-fields";

const park = (id: string): RepositoryEntry => ({
  collection: "parks",
  path: `src/content/parks/${id}.json`,
  data: {
    id,
    slug: id,
    name: id,
    status: "operating",
    address: { countryCode: "NL", locality: "Test" },
  },
});
const region = (
  id: string,
  parkId = "efteling",
  enclosingParkRegionId?: string,
): RepositoryEntry => ({
  collection: "parkRegions",
  path: `src/content/parkRegions/${id}.json`,
  data: {
    id,
    slug: id,
    name: id,
    parkId,
    ...(enclosingParkRegionId ? { enclosingParkRegionId } : {}),
  },
});
const marerijk = region("marerijk");
const sprookjesbos = region("sprookjesbos", "efteling", "marerijk");
const base = [park("efteling"), marerijk, sprookjesbos];

describe("park regions", () => {
  it("keeps area status optional and independent of seasonality or known closure dates", () => {
    const schema = collections.parkRegions.schema;
    expect(schema.parse(marerijk.data)).not.toHaveProperty("status");
    for (const status of ["current", "former"]) {
      const parsed = schema.parse({ ...marerijk.data, status, seasonal: true });
      expect(parsed).toMatchObject({ status, seasonal: true, history: [] });
    }
    expect(schema.safeParse({ ...marerijk.data, status: "closed" }).success).toBe(false);
    const historical = { ...sprookjesbos, data: { ...sprookjesbos.data, status: "former" } };
    expect(validateRepository([park("efteling"), marerijk, historical])).toEqual([]);
  });

  it("supports top-level and nested regions without requiring an enclosing area", () => {
    expect(validateRepository(base)).toEqual([]);
    expect(
      collections.parkRegions.schema.safeParse({ ...marerijk.data, parkId: undefined }).success,
    ).toBe(false);
    expect(inboundReferences(base, "parkRegions", "marerijk")).toEqual([
      { entry: sprookjesbos, field: "enclosingParkRegionId" },
    ]);
  });

  it.each(["attractions", "restaurants", "shops"] as const)(
    "allows optional enclosing areas on %s",
    (collection) => {
      const entry: RepositoryEntry = {
        collection,
        path: `src/content/${collection}/place.json`,
        data: {
          id: "place",
          slug: "place",
          name: "Place",
          parkId: "efteling",
          ...(collection === "attractions" ? { status: "operating" } : {}),
        },
      };
      expect(validateRepository([...base, entry])).toEqual([]);
      entry.data.enclosingParkRegionId = "sprookjesbos";
      expect(validateRepository([...base, entry])).toEqual([]);
      entry.data.enclosingParkRegionId = "missing";
      expect(validateRepository([...base, entry])).toContainEqual(
        expect.objectContaining({
          field: "enclosingParkRegionId",
          message: "Unknown parkRegions ID 'missing'",
        }),
      );
    },
  );

  it("rejects unknown parks, unknown areas, self-enclosure, and longer cycles", () => {
    expect(validateRepository([region("area", "missing")])).toContainEqual(
      expect.objectContaining({ field: "parkId" }),
    );
    expect(
      validateRepository([park("efteling"), region("area", "efteling", "missing")]),
    ).toContainEqual(
      expect.objectContaining({
        field: "enclosingParkRegionId",
        message: "Unknown parkRegions ID 'missing'",
      }),
    );
    expect(
      validateRepository([park("efteling"), region("area", "efteling", "area")]),
    ).toContainEqual(expect.objectContaining({ message: "A park region cannot enclose itself" }));
    const cyclic = [
      park("efteling"),
      region("a", "efteling", "b"),
      region("b", "efteling", "c"),
      region("c", "efteling", "a"),
    ];
    expect(
      validateRepository(cyclic).filter((issue) => issue.message.includes("cycle")),
    ).toHaveLength(3);
  });

  it("rejects enclosing areas in another park and on district-only places", () => {
    expect(
      validateRepository([...base, park("other"), region("area", "other", "marerijk")]),
    ).toContainEqual(
      expect.objectContaining({ message: "Enclosing area must belong to the same park" }),
    );
    const shop: RepositoryEntry = {
      collection: "shops",
      path: "src/content/shops/shop.json",
      data: {
        id: "shop",
        slug: "shop",
        name: "Shop",
        districtId: "district",
        enclosingParkRegionId: "marerijk",
      },
    };
    expect(validateRepository([...base, shop])).toContainEqual(
      expect.objectContaining({
        field: "enclosingParkRegionId",
        message: "Enclosing area must belong to the same park",
      }),
    );
  });

  it("offers same-park areas, excludes self, and updates when the park changes", async () => {
    const state = {
      entries: [...base, region("frontierland", "disneyland")],
      files: [],
      revision: "test",
      backend: {},
    } as never;
    for (const name of ["parkRegions", "attractions", "restaurants", "shops"] as const) {
      const field = schemaFields(collections[name], state, {}).find(
        (field) => field.name === "enclosingParkRegionId",
      );
      expect(field).toMatchObject({
        kind: "select",
        displayName: "Enclosing area",
        reloadOnChangeOf: ["parkId", "id"],
      });
      if (field?.kind !== "select" || typeof field.options !== "function")
        throw new Error("Expected dynamic area selector");
      expect(
        await field.options({ data: { id: "sprookjesbos", parkId: "efteling" } } as never),
      ).toEqual([{ value: "marerijk", label: "marerijk" }]);
      expect(await field.options({ data: { parkId: "disneyland" } } as never)).toEqual([
        { value: "frontierland", label: "frontierland" },
      ]);
      expect(await field.options({ data: {} } as never)).toEqual([]);
      expect(
        normalizeRecord(collections[name].schema as never, { enclosingParkRegionId: "" }),
      ).toEqual({});
    }
  });
});
