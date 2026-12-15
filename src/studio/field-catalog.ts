import type { CollectionName } from "./core/collections";
import type { RepositoryEntry } from "./core/repository";

export interface FieldSourceRecord {
  id: string;
  data: object;
}

export interface FieldPoint {
  lat: number;
  lng: number;
}

export interface FieldPark {
  id: string;
  path: string;
  name: string;
  draft?: boolean;
  locality?: string;
  countryCode?: string;
  geo?: FieldPoint;
}

export interface FieldAttraction {
  id: string;
  path: string;
  name: string;
  parkId: string;
  status?: string;
  manufacturerIds?: string[];
  minHeightCm?: number;
  draft?: boolean;
  location?: FieldPoint;
  entranceLocation?: FieldPoint;
  exitLocation?: FieldPoint;
}

export interface FieldPlace {
  id: string;
  path: string;
  name: string;
  parkId: string;
}

export interface FieldLicense {
  id: string;
  path: string;
  name: string;
  shortName?: string;
  canonicalUrl?: string;
  kind?: string;
  version?: string;
  spdxId?: string;
  requiresAttribution?: boolean;
  requiresShareAlike?: boolean;
  draft?: boolean;
}

export interface FieldCatalog {
  parks: FieldPark[];
  attractions: FieldAttraction[];
  restaurants: FieldPlace[];
  shops: FieldPlace[];
  licenses: FieldLicense[];
}

function record(data: object) {
  return data as Record<string, unknown>;
}

function text(value: unknown) {
  return typeof value === "string" && value ? value : undefined;
}

function point(value: unknown): FieldPoint | undefined {
  if (!value || typeof value !== "object") return undefined;
  const { lat, lng } = value as { lat?: unknown; lng?: unknown };
  if (typeof lat !== "number" || typeof lng !== "number") return undefined;
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180)
    return undefined;
  return { lat, lng };
}

function contentPath(collection: CollectionName, id: string) {
  return `src/content/${collection}/${id}.json`;
}

export function buildFieldSubjects(source: {
  parks: FieldSourceRecord[];
  attractions: FieldSourceRecord[];
}) {
  const parks = source.parks.flatMap((entry): FieldPark[] => {
    const data = record(entry.data);
    const id = text(data.id);
    const name = text(data.name);
    if (!id || !name) return [];
    const address = data.address as { locality?: unknown; countryCode?: unknown } | undefined;
    const geo = point(data.geo);
    return [
      {
        id,
        path: contentPath("parks", entry.id),
        name,
        ...(data.draft === true ? { draft: true } : {}),
        ...(text(address?.locality) ? { locality: text(address?.locality) } : {}),
        ...(text(address?.countryCode) ? { countryCode: text(address?.countryCode) } : {}),
        ...(geo ? { geo } : {}),
      },
    ];
  });
  const attractions = source.attractions.flatMap((entry): FieldAttraction[] => {
    const data = record(entry.data);
    const id = text(data.id);
    const name = text(data.name);
    const parkId = text(data.parkId);
    if (!id || !name || !parkId) return [];
    const minHeightCm = (data.heightRestrictionCm as { min?: number } | undefined)?.min;
    const location = point(data.location);
    const entranceLocation = point(data.entranceLocation);
    const exitLocation = point(data.exitLocation);
    return [
      {
        id,
        path: contentPath("attractions", entry.id),
        name,
        parkId,
        ...(typeof minHeightCm === "number" ? { minHeightCm } : {}),
        ...(Array.isArray(data.manufacturerIds) ? { manufacturerIds: data.manufacturerIds } : {}),
        ...(text(data.status) ? { status: text(data.status) } : {}),
        ...(data.draft === true ? { draft: true } : {}),
        ...(location ? { location } : {}),
        ...(entranceLocation ? { entranceLocation } : {}),
        ...(exitLocation ? { exitLocation } : {}),
      },
    ];
  });
  return { parks, attractions };
}

