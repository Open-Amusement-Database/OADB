import { describe, expect, it } from "vitest";
import { collections } from "./core/collections";
import { inboundReferences, validateRepository, type RepositoryEntry } from "./core/repository";
import { normalizeRecord, schemaFields } from "./forms/schema-fields";

const ride = {
  id: "ride",
  slug: "ride",
  draft: false,
  parkId: "park",
  name: "Ride",
  status: "operating",
};
const event = { date: "2017", changes: [{ path: "name", oldValue: "Old ride", newValue: "Ride" }] };
const parse = (history: unknown[]) =>
  collections.attractions.schema.safeParse({ ...ride, history });

describe("field-based history", () => {
  it("supports optional closure plans without changing operating status", () => {
    expect(collections.attractions.schema.parse(ride)).not.toHaveProperty("plannedClosureDate");
    for (const date of ["2027", "2027-01", "2027-01-03"]) {
      const record = {
        ...ride,
        plannedClosureDate: date,
        history: [
          { date: "2026-06-01", changes: [{ path: "plannedClosureDate", newValue: date }] },
        ],
      };
      expect(collections.attractions.schema.parse(record)).toMatchObject({
        status: "operating",
        plannedClosureDate: date,
      });
      expect(normalizeRecord(collections.attractions.schema as never, record)).toEqual(record);
    }
    expect(
      parse([{ date: "2026", changes: [{ path: "plannedClosureDate", newValue: "after winter" }] }])
        .success,
    ).toBe(false);
    expect(
      collections.attractions.schema.safeParse({ ...ride, plannedClosureDate: "2027-13" }).success,
    ).toBe(false);
    const fields = schemaFields(
      collections.attractions,
      { entries: [], files: [], revision: "test", backend: {} } as never,
      ride,
    );
    expect(fields.find((field) => field.name === "plannedClosureDate")).toMatchObject({
      tab: "History",
    });
  });

  it("accepts combined changes without an event type", () => {
    expect(
      parse([
        {
          ...event,
          changes: [
            ...event.changes,
            { path: "trajectory.lengthM", oldValue: 1189, newValue: 1244 },
            { path: "status", oldValue: "sbno", newValue: "operating" },
          ],
        },
      ]).success,
    ).toBe(true);
    expect(
      parse([
        {
          date: "2017",
          title: "Inauguration",
          sources: [{ name: "Park", url: "https://example.com" }],
        },
      ]).success,
    ).toBe(true);
  });

  it.each([
    { path: "status", newValue: "invented" },
    { path: "trajectory.lengthM", newValue: "longer" },
    { path: "trajectory.lenghtM", newValue: 1244 },
    { path: "id", newValue: "other" },
    { path: "history.0.description", newValue: "overwrite" },
    { path: "__proto__.name", newValue: "overwrite" },
    { path: "name" },
    { path: "name", oldValue: "Same", newValue: "Same" },
    { path: "status", newValue: null },
  ])("rejects invalid change $path", (change) => {
    expect(parse([{ date: "2017", changes: [change] }]).success).toBe(false);
  });

  it("distinguishes unknown values, absent fields, false, zero and JSON objects", () => {
    const history = [
      {
        date: "2017",
        changes: [
          { path: "trajectory.metrics.inversionsCount", oldValue: 0, newValue: 1 },
          { path: "draft", oldValue: true, newValue: false },
          { path: "location", oldValue: { lat: 51, lng: 5 }, newValue: null },
        ],
      },
    ];
    expect(parse(history).success).toBe(true);
    expect(normalizeRecord(collections.attractions.schema as never, { ...ride, history })).toEqual({
      ...ride,
      history,
    });
  });

  it("requires one date representation and meaningful content", () => {
    const dateCandidates = [
      { date: "2016", sources: [{ name: "Book" }] },
      { date: "2017", sources: [{ name: "Map" }] },
    ];
    expect(parse([{ changes: event.changes, dateCandidates }]).success).toBe(true);
    expect(parse([{ ...event, dateCandidates }]).success).toBe(false);
    expect(parse([{ date: "2017" }]).success).toBe(false);
    expect(parse([{ ...event, changes: [...event.changes, ...event.changes] }]).success).toBe(
      false,
    );
    expect(parse([{ ...event, kind: "renameOrRebrand" }]).success).toBe(false);
  });

  it("validates nested histories against their station or water-park subject", () => {
    expect(
      collections.attractions.schema.safeParse({
        ...ride,
        stations: [
          {
            name: "Station",
            history: [{ date: "2000", changes: [{ path: "status", newValue: "removed" }] }],
          },
        ],
      }).success,
    ).toBe(true);
    expect(
      collections.attractions.schema.safeParse({
        ...ride,
        stations: [{ name: "Station", history: [event] }],
      }).success,
    ).toBe(true);
    expect(
      collections.attractions.schema.safeParse({
        ...ride,
        stations: [
          {
            name: "Station",
            history: [{ date: "2000", changes: [{ path: "trajectory.lengthM", newValue: 100 }] }],
          },
        ],
      }).success,
    ).toBe(false);
  });

  it("validates localized dictionary paths using the dictionary key schema", () => {
    const taxonomy = {
      id: "element",
      slug: "element",
      draft: false,
      kind: "trajectoryElement",
      name: { en: "Loop" },
    };
    const withPath = (path: string) =>
      collections.taxonomy.schema.safeParse({
        ...taxonomy,
        history: [{ date: "2000", changes: [{ path, newValue: "Vertical loop" }] }],
      });
    expect(withPath("name.en-GB").success).toBe(true);
    expect(withPath("name.not-a-locale").success).toBe(false);
  });

  it("validates and protects references inside historical objects and arrays", () => {
    const entry: RepositoryEntry = {
      collection: "parks",
      path: "park.json",
      data: {
        id: "park",
        slug: "park",
        draft: false,
        name: "Park",
        status: "operating",
        address: { countryCode: "NL" },
        history: [
          {
            date: "2000",
            changes: [
              {
                path: "ownership",
                oldValue: [{ organizationId: "old-owner" }],
                newValue: [{ organizationId: "new-owner" }],
              },
            ],
          },
        ],
      },
    };
    const issues = validateRepository([entry]).filter((issue) => issue.field?.includes("changes"));
    expect(issues).toHaveLength(2);
    expect(inboundReferences([entry], "organizations", "old-owner")).toHaveLength(1);
    expect(inboundReferences([entry], "organizations", "new-owner")).toHaveLength(1);
  });

  it("offers change editors and event-source selectors in Studio", () => {
    const fields = schemaFields(
      collections.attractions,
      { entries: [], files: [], revision: "test", backend: {} } as never,
      ride,
    );
    const history = fields.find((field) => field.name === "history");
    expect(history).toMatchObject({
      kind: "array",
      of: expect.arrayContaining([
        expect.objectContaining({ name: "changes", kind: "array" }),
        expect.objectContaining({ name: "sources", kind: "array" }),
      ]),
    });
  });
});
