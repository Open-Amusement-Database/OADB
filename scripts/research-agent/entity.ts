import { select } from "@inquirer/prompts";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

export const COLLECTIONS = [
  "newsItems",
  "organizations",
  "images",
  "destinations",
  "districts",
  "restaurants",
  "shops",
  "parks",
  "rideModels",
  "attractions",
  "taxonomy",
] as const;

type CollectionName = (typeof COLLECTIONS)[number];
export type JsonRecord = Record<string, unknown>;

export interface EntityDocument {
  collection: CollectionName;
  filePath: string;
  relativePath: string;
  data: JsonRecord;
}

export interface ProposedChange {
  operation: "add" | "replace" | "remove";
  path: string;
  valueJson: string | null;
  reason: string;
  sourceUrls: string[];
}

export interface ResearchSource {
  name: string;
  url: string;
  description: string | null;
  category: "official" | "government" | "primary" | "news" | "database" | "other";
}

const SLUG_LIKE_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function loadEntities() {
  const contentRoot = path.join(process.cwd(), "src", "content");
  const entities: EntityDocument[] = [];

  for (const collection of COLLECTIONS) {
    const collectionPath = path.join(contentRoot, collection);
    let files: string[];

    try {
      files = await readdir(collectionPath);
    } catch {
      continue;
    }

    for (const file of files.filter((name) => name.endsWith(".json"))) {
      const filePath = path.join(collectionPath, file);
      const data = JSON.parse(await readFile(filePath, "utf8")) as JsonRecord;

      entities.push({
        collection,
        filePath,
        relativePath: path.relative(process.cwd(), filePath),
        data,
      });
    }
  }

  return entities;
}

