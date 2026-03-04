import { getCollection, type CollectionEntry } from "astro:content";

export type OrganizationEntry = CollectionEntry<"organizations">;
export type ResortEntry = CollectionEntry<"resorts">;
export type ParkEntry = CollectionEntry<"parks">;
export type AttractionEntry = CollectionEntry<"attractions">;
export type RelationshipEntry = CollectionEntry<"relationships">;
export type TaxonomyEntry = CollectionEntry<"taxonomy">;

export async function getAllData() {
  const [organizations, resorts, parks, attractions, relationships, taxonomy] =
    await Promise.all([
      getCollection("organizations"),
      getCollection("resorts"),
      getCollection("parks"),
      getCollection("attractions"),
      getCollection("relationships"),
      getCollection("taxonomy"),
    ]);

  return { organizations, resorts, parks, attractions, relationships, taxonomy };
}

export function byId<T extends { data: { id: string } }>(entries: T[]) {
  return new Map(entries.map((entry) => [entry.data.id, entry]));
}

export function bySlug<T extends { data: { slug: string } }>(entries: T[]) {
  return new Map(entries.map((entry) => [entry.data.slug, entry]));
}

export async function getParkById(id: string) {
  const parks = await getCollection("parks");
  return parks.find((park) => park.data.id === id);
}

export async function getParkBySlug(slug: string) {
  const parks = await getCollection("parks");
  return parks.find((park) => park.data.slug === slug);
}

export async function listAttractionsForPark(parkId: string) {
  const attractions = await getCollection("attractions");
  return attractions.filter((attraction) => attraction.data.parkId === parkId);
}

export async function getTaxonomyLabelMap() {
  const taxonomy = await getCollection("taxonomy");
  const map = new Map<string, string>();
  for (const entry of taxonomy) {
    map.set(
      entry.data.id,
      entry.data.name.en ?? Object.values(entry.data.name)[0] ?? entry.data.id,
    );
  }
  return map;
}
