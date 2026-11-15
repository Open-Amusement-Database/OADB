import { collectionNames, collections, type CollectionName } from "./collections";
import type { RepositoryEntry } from "./repository";

export interface AdminRoute {
  collection: CollectionName;
  entry?: RepositoryEntry;
}

function entrySlug(entry: RepositoryEntry) {
  const field = collections[entry.collection].filenameField;
  const value = entry.data[field];
  return typeof value === "string" && value ? value : undefined;
}

function segment(value: string) {
  return encodeURIComponent(value);
}

export function adminPathForEntry(entry: RepositoryEntry, entries: RepositoryEntry[]) {
  const slug = entrySlug(entry);
  if (!slug) return `/admin/${entry.collection}`;

  if (entry.collection === "attractions" || entry.collection === "shows") {
    const park = entries.find(
      (candidate) => candidate.collection === "parks" && candidate.data.id === entry.data.parkId,
    );
    const parkSlug = park && entrySlug(park);
    const section = entry.collection === "shows" ? "shows" : "rides";
    if (parkSlug) return `/admin/parks/${segment(parkSlug)}/${section}/${segment(slug)}`;
  }

  return `/admin/${entry.collection}/${segment(slug)}`;
}

export function resolveAdminRoute(
  pathname: string,
  entries: RepositoryEntry[],
): AdminRoute | undefined {
  let parts: string[];
  try {
    parts = pathname
      .replace(/^\/+|\/+$/g, "")
      .split("/")
      .filter(Boolean)
      .map(decodeURIComponent);
  } catch {
    return undefined;
  }

  if (parts[0] !== "admin") return undefined;
  if (parts.length === 1) return { collection: "parks" };

  const collection = collectionNames.find((name) => name === parts[1]);
  if (!collection) return undefined;
  if (parts.length === 2) return { collection };

  if (collection === "parks" && parts.length === 5 && ["rides", "shows"].includes(parts[3])) {
    const childCollection = parts[3] === "shows" ? "shows" : "attractions";
    const park = entries.find(
      (entry) => entry.collection === "parks" && entrySlug(entry) === parts[2],
    );
    const entry = entries.find((candidate) => {
      if (candidate.collection !== childCollection || candidate.data.parkId !== park?.data.id)
        return false;
      const slug = entrySlug(candidate);
      return slug === parts[4];
    });
    return entry ? { collection: childCollection, entry } : undefined;
  }

  if (parts.length !== 3) return undefined;
  const entry = entries.find(
    (candidate) => candidate.collection === collection && entrySlug(candidate) === parts[2],
  );
  return entry ? { collection, entry } : undefined;
}
