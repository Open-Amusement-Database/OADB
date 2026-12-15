import { describe, expect, it } from "vitest";
import { collectionNames, collections } from "./collections";
import {
  inboundReferences,
  serializeRecord,
  validateRepository,
  validateAttractionRideModels,
  type RepositoryEntry,
} from "./repository";

describe("collection registry", () => {
  it("covers every persisted collection with a browser-safe schema", () => {
    expect(Object.keys(collections)).toEqual(expect.arrayContaining([...collectionNames]));
    for (const definition of Object.values(collections)) {
      expect(definition.folder).toBe(`src/content/${definition.name}`);
      expect(definition.schema).toBeDefined();
    }
  });
});

describe("ride-model evidence precision", () => {
  const model = (id: string, parentRideModelId?: string): RepositoryEntry => ({
    collection: "rideModels",
    path: `src/content/rideModels/${id}.json`,
    data: { id, ...(parentRideModelId ? { parentRideModelId } : {}) },
  });
  const ride = (rideModelId: string, customConfiguration?: true): RepositoryEntry => ({
    collection: "attractions",
    path: "src/content/attractions/ride.json",
    data: { rideModel: { rideModelId, ...(customConfiguration ? { customConfiguration } : {}) } },
  });

  it("keeps a supported family valid when standardized variants are later added", () => {
    const entries = [model("family"), ride("family")];
    expect(validateAttractionRideModels(entries)).toEqual([]);
    expect(validateAttractionRideModels([...entries, model("variant", "family")])).toEqual([]);
  });

  it("accepts an exact variant or a proven custom installation", () => {
    const entries = [model("family"), model("variant", "family")];
    expect(validateAttractionRideModels([...entries, ride("variant")])).toEqual([]);
    expect(validateAttractionRideModels([...entries, ride("family", true)])).toEqual([]);
  });

  it("still rejects a custom flag on a model with no standardized children", () => {
    expect(validateAttractionRideModels([model("family"), ride("family", true)])).toEqual([
      expect.objectContaining({ field: "rideModel.customConfiguration" }),
    ]);
  });
});

