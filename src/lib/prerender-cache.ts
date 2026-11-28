import { createHash } from "node:crypto";
import { getCollection } from "astro:content";
import { collectionNames, collections, entryTitle } from "../studio/core/collections";

export function pageCacheKey(...inputs: unknown[]) {
  return createHash("sha256").update(JSON.stringify(inputs)).digest("hex");
}

// History can refer to an entity in any collection, including in nested old/new
// values. Index the possible lookups once, then include only matches for this ride.
export async function attractionCacheKeys() {
  const entries = await Promise.all(collectionNames.map((name) => getCollection(name)));
  const dependencies = new Map<string, string[]>();
  function add(id: string, digest: string) {
    const matches = dependencies.get(id) ?? [];
    matches.push(digest);
    dependencies.set(id, matches);
  }

  const images = await getCollection("images");
  const licenses = new Map((await getCollection("licenses")).map(({ data }) => [data.id, data]));
  const credits = new Map((await getCollection("contributors")).map(({ data }) => [data.id, data]));
  for (const { id, data } of images) {
    add(data.id, pageCacheKey(data, licenses.get(data.licenseId), credits.get(data.contributorId ?? "")));
    add(id, pageCacheKey(data.path)); // Timeline source images use the filename as their entry key.
  }

  const models = new Map((await getCollection("rideModels")).map(({ data }) => [data.id, data]));
  const manufacturers = new Map((await getCollection("organizations")).map(({ data }) => [data.id, data]));
  for (const model of models.values()) {
    const ancestors = new Set<typeof model>();
    let current: typeof model | undefined = model;
    while (current && !ancestors.has(current)) {
      ancestors.add(current);
      current = models.get(current.parentRideModelId ?? "");
    }
    add(model.id, pageCacheKey([...ancestors], manufacturers.get(model.manufacturerId)));
  }

  for (const [index, collection] of collectionNames.entries()) {
    for (const { data } of entries[index]) {
      const detail = ["parks", "organizations", "parkRegions", "taxonomy"].includes(collection);
      add(data.id, pageCacheKey(collection, detail ? data : entryTitle(collections[collection], data)));
    }
  }

  return (ride: object) => {
    const matches = new Set<string>();
    const hash = createHash("sha256");
    hash.update(JSON.stringify(ride, (_key, value) => {
      if (typeof value === "string" && dependencies.has(value)) matches.add(value);
      return value;
    }));
    for (const id of matches) hash.update(JSON.stringify([id, dependencies.get(id)]));
    return hash.digest("hex");
  };
}
