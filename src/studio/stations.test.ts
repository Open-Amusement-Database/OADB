import { describe, expect, it } from "vitest";
import { collections } from "./core/collections";
import { inboundReferences, validateRepository, type RepositoryEntry } from "./core/repository";
import { normalizeRecord, schemaFields } from "./forms/schema-fields";

const attraction = {
  id: "railway",
  slug: "railway",
  name: "Railway",
  parkId: "park",
  status: "operating",
  draft: false,
};
const station = {
  name: "Old Station",
  status: "removed",
  imageIds: ["photo"],
  primaryImageId: "photo",
  sources: [{ name: "Historic map", imageId: "map" }],
  history: [
    { date: "1984", kind: "publicOpening" },
    {
      date: "1999",
      kind: "renameOrRebrand",
      previousName: "East Station",
      newName: "Old Station",
    },
    { date: "2009", kind: "closure", statusAfter: "removed" },
  ],
};

describe("attraction stations", () => {
  it("keeps stations optional and station history independent of ride operation", () => {
    const schema = collections.attractions.schema;
    expect(schema.parse(attraction)).not.toHaveProperty("stations");
    expect(schema.parse({ ...attraction, stations: [{ name: "Station" }] })).toMatchObject({
      stations: [{ name: "Station" }],
    });
    const parsed = schema.parse({ ...attraction, stations: [station] });
    expect(parsed).toMatchObject({ status: "operating", history: [], stations: [station] });
    expect(schema.safeParse({ ...attraction, stations: [{}] }).success).toBe(false);
    expect(
      schema.safeParse({ ...attraction, stations: [{ ...station, imageIds: [] }] }).success,
    ).toBe(false);
    expect(
      schema.safeParse({
        ...attraction,
        stations: [{ name: "Station", history: [{ date: "2020", kind: "retrack" }] }],
      }).success,
    ).toBe(false);
  });

  it("edits and round-trips station image selectors and nested history in Studio", () => {
    const record = { ...attraction, stations: [station] };
    const fields = schemaFields(
      collections.attractions,
      { entries: [], files: [], revision: "test", backend: {} } as never,
      record,
    );
    expect(fields.find((field) => field.name === "stations")).toMatchObject({
      kind: "array",
      tab: "Stations",
      of: expect.arrayContaining([
        expect.objectContaining({ name: "imageIds", kind: "select", multiple: true }),
        expect.objectContaining({ name: "primaryImageId", kind: "select", multiple: false }),
        expect.objectContaining({
          name: "history",
          kind: "array",
          of: expect.arrayContaining([expect.objectContaining({ name: "kind", kind: "select" })]),
        }),
      ]),
    });
    expect(normalizeRecord(collections.attractions.schema as never, record)).toEqual(record);
  });

  it("validates nested references and protects station images from deletion", () => {
    const ride: RepositoryEntry = {
      collection: "attractions",
      path: "src/content/attractions/railway.json",
      data: {
        ...attraction,
        stations: [
          {
            ...station,
            history: [
              { date: "1983", kind: "constructionStarted", contractorOrganizationIds: ["builder"] },
              {
                date: "1990",
                kind: "ownershipChange",
                previousOwnerOrganizationIds: ["old-owner"],
                newOwnerOrganizationIds: ["new-owner"],
              },
            ],
          },
        ],
      },
    };
    const nestedIssues = (entries: RepositoryEntry[]) =>
      validateRepository(entries).filter((issue) => issue.field?.startsWith("stations."));
    expect(nestedIssues([ride]).map((issue) => issue.field)).toEqual([
      "stations.*.imageIds.*",
      "stations.*.primaryImageId",
      "stations.*.sources.*.imageId",
      "stations.*.history.*.contractorOrganizationIds.*",
      "stations.*.history.*.previousOwnerOrganizationIds.*",
      "stations.*.history.*.newOwnerOrganizationIds.*",
    ]);
    const targets: RepositoryEntry[] = [
      ...["photo", "map"].map((id) => ({
        collection: "images" as const,
        path: `src/content/images/${id}.json`,
        data: { id },
      })),
      ...["builder", "old-owner", "new-owner"].map((id) => ({
        collection: "organizations" as const,
        path: `src/content/organizations/${id}.json`,
        data: { id },
      })),
    ];
    expect(nestedIssues([ride, ...targets])).toEqual([]);
    expect(inboundReferences([ride, ...targets], "images", "photo")).toEqual([
      { entry: ride, field: "stations.*.imageIds.*" },
      { entry: ride, field: "stations.*.primaryImageId" },
    ]);
  });
});
