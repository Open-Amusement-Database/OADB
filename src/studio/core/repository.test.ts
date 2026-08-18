import { describe, expect, it } from "vitest";
import { collectionNames, collections } from "./collections";
import {
  inboundReferences,
  serializeRecord,
  validateRepository,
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

  it("serializes stable two-space JSON with a trailing newline", () => {
    expect(serializeRecord({ id: "x" })).toBe('{\n  "id": "x"\n}\n');
  });
});