describe("repository validation", () => {
  const park = (id: string, slug = id): RepositoryEntry => ({
    collection: "parks",
    path: `src/content/parks/${slug}.json`,
    data: {
      id,
      slug,
      name: id,
      draft: false,
      countryCode: "NL",
      location: { latitude: 1, longitude: 1 },
      imageIds: [],
    },
  });

  it("finds duplicate IDs and missing relationships", () => {
    const entries: RepositoryEntry[] = [
      park("one"),
      park("one", "two"),
      {
        collection: "attractions",
        path: "src/content/attractions/ride.json",
        data: {
          id: "ride",
          slug: "ride",
          name: "Ride",
          type: "other",
          parkId: "missing",
          draft: false,
          imageIds: [],
        },
      },
    ];
    const messages = validateRepository(entries).map((issue) => issue.message);
    expect(messages).toContain("Duplicate ID 'one' (also in src/content/parks/one.json)");
    expect(messages).toContain("Unknown parks ID 'missing'");
  });

  it("checks former installation slugs in either editing order", () => {
    const moved: RepositoryEntry = {
      collection: "attractions",
      path: "src/content/attractions/moved.json",
      data: {
        id: "moved",
        name: "New name",
        slug: "new-name",
        parkId: "destination",
        status: "operating",
        history: [{
          date: "2012",
          changes: [
            { path: "parkId", oldValue: "origin", newValue: "destination" },
            { path: "slug", oldValue: "old-name", newValue: "new-name" },
          ],
        }],
      },
    };
    const other: RepositoryEntry = {
      collection: "attractions",
      path: "src/content/attractions/other.json",
      data: { id: "other", name: "Old name", slug: "old-name", parkId: "origin", status: "removed" },
    };
    const conflicts = (...rides: RepositoryEntry[]) =>
      validateRepository([park("origin"), park("destination"), ...rides])
        .filter((issue) => issue.message.startsWith("Duplicate slug"));

    expect(conflicts(other, moved)).toEqual([{
      path: moved.path,
      field: "history",
      message: `Duplicate slug 'old-name' at park 'origin' (also in ${other.path})`,
    }]);
    expect(conflicts(moved, other)).toEqual([{
      path: other.path,
      field: "slug",
      message: `Duplicate slug 'old-name' at park 'origin' (also in ${moved.path})`,
    }]);

    // The destination slug is available in the original park.
    other.data.slug = "new-name";
    expect(conflicts(moved, other)).toEqual([]);
    other.data.parkId = "destination";
    expect(conflicts(moved, other)).toHaveLength(1);
  });

  it("reports inbound references", () => {
    const entries = [
      park("park"),
      {
        collection: "attractions",
        path: "src/content/attractions/ride.json",
        data: { parkId: "park" },
      } as RepositoryEntry,
    ];
    expect(inboundReferences(entries, "parks", "park")).toHaveLength(1);
  });

  it("validates contributor references and protects credited profiles from deletion", () => {
    const image: RepositoryEntry = {
      collection: "images",
      path: "src/content/images/photo.json",
      data: {
        id: "photo",
        path: "/uploads/photo.jpg",
        licenseId: "license",
        contributorId: "github-123",
      },
    };
    const contributor: RepositoryEntry = {
      collection: "contributors",
      path: "src/content/contributors/github-123.json",
      data: { id: "github-123", name: "Photographer", url: "https://example.org" },
    };
    const creditIssues = (entries: RepositoryEntry[]) =>
      validateRepository(entries).filter((issue) => issue.field === "contributorId");
    expect(creditIssues([image])).toEqual([
      expect.objectContaining({ message: "Unknown contributors ID 'github-123'" }),
    ]);
    expect(creditIssues([image, contributor])).toEqual([]);
    expect(inboundReferences([image, contributor], "contributors", "github-123")).toEqual([
      { entry: image, field: "contributorId" },
    ]);
  });

  const org = (id: string, name = id): RepositoryEntry => ({
    collection: "organizations",
    path: `src/content/organizations/${id}.json`,
    data: { id, slug: id, name, orgType: "company", countryCode: "NL", draft: false },
  });

  it("resolves organization stakes and validates dated ownership changes", () => {
    const company = org("company");
    const stake = { organizationId: "owner", stakePercent: 47.5, effectiveFrom: "2025" };
    company.data.ownership = [stake];
    company.data.history = [{
      date: "2025",
      changes: [{ path: "ownership", oldValue: [{ organizationId: "former" }], newValue: [stake] }],
    }];
    const entries = [company, org("owner"), org("former")];
    expect(validateRepository(entries)).toEqual([]);
    expect(inboundReferences(entries, "organizations", "owner")).toContainEqual({
      entry: company, field: "ownership.*.organizationId",
    });
    expect(validateRepository([company]).map(({ message }) => message)).toEqual(
      expect.arrayContaining([
        "Unknown organizations ID 'owner'",
        "Unknown or incompatible historical organizations ID 'former'",
      ]),
    );
    company.data.ownership = [{ ...stake, stakePercent: 101, effectiveTo: "2024" }];
    expect(validateRepository(entries).map(({ field }) => field)).toEqual(
      expect.arrayContaining(["ownership.0.stakePercent", "ownership.0"]),
    );
  });

  it("validates current and historical vehicle manufacturer references", () => {
    const ride: RepositoryEntry = {
      collection: "attractions",
      path: "src/content/attractions/python.json",
      data: {
        id: "python",
        slug: "python",
        parkId: "park",
        name: "Python",
        status: "operating",
        draft: false,
        vehicles: { manufacturerIds: ["vekoma"], model: "MK-1212", count: 3 },
        history: [
          {
            date: "2011-12-16",
            changes: [
              {
                path: "vehicles",
                oldValue: { manufacturerIds: ["kumbak"] },
                newValue: { manufacturerIds: ["vekoma"], model: "MK-1212", count: 2 },
              },
            ],
          },
        ],
      },
    };
    const vehicleIssues = (entries: RepositoryEntry[]) =>
      validateRepository(entries).filter((issue) => issue.message.includes("organizations ID"));
    expect(vehicleIssues([park("park"), ride]).map((issue) => issue.message)).toEqual(
      expect.arrayContaining([
        "Unknown organizations ID 'vekoma'",
        "Unknown or incompatible historical organizations ID 'kumbak'",
        "Unknown or incompatible historical organizations ID 'vekoma'",
      ]),
    );
    const complete = [park("park"), org("vekoma", "Vekoma"), org("kumbak", "KumbaK"), ride];
    expect(vehicleIssues(complete)).toEqual([]);
    expect(inboundReferences(complete, "organizations", "kumbak")).toEqual([
      { entry: ride, field: "history.0.changes.0.oldValue.manufacturerIds.*" },
    ]);
    expect(inboundReferences(complete, "organizations", "vekoma")).toEqual(
      expect.arrayContaining([{ entry: ride, field: "vehicles.manufacturerIds.*" }]),
    );
  });

  it("serializes stable two-space JSON with a trailing newline", () => {
    expect(serializeRecord({ id: "x" })).toBe('{\n  "id": "x"\n}\n');
  });
});
