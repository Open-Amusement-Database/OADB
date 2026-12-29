import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { buildSearchIndex } from "./search";
import { handleApi, type ApiDatabase } from "./public-api";

const db = new DatabaseSync(":memory:");
db.exec(`
  CREATE TABLE parks (id TEXT, name TEXT, country_code TEXT COLLATE NOCASE, region TEXT, city TEXT, status TEXT, seasonal INTEGER, latitude NUMERIC, longitude NUMERIC, url TEXT);
  CREATE TABLE attractions (id TEXT, park_id TEXT, name TEXT, type TEXT, status TEXT, country_code TEXT, manufacturer TEXT, model TEXT, url TEXT, latitude NUMERIC, longitude NUMERIC);
  CREATE TABLE primary_images (kind TEXT, entity_id TEXT, image TEXT);
  INSERT INTO primary_images VALUES ('park', 'p1', '{"id":"i1","url":"https://oadb.fyi/uploads/i1.jpg","license":{"id":"cc-by-4-0"}}');
  INSERT INTO parks VALUES ('p1', 'Efteling', 'NL', NULL, 'Kaatsheuvel', 'operating', 1, 51.649, 5.043, '/parks/efteling');
  INSERT INTO parks VALUES ('p2', 'Toverland', 'NL', NULL, 'Sevenum', 'operating', 1, 51.3987, 5.9958, '/parks/toverland');
  INSERT INTO parks VALUES ('p3', 'Phantasialand', 'DE', NULL, 'Brühl', 'operating', 0, 50.7989, 6.8792, '/parks/phantasialand');
  INSERT INTO parks VALUES ('p4', 'No Location', 'DE', NULL, NULL, 'operating', 0, NULL, NULL, '/parks/none');
  INSERT INTO attractions VALUES ('a1', 'p1', 'Baron 1898', 'ride', 'operating', 'NL', 'Gerstlauer', NULL, '/parks/efteling/baron-1898', 51.649, 5.043);
  INSERT INTO attractions VALUES ('a2', 'p1', 'Fairytale Forest', 'exhibit', 'operating', 'NL', NULL, NULL, '/parks/efteling/fairytale-forest', 51.649, 5.043);
  INSERT INTO attractions VALUES ('a3', NULL, 'Rooftop', 'ride', 'operating', 'CA', NULL, NULL, '/rides/a3', 43.09, -79.07);
`);
const ctx = {
  db: db as unknown as ApiDatabase,
  searchIndex: async () => buildSearchIndex([
    { name: "Efteling", url: "/parks/efteling", type: "Park", context: "Kaatsheuvel, Netherlands" },
    {
      name: "Baron 1898",
      url: "/parks/efteling/baron-1898",
      type: "Attraction",
      context: "Efteling",
    },
  ]),
};
const get = async (path: string) => {
  const response = await handleApi(new Request("https://oadb.fyi" + path), ctx);
  return { status: response.status, body: await response.json() };
};

describe("public API", () => {
  it("lists and filters parks with pagination metadata", async () => {
    const { body } = await get("/api/v1/parks?country=nl&limit=1");
    expect(body.meta).toEqual({ total: 2, limit: 1, offset: 0 });
    expect(body.data[0]).toMatchObject({
      name: "Efteling",
      seasonal: true,
      url: "https://oadb.fyi/parks/efteling",
    });
    expect(body.data[0].record).toBe("https://oadb.fyi/api/v1/parks/p1.json");
    expect(body.data[0]).toMatchObject({
      address: { countryCode: "NL", locality: "Kaatsheuvel" },
      geo: { lat: 51.649, lng: 5.043 },
      image: { url: "https://oadb.fyi/uploads/i1.jpg", license: { id: "cc-by-4-0" } },
    });
    expect(body.data[0]).not.toHaveProperty("latitude");
    expect(
      body.data[1] ?? (await get("/api/v1/parks?country=nl&offset=1")).body.data[0],
    ).not.toHaveProperty("image");
  });

  it("links to static records and 404s unknown routes", async () => {
    expect((await get("/api/v1/parks/p2")).status).toBe(404);
    expect((await get("/api/v1/unknown")).status).toBe(404);
  });

  it("searches and filters by type", async () => {
    expect((await get("/api/v1/search?q=eftel")).body.meta.total).toBe(2);
    const { body } = await get("/api/v1/search?q=eftel&type=park");
    expect(body.data[0]).toMatchObject({
      id: "p1",
      record: "https://oadb.fyi/api/v1/parks/p1.json",
    });
    expect(body.data.map((d: { name: string }) => d.name)).toEqual(["Efteling"]);
    expect((await get("/api/v1/search")).status).toBe(400);
  });

  it("finds parks near a point sorted by distance", async () => {
    const { body } = await get("/api/v1/nearby?lat=51.5&lng=5.5&radiusKm=100");
    expect(body.data.map((d: { name: string }) => d.name)).toEqual(["Efteling", "Toverland"]);
    expect(body.data[0].distanceKm).toBeGreaterThan(0);
    const small = await get("/api/v1/nearby?lat=51.5&lng=5.5&radiusKm=5");
    expect(small.body.data).toEqual([]);
  });

  it("finds rides near a point", async () => {
    const { body } = await get("/api/v1/nearby?lat=51.65&lng=5.04&type=ride");
    expect(body.data.map((d: { name: string }) => d.name)).toEqual(["Baron 1898"]);
    expect((await get("/api/v1/nearby?lat=51.65&lng=5.04&type=attraction")).body.meta.total).toBe(
      2,
    );
  });

  it("finds a standalone ride at its own coordinates and links to the record", async () => {
    const { body } = await get("/api/v1/nearby?lat=43.09&lng=-79.07&type=ride");
    expect(body.data).toHaveLength(1);
    expect(body.data[0]).toMatchObject({
      name: "Rooftop", distanceKm: 0, url: "https://oadb.fyi/rides/a3",
      record: "https://oadb.fyi/api/v1/attractions/a3.json",
    });
    expect(body.data[0]).not.toHaveProperty("parkId");
  });

  it("validates input", async () => {
    expect((await get("/api/v1/nearby?lat=91&lng=0")).status).toBe(400);
    expect((await get("/api/v1/nearby?lat=1")).status).toBe(400);
    expect((await get("/api/v1/parks?limit=1000")).status).toBe(400);
    const post = await handleApi(new Request("https://oadb.fyi/api/v1/parks", { method: "POST" }), ctx);
    expect(post.status).toBe(405);
  });
});
