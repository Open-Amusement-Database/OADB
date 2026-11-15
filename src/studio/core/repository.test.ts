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

  it("serializes stable two-space JSON with a trailing newline", () => {
    expect(serializeRecord({ id: "x" })).toBe('{\n  "id": "x"\n}\n');
  });
});
