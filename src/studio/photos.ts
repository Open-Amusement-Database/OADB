import type { StudioState } from "./app";
import { contributorsSchema, type Contributor } from "../content/schemas";
import type { ChangeSet, FileChange } from "./core/backend";
import { collections } from "./core/collections";
import { serializeRecord, validateRepository, type RepositoryEntry } from "./core/repository";

export interface PhotoLocation {
  lat: number;
  lng: number;
}

export interface PhotoContribution {
  id: string;
  file: Blob;
  parkId: string;
  targetKey: string;
  description: string;
}

export function photoTargetKey(entry: RepositoryEntry) {
  return `${entry.collection}:${entry.data.id}`;
}

export function photoTargets(entries: RepositoryEntry[], parkId: string) {
  return entries.filter(
    (entry) =>
      (entry.collection === "parks" && entry.data.id === parkId) ||
      (["attractions", "restaurants", "shops"].includes(entry.collection) &&
        entry.data.parkId === parkId),
  );
}

export function nearbyParks(entries: RepositoryEntry[], location: PhotoLocation) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  return entries
    .filter((entry) => entry.collection === "parks")
    .flatMap((entry) => {
      const geo = entry.data.geo as PhotoLocation | undefined;
      if (!geo || !Number.isFinite(geo.lat) || !Number.isFinite(geo.lng)) return [];
      const a =
        Math.sin(radians(geo.lat - location.lat) / 2) ** 2 +
        Math.cos(radians(location.lat)) *
          Math.cos(radians(geo.lat)) *
          Math.sin(radians(geo.lng - location.lng) / 2) ** 2;
      const distanceKm = 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, a)));
      return distanceKm <= 25 ? [{ entry, distanceKm }] : [];
    })
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 5);
}

// All images and their subject records are saved in one existing backend transaction.
export async function photoChangeSet(
  state: StudioState,
  photos: PhotoContribution[],
  credit: string | Contributor,
  licenseId: string,
): Promise<ChangeSet> {
  if (!photos.length || photos.length > 20) throw new Error("Choose between 1 and 20 photos.");
  const encoder = new TextEncoder();
  const changes: FileChange[] = [];
  const updated = new Map<string, RepositoryEntry>();
  const createdEntries: RepositoryEntry[] = [];
  if (typeof credit !== "string") {
    const profile = contributorsSchema.parse(credit);
    const exists = state.entries.some(
      (entry) => entry.collection === "contributors" && entry.data.id === profile.id,
    );
    if (!exists) {
      const path = `${collections.contributors.folder}/${profile.id}.json`;
      createdEntries.push({ collection: "contributors", path, data: profile });
      changes.push({
        action: "write",
        path,
        data: encoder.encode(serializeRecord(profile)),
        expectedRevision: null,
      });
    }
  }
  const ids = new Set<string>();
  for (const photo of photos) {
    if (ids.has(photo.id)) throw new Error("The batch contains a duplicate photo.");
    ids.add(photo.id);
    const subject = photoTargets(state.entries, photo.parkId).find(
      (entry) => photoTargetKey(entry) === photo.targetKey,
    );
    if (!subject) throw new Error("Choose a park and subject for every photo.");
    if (photo.file.type !== "image/jpeg" || !photo.file.size || photo.file.size > 3 * 1024 * 1024)
      throw new Error("Prepared photos must be JPEG files no larger than 3 MB.");
    const image = collections.images.schema.parse({
      id: photo.id,
      path: `/uploads/${photo.id}.jpg`,
      ...(typeof credit === "string"
        ? { attribution: credit.trim() }
        : { contributorId: credit.id }),
      licenseId,
      ...(photo.description.trim() && { description: photo.description.trim() }),
      sources: [],
      history: [],
    }) as Record<string, unknown>;
    const imagePath = `src/content/images/${photo.id}.json`;
    createdEntries.push({ collection: "images", path: imagePath, data: image });
    changes.push(
      {
        action: "write",
        path: `public${image.path}`,
        data: new Uint8Array(await photo.file.arrayBuffer()),
        expectedRevision: null,
      },
      {
        action: "write",
        path: imagePath,
        data: encoder.encode(serializeRecord(image)),
        expectedRevision: null,
      },
    );
    const current = updated.get(subject.path) ?? { ...subject, data: { ...subject.data } };
    current.data.imageIds = [...((current.data.imageIds as string[] | undefined) ?? []), photo.id];
    updated.set(subject.path, current);
  }
  for (const entry of updated.values()) {
    const existing = state.files.find((file) => file.path === entry.path);
    if (!existing) throw new Error(`Missing file revision for ${entry.path}. Reconnect Studio.`);
    changes.push({
      action: "write",
      path: entry.path,
      data: encoder.encode(serializeRecord(entry.data)),
      expectedRevision: existing.revision,
    });
  }
  const changedPaths = new Set(changes.map((change) => change.path));
  const entries = state.entries
    .map((entry) => updated.get(entry.path) ?? entry)
    .concat(createdEntries);
  const issues = validateRepository(
    entries,
    new Set([...state.files.map((file) => file.path), ...changedPaths]),
  ).filter((issue) => changedPaths.has(issue.path));
  if (issues.length)
    throw new Error(
      issues.map((issue) => `${issue.field ?? "Photo"}: ${issue.message}`).join("\n"),
    );
  return {
    message: `Add ${photos.length} contributed photo${photos.length === 1 ? "" : "s"}`,
    baseRevision: state.revision,
    changes,
  };
}