export function buildFieldCatalog(source: {
  parks: FieldSourceRecord[];
  attractions: FieldSourceRecord[];
  restaurants: FieldSourceRecord[];
  shops: FieldSourceRecord[];
  licenses: FieldSourceRecord[];
}): FieldCatalog {
  const { parks, attractions } = buildFieldSubjects(source);
  const places = (collection: "restaurants" | "shops", entries: FieldSourceRecord[]) =>
    entries.flatMap((entry): FieldPlace[] => {
      const data = record(entry.data);
      const id = text(data.id);
      const name = text(data.name);
      const parkId = text(data.parkId);
      if (!id || !name || !parkId) return [];
      return [{ id, path: contentPath(collection, entry.id), name, parkId }];
    });
  const licenses = source.licenses.flatMap((entry): FieldLicense[] => {
    const data = record(entry.data);
    const id = text(data.id);
    const name = text(data.name);
    if (!id || !name) return [];
    return [
      {
        id,
        path: contentPath("licenses", entry.id),
        name,
        ...(text(data.shortName) ? { shortName: text(data.shortName) } : {}),
        ...(text(data.canonicalUrl) ? { canonicalUrl: text(data.canonicalUrl) } : {}),
        ...(text(data.kind) ? { kind: text(data.kind) } : {}),
        ...(text(data.version) ? { version: text(data.version) } : {}),
        ...(text(data.spdxId) ? { spdxId: text(data.spdxId) } : {}),
        ...(typeof data.requiresAttribution === "boolean"
          ? { requiresAttribution: data.requiresAttribution }
          : {}),
        ...(typeof data.requiresShareAlike === "boolean"
          ? { requiresShareAlike: data.requiresShareAlike }
          : {}),
        ...(data.draft === true ? { draft: true } : {}),
      },
    ];
  });
  return {
    parks,
    attractions,
    restaurants: places("restaurants", source.restaurants),
    shops: places("shops", source.shops),
    licenses,
  };
}

export function fieldEntries(catalog: FieldCatalog): RepositoryEntry[] {
  return [
    ...catalog.parks.map(
      (park): RepositoryEntry => ({
        collection: "parks",
        path: park.path,
        data: {
          id: park.id,
          name: park.name,
          ...(park.draft ? { draft: true } : {}),
          ...(park.geo ? { geo: park.geo } : {}),
          ...(park.locality || park.countryCode
            ? {
                address: {
                  ...(park.locality ? { locality: park.locality } : {}),
                  ...(park.countryCode ? { countryCode: park.countryCode } : {}),
                },
              }
            : {}),
        },
      }),
    ),
    ...catalog.attractions.map(
      (attraction): RepositoryEntry => ({
        collection: "attractions",
        path: attraction.path,
        data: {
          id: attraction.id,
          name: attraction.name,
          parkId: attraction.parkId,
          ...(attraction.status ? { status: attraction.status } : {}),
          ...(attraction.draft ? { draft: true } : {}),
          ...(attraction.location ? { location: attraction.location } : {}),
          ...(attraction.entranceLocation ? { entranceLocation: attraction.entranceLocation } : {}),
          ...(attraction.exitLocation ? { exitLocation: attraction.exitLocation } : {}),
        },
      }),
    ),
    ...catalog.restaurants.map(
      (place): RepositoryEntry => ({
        collection: "restaurants",
        path: place.path,
        data: { id: place.id, name: place.name, parkId: place.parkId },
      }),
    ),
    ...catalog.shops.map(
      (place): RepositoryEntry => ({
        collection: "shops",
        path: place.path,
        data: { id: place.id, name: place.name, parkId: place.parkId },
      }),
    ),
    ...catalog.licenses.map(
      (license): RepositoryEntry => ({
        collection: "licenses",
        path: license.path,
        data: {
          id: license.id,
          name: license.name,
          ...(license.shortName ? { shortName: license.shortName } : {}),
          ...(license.canonicalUrl ? { canonicalUrl: license.canonicalUrl } : {}),
          ...(license.kind ? { kind: license.kind } : {}),
          ...(license.version ? { version: license.version } : {}),
          ...(license.spdxId ? { spdxId: license.spdxId } : {}),
          ...(license.requiresAttribution !== undefined
            ? { requiresAttribution: license.requiresAttribution }
            : {}),
          ...(license.requiresShareAlike !== undefined
            ? { requiresShareAlike: license.requiresShareAlike }
            : {}),
          ...(license.draft ? { draft: true } : {}),
        },
      }),
    ),
  ];
}
