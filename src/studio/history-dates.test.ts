import { describe, expect, it } from "vitest";
import { getOperationLabel } from "../lib/entity-display";
import { collections } from "./core/collections";
import { inboundReferences, validateRepository, type RepositoryEntry } from "./core/repository";
import { normalizeRecord, schemaFields } from "./forms/schema-fields";

const attraction = {
  id: "ride",
  slug: "ride",
  name: "Ride",
  parkId: "park",
  status: "operating",
  draft: false,
};
const candidates = [
  { date: "1968", sources: [{ name: "Station history", url: "https://example.com/station" }] },
  { date: "1969", sources: [{ name: "Railway history", imageId: "map" }] },
];
const event = { kind: "publicOpening", dateCandidates: candidates };
const variants = [
  { kind: "announced" },
  { kind: "constructionStarted" },
  { kind: "constructionFinished" },
  { kind: "pressOpening" },
  { kind: "limitedPreviews" },
  { kind: "publicOpening" },
  { kind: "closure" },
  { kind: "ownershipChange", newOwnerOrganizationIds: ["owner"] },
  { kind: "renameOrRebrand", previousName: "Old", newName: "New" },
  { kind: "relocation", newAddress: { countryCode: "NL", locality: "Kaatsheuvel" } },
  { kind: "announced", statusAfter: "planned" },
  { kind: "constructionStarted", statusAfter: "underConstruction" },
  { kind: "publicOpening", statusAfter: "operating" },
  { kind: "closure", statusAfter: "removed" },
  { kind: "retrack" },
  { kind: "trainChange" },
  { kind: "statusChange", newStatus: "removed" },
];

describe("sourced candidate history dates", () => {
  it.each(variants)("requires exactly one date representation for $kind", (variant) => {
    const parse = (dates: object) =>
      collections.attractions.schema.safeParse({
        ...attraction,
        history: [{ ...variant, ...dates }],
      });
    expect(parse({ date: "1969" }).success).toBe(true);
    expect(parse({ dateCandidates: candidates }).success).toBe(true);
    expect(parse({}).success).toBe(false);
    expect(parse({ date: "1969", dateCandidates: candidates }).success).toBe(false);
  });

  it("rejects single, duplicate, unsourced and malformed candidates", () => {
    for (const dateCandidates of [
      [],
      [candidates[0]],
      [candidates[0], candidates[0]],
      [{ date: "1968", sources: [] }, candidates[1]],
      [{ date: "1968" }, candidates[1]],
      [{ date: "unknown", sources: [{ name: "Book" }] }, candidates[1]],
    ]) {
      expect(
        collections.attractions.schema.safeParse({
          ...attraction,
          history: [{ kind: "publicOpening", dateCandidates }],
        }).success,
      ).toBe(false);
    }
  });

  it("supports generic collection history and station-local histories", () => {
    expect(
      collections.images.schema.safeParse({
        id: "photo",
        path: "/uploads/photo.jpg",
        attribution: "Photographer",
        licenseId: "cc-by-4-0",
        sources: [],
        history: [event],
      }).success,
    ).toBe(true);
    expect(
      collections.attractions.schema.safeParse({
        ...attraction,
        stations: [{ name: "Station", history: [event] }],
      }).success,
    ).toBe(true);
    expect(
      collections.attractions.schema.safeParse({
        ...attraction,
        stations: [{ name: "Station", history: [{ ...event, date: "1968" }] }],
      }).success,
    ).toBe(false);
  });

  it("round-trips sourced alternatives and exposes nested source selectors in Studio", () => {
    const record = {
      ...attraction,
      history: [event],
      stations: [{ name: "Station", history: [event] }],
    };
    expect(normalizeRecord(collections.attractions.schema as never, record)).toEqual(record);
    const fields = schemaFields(
      collections.attractions,
      { entries: [], files: [], revision: "test", backend: {} } as never,
      record,
    );
    const history = fields.find((field) => field.name === "history")!;
    expect(history).toMatchObject({
      kind: "array",
      of: expect.arrayContaining([
        expect.objectContaining({
          name: "dateCandidates",
          kind: "array",
          of: expect.arrayContaining([
            expect.objectContaining({
              name: "sources",
              kind: "array",
              of: expect.arrayContaining([
                expect.objectContaining({ name: "imageId", kind: "select" }),
              ]),
            }),
          ]),
        }),
      ]),
    });
    expect((history as { renderEntry: (entry: object) => string }).renderEntry(event)).toBe(
      "1968 or 1969 (disputed)",
    );
  });

  it("can switch between a single date and alternatives in the editor", () => {
    const schema = collections.attractions.schema;
    const disputed = normalizeRecord(schema as never, {
      ...attraction,
      history: [{ ...event, date: "" }],
    });
    expect(schema.safeParse(disputed).success).toBe(true);
    expect(disputed.history).toEqual([event]);
    const resolved = normalizeRecord(schema as never, {
      ...attraction,
      history: [{ kind: "publicOpening", date: "1969", dateCandidates: [] }],
    });
    expect(schema.safeParse(resolved).success).toBe(true);
    expect(resolved.history).toEqual([{ kind: "publicOpening", date: "1969" }]);
  });

  it("validates candidate source image references and prevents deletion of cited images", () => {
    const ride: RepositoryEntry = {
      collection: "attractions",
      path: "src/content/attractions/ride.json",
      data: { ...attraction, history: [event], stations: [{ name: "Station", history: [event] }] },
    };
    const issues = validateRepository([ride]).filter((issue) =>
      issue.field?.includes("dateCandidates"),
    );
    expect(issues.map((issue) => issue.field).sort()).toEqual([
      "history.*.dateCandidates.*.sources.*.imageId",
      "stations.*.history.*.dateCandidates.*.sources.*.imageId",
    ]);
    expect(
      inboundReferences([ride], "images", "map")
        .map((reference) => reference.field)
        .sort(),
    ).toEqual(issues.map((issue) => issue.field).sort());
    for (const definition of Object.values(collections).filter(
      (definition) => definition.name !== "contributors",
    )) {
      expect(definition.relationships).toContainEqual({
        path: "history.*.dateCandidates.*.sources.*.imageId",
        collection: "images",
      });
    }
  });

  it("does not turn a candidate or a later reopening into a definitive opening summary", () => {
    expect(getOperationLabel([event], "operating")).toBe("Operating");
    expect(getOperationLabel([event, { kind: "publicOpening", date: "1999" }], "operating")).toBe(
      "Operating",
    );
    expect(getOperationLabel([{ kind: "closure", dateCandidates: candidates }], "removed")).toBe(
      "Removed",
    );
    expect(getOperationLabel([{ kind: "publicOpening", date: "1969" }], "operating")).toBe(
      "Operating since 1969",
    );
  });
});