export async function getEntityIndex() {
  return (await loadEntities()).map(({ collection, relativePath, data }) => ({
    collection,
    path: relativePath.replace(/^src\/content\//, ""),
    id: data.id,
    slug: data.slug,
    name: data.name,
    ...(collection === "newsItems" && {
      subject: data.subject, date: data.date, title: data.title ?? data.description,
    }),
    wikidataId: data.wikidataId,
    trajectory: data.trajectory,
    kind: data.kind,
    parkId: data.parkId,
    districtId: data.districtId,
    destinationId: data.destinationId,
    parentOrganizationId: data.parentOrganizationId,
    waterparkNames: Array.isArray(data.waterparks)
      ? data.waterparks.map((waterpark) =>
          waterpark && typeof waterpark === "object" ? (waterpark as JsonRecord).name : undefined,
        )
      : undefined,
  }));
}

export async function getAttractionsForPark(parkId: string) {
  return (await loadEntities()).filter(
    ({ collection, data }) => collection === "attractions" && data.parkId === parkId,
  );
}

const normalizeEntityName = (value: unknown) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

export function entitiesShareIdentity(
  collection: string,
  existing: JsonRecord,
  incoming: JsonRecord,
) {
  if (existing.id === incoming.id) {
    if (collection !== "attractions") {
      return true;
    }

    return (
      typeof existing.parkId === "string" &&
      typeof incoming.parkId === "string" &&
      existing.parkId === incoming.parkId
    );
  }

  if (
    typeof existing.wikidataId === "string" &&
    typeof incoming.wikidataId === "string" &&
    existing.wikidataId === incoming.wikidataId
  ) {
    return true;
  }

  const existingName = normalizeEntityName(existing.name);
  const incomingName = normalizeEntityName(incoming.name);
  if (!existingName || existingName !== incomingName) {
    return false;
  }

  if (collection === "attractions") {
    return (
      typeof existing.parkId === "string" &&
      typeof incoming.parkId === "string" &&
      existing.parkId === incoming.parkId
    );
  }

  return true;
}

export function findEntityByIdentity(
  collection: string,
  incoming: JsonRecord,
  entities: EntityDocument[],
) {
  return entities.find(
    ({ collection: entityCollection, data }) =>
      entityCollection === collection && entitiesShareIdentity(collection, data, incoming),
  );
}

export function buildQualifiedAttractionId(
  baseId: string,
  parkId: string,
  entities: EntityDocument[],
) {
  if (!SLUG_LIKE_PATTERN.test(baseId)) {
    throw new Error(`Attraction id "${baseId}" must be kebab-case.`);
  }

  const park = entities.find(
    ({ collection, data }) => collection === "parks" && data.id === parkId,
  );
  const parkSlug = String(park?.data.slug ?? parkId);
  if (!SLUG_LIKE_PATTERN.test(parkSlug)) {
    throw new Error(`Park slug "${parkSlug}" must be kebab-case.`);
  }

  if (baseId === parkSlug || baseId.endsWith(`-${parkSlug}`)) {
    return baseId;
  }

  return `${baseId}-${parkSlug}`;
}

const normalize = (value: unknown) =>
  typeof value === "string"
    ? value
        .toLowerCase()
        .replace(/\.json$/, "")
        .trim()
    : "";

export async function resolveEntity(target: string) {
  const normalizedTarget = normalize(target).replace(/^src\/content\//, "");
  const entities = await loadEntities();
  const exactMatches = entities.filter(({ collection, relativePath, data }) => {
    const relativeEntityPath = relativePath
      .replace(/^src\/content\//, "")
      .replace(/\.json$/, "")
      .toLowerCase();
    const fileName = path.basename(relativePath, ".json").toLowerCase();

    return [
      relativeEntityPath,
      `${collection}/${fileName}`,
      `${collection}/${normalize(data.id)}`,
      `${collection}/${normalize(data.slug)}`,
      fileName,
      normalize(data.id),
      normalize(data.slug),
      normalize(data.name),
    ].includes(normalizedTarget);
  });

  if (exactMatches.length === 1) return exactMatches[0];

  const candidates =
    exactMatches.length > 1
      ? exactMatches
      : entities.filter(({ collection, relativePath, data }) =>
          [
            collection,
            relativePath,
            String(data.id ?? ""),
            String(data.slug ?? ""),
            String(data.name ?? ""),
          ]
            .join(" ")
            .toLowerCase()
            .includes(normalizedTarget),
        );

  if (!candidates.length) {
    throw new Error(`No entity matched "${target}".`);
  }

  return select({
    message: "Select an entity:",
    pageSize: 15,
    choices: candidates.slice(0, 100).map((entity) => {
      const fileName = path.basename(entity.relativePath);

      return {
        name: `${String(entity.data.name ?? entity.data.slug ?? entity.data.id)} (${entity.collection}${entity.collection === "attractions" && entity.data.parkId ? `, ${entity.data.parkId}` : ""}) — ${fileName}`,
        value: entity,
        description: entity.relativePath,
      };
    }),
  });
}

const decodePointerSegment = (segment: string) =>
  segment.replaceAll("~1", "/").replaceAll("~0", "~");

function getPatchLocation(
  document: unknown,
  pointer: string,
  operation: ProposedChange["operation"],
) {
  if (!pointer.startsWith("/") || pointer === "/") {
    throw new Error(`Invalid JSON Pointer "${pointer}".`);
  }

  const segments = pointer.slice(1).split("/").map(decodePointerSegment);
  const key = segments.pop() as string;
  let parent = document as JsonRecord | unknown[];

  for (const [index, segment] of segments.entries()) {
    const nextSegment = segments[index + 1] ?? key;
    let next: unknown;

    if (Array.isArray(parent)) {
      const arrayIndex = Number(segment);

      if (!Number.isInteger(arrayIndex) || arrayIndex < 0 || arrayIndex > parent.length) {
        throw new Error(`Invalid array index in patch path "${pointer}".`);
      }
      next = parent[arrayIndex];

      if (next === undefined && operation === "add" && arrayIndex === parent.length) {
        next = nextSegment === "-" || /^\d+$/.test(nextSegment) ? [] : {};
        parent.push(next);
      }
    } else {
      next = parent[segment];

      if (next === undefined && operation === "add") {
        next = nextSegment === "-" || /^\d+$/.test(nextSegment) ? [] : {};
        parent[segment] = next;
      }
    }

    if (!next || typeof next !== "object") {
      throw new Error(`Patch path "${pointer}" does not exist.`);
    }
    parent = next as JsonRecord | unknown[];
  }

  return { parent, key };
}

export function applyChanges(entity: JsonRecord, changes: ProposedChange[]) {
  const updated = structuredClone(entity);

  for (const change of changes) {
    if (change.path === "/id" || change.path.startsWith("/id/")) {
      throw new Error("The agent cannot change immutable entity IDs.");
    }
    if (change.path === "/sources" || change.path.startsWith("/sources/")) {
      throw new Error("The agent must return sources separately instead of patching them.");
    }

    const { parent, key } = getPatchLocation(updated, change.path, change.operation);
    const value = change.valueJson === null ? undefined : JSON.parse(change.valueJson);

    if (Array.isArray(parent)) {
      const index = key === "-" ? parent.length : Number(key);

      if (!Number.isInteger(index) || index < 0 || index > parent.length) {
        throw new Error(`Invalid array index in patch path "${change.path}".`);
      }
      if (change.operation === "remove") {
        if (index >= parent.length) throw new Error(`Patch path "${change.path}" does not exist.`);
        parent.splice(index, 1);
      } else if (change.operation === "add") {
        parent.splice(index, 0, value);
      } else {
        if (index >= parent.length) throw new Error(`Patch path "${change.path}" does not exist.`);
        parent[index] = value;
      }
    } else if (change.operation === "remove") {
      if (!(key in parent)) throw new Error(`Patch path "${change.path}" does not exist.`);
      delete parent[key];
    } else {
      if (change.operation === "replace" && !(key in parent)) {
        throw new Error(`Patch path "${change.path}" does not exist.`);
      }
      parent[key] = value;
    }
  }

  return updated;
}

export function mergeSources(entity: JsonRecord, sources: ResearchSource[]) {
  const existingSources = Array.isArray(entity.sources)
    ? (entity.sources as { name?: string; url?: string }[])
    : [];
  const existingKeys = new Set(
    existingSources.map(({ name, url }) => normalize(url) || normalize(name)).filter(Boolean),
  );
  const newSources = sources
    .filter(({ name, url }) => !existingKeys.has(normalize(url) || normalize(name)))
    .map(({ name, url, description }) => ({
      name,
      url,
      ...(description ? { description } : {}),
    }));

  entity.sources = [...existingSources, ...newSources];

  return entity;
}
