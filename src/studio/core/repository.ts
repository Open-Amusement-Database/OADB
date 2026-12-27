import { collections, type CollectionName } from "./collections";
import { historyReferences, valuesAtPath } from "./history-references";
import type { Attraction } from "../../content/schemas";
import { attractionInstallations, attractionWasAtPark } from "../../lib/attraction-installations";

export type JsonRecord = Record<string, unknown>;
export interface RepositoryEntry {
  collection: CollectionName;
  path: string;
  data: JsonRecord;
}
export interface RepositoryIssue {
  path: string;
  field?: string;
  message: string;
}

export function serializeRecord(value: JsonRecord) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

export function parseEntryPath(path: string): CollectionName | undefined {
  return Object.values(collections).find(
    (definition) => path.startsWith(`${definition.folder}/`) && path.endsWith(".json"),
  )?.name;
}

// Runs are nested in their event. Resolve the two IDs from the same appearance.
export function eventRunReferences(entry: RepositoryEntry) {
  return collections[entry.collection].relationships.flatMap((relation) => {
    if (relation.collection !== "events" || !relation.path.endsWith(".eventId")) return [];
    const parent = relation.path.split(".").slice(0, -1);
    return valuesAtPath(entry.data, parent).flatMap((item) => {
      const run = item as JsonRecord | null;
      if (typeof run?.eventRunId !== "string" || typeof run.eventId !== "string") return [];
      return [{ eventId: run.eventId, eventRunId: run.eventRunId, field: [...parent, "eventRunId"].join(".") }];
    });
  });
}

export function validateRepository(
  entries: RepositoryEntry[],
  repositoryPaths: Set<string> = new Set(),
): RepositoryIssue[] {
  const issues: RepositoryIssue[] = [];
  const ids = new Map<CollectionName, Map<string, RepositoryEntry>>();
  const slugKeys = new Map<string, RepositoryEntry>();
  for (const name of Object.keys(collections) as CollectionName[]) ids.set(name, new Map());

  for (const entry of entries) {
    const result = collections[entry.collection].schema.safeParse(entry.data);
    if (!result.success)
      for (const issue of result.error.issues)
        issues.push({ path: entry.path, field: issue.path.join("."), message: issue.message });
    const id = entry.data.id;
    if (typeof id === "string") {
      const previous = ids.get(entry.collection)!.get(id);
      if (previous)
        issues.push({
          path: entry.path,
          field: "id",
          message: `Duplicate ID '${id}' (also in ${previous.path})`,
        });
      else ids.get(entry.collection)!.set(id, entry);
    }

    if (entry.collection === "images") continue;
    // Use the same former names and park-specific slugs as the public routes.
    // Incomplete Studio edits may lack a valid history, so only project parsed rides.
    const subjects =
      entry.collection === "attractions" && result.success
        ? attractionInstallations(result.data as Attraction)
        : [entry.data];
    for (const { slug, parkId } of subjects) {
      if (typeof slug !== "string") continue;
      const scoped = entry.collection === "attractions" || entry.collection === "shows";
      const key = scoped
        ? `${entry.collection}:${String(parkId)}:${slug}`
        : `${entry.collection}:${slug}`;
      const previous = slugKeys.get(key);
      if (previous) {
        const location = entry.collection === "attractions" ? ` at park '${parkId}'` : "";
        issues.push({
          path: entry.path,
          field: parkId !== entry.data.parkId ? "history" : "slug",
          message: `Duplicate slug '${slug}'${location} (also in ${previous.path})`,
        });
      } else slugKeys.set(key, entry);
    }
  }

  for (const entry of entries) {
    // A previous installation can participate in its own park's events.
    const rideAppearances = entry.collection === "attractions" && Array.isArray(entry.data.eventAppearances)
      ? entry.data.eventAppearances : [];
    for (const [index, run] of rideAppearances.entries()) {
      if (!run?.eventId) continue;
      const parkId = run.parkId ?? entry.data.parkId;
      const event = ids.get("events")!.get(run.eventId);
      if (run.parkId && !attractionWasAtPark(entry.data, parkId)) {
        issues.push({
          path: entry.path, field: `eventAppearances.${index}.parkId`,
          message: "The ride must have an installation at the appearance's park",
        });
      }
      if (event && (!Array.isArray(event.data.parkIds) || !event.data.parkIds.includes(parkId)))
        issues.push({
          path: entry.path, field: "eventAppearances.*.eventId",
          message: "The event must include this entity's park",
        });
    }
    for (const relation of collections[entry.collection].relationships) {
      for (const value of valuesAtPath(entry.data, relation.path.split("."))) {
        if (typeof value !== "string" || !value) continue;
        const target = ids.get(relation.collection)!.get(value);
        if (!target)
          issues.push({
            path: entry.path,
            field: relation.path,
            message: `Unknown ${relation.collection} ID '${value}'`,
          });
        else if (entry.collection === "newsItems" && relation.collection === "destinations" && target.data.kind !== "resort")
          issues.push({
            path: entry.path,
            field: relation.path,
            message: "Only resort destinations have a public page for news",
          });
        else if (
          relation.collection === "events" &&
          !(entry.collection === "attractions" && relation.path === "eventAppearances.*.eventId") &&
          typeof entry.data.parkId === "string" &&
          (!Array.isArray(target.data.parkIds) || !target.data.parkIds.includes(entry.data.parkId))
        )
          issues.push({
            path: entry.path,
            field: relation.path,
            message: "The event must include this entity's park",
          });
        else if (relation.path === "featuredAttractionIds.*" && !attractionWasAtPark(target.data, entry.data.id))
          issues.push({
            path: entry.path,
            field: relation.path,
            message: `Featured attraction '${value}' must have an installation at this park`,
          });
        else if (relation.taxonomyKind && target.data.kind !== relation.taxonomyKind)
          issues.push({
            path: entry.path,
            field: relation.path,
            message: `'${value}' is not taxonomy kind '${relation.taxonomyKind}'`,
          });
        else if (
          entry.collection === "shows" &&
          ["venueId", "runs.*.venueId", "runs.*.enclosingParkRegionId"].includes(relation.path) &&
          target.data.parkId !== entry.data.parkId
        )
          issues.push({
            path: entry.path,
            field: relation.path,
            message: "A show's location must belong to the same park",
          });
      }
    }
    for (const { eventId, eventRunId, field } of eventRunReferences(entry)) {
      const event = ids.get("events")!.get(eventId);
      if (!event) continue; // Missing events are reported by the relationship check.
      const editions = event.data.runs;
      if (!Array.isArray(editions) || !editions.some((r) => r?.id === eventRunId))
        issues.push({
          path: entry.path, field,
          message: `Unknown edition '${eventRunId}' for event '${eventId}'`,
        });
    }
    for (const reference of historyReferences(
      entry.data,
      collections[entry.collection].relationships,
    )) {
      const target = ids.get(reference.relation.collection)?.get(reference.value);
      if (
        !target ||
        (reference.relation.taxonomyKind && target.data.kind !== reference.relation.taxonomyKind)
      )
        issues.push({
          path: entry.path,
          field: reference.field,
          message: `Unknown or incompatible historical ${reference.relation.collection} ID '${reference.value}'`,
        });
    }
    const imageIds = Array.isArray(entry.data.imageIds) ? entry.data.imageIds : [];
    if (
      typeof entry.data.primaryImageId === "string" &&
      !imageIds.includes(entry.data.primaryImageId)
    )
      issues.push({
        path: entry.path,
        field: "primaryImageId",
        message: "Primary image must also be present in imageIds",
      });
    if (entry.collection === "images" && typeof entry.data.path === "string") {
      const binaryPath = entry.data.path.startsWith("/")
        ? `public${entry.data.path}`
        : entry.data.path;
      if (repositoryPaths.size && !repositoryPaths.has(binaryPath))
        issues.push({
          path: entry.path,
          field: "path",
          message: `Missing image file '${binaryPath}'`,
        });
    }
  }
  const attractions = ids.get("attractions")!;
  for (const entry of attractions.values()) {
    let id = entry.data.convertedFromAttractionId;
    if (typeof id !== "string" || id === entry.data.id) continue;
    const field = "convertedFromAttractionId";
    if (!entry.data.draft && attractions.get(id)?.data.draft)
      issues.push({ path: entry.path, field, message: "Publish the original attraction first" });
    const seen = new Set([entry.data.id]);
    while (typeof id === "string") {
      if (seen.has(id)) {
        issues.push({ path: entry.path, field, message: "Attraction conversions must not form a cycle" });
        break;
      }
      seen.add(id);
      id = attractions.get(id)?.data.convertedFromAttractionId;
    }
  }
  issues.push(...validateParkRegionHierarchy(entries));
  return issues;
}

export function inboundReferences(
  entries: RepositoryEntry[],
  targetCollection: CollectionName,
  targetId: string,
) {
  return entries.flatMap((entry) => [
    ...collections[entry.collection].relationships
      .filter(
        (relation) =>
          relation.collection === targetCollection &&
          valuesAtPath(entry.data, relation.path.split(".")).includes(targetId),
      )
      .map((relation) => ({ entry, field: relation.path })),
    ...historyReferences(entry.data, collections[entry.collection].relationships)
      .filter(
        ({ relation, value }) => relation.collection === targetCollection && value === targetId,
      )
      .map(({ field }) => ({ entry, field })),
  ]);
}

export function validateAttractionRideModels(entries: RepositoryEntry[]): RepositoryIssue[] {
  const parentModelIds = new Set(
    entries
      .filter((entry) => entry.collection === "rideModels")
      .map((entry) => entry.data.parentRideModelId)
      .filter((id): id is string => typeof id === "string"),
  );
  const issues: RepositoryIssue[] = [];
  for (const entry of entries.filter((entry) => entry.collection === "attractions")) {
    const assignment = entry.data.rideModel;
    if (!assignment || typeof assignment !== "object" || Array.isArray(assignment)) continue;
    const rideModelId = (assignment as JsonRecord).rideModelId;
    if (typeof rideModelId !== "string") continue;
    const custom = (assignment as JsonRecord).customConfiguration === true;
    const hasChildModels = parentModelIds.has(rideModelId);
    if (custom && !hasChildModels)
      issues.push({
        path: entry.path,
        field: "rideModel.customConfiguration",
        message: "A custom configuration must reference a ride model with standardized children",
      });
  }
  return issues;
}

function validateParkRegionHierarchy(entries: RepositoryEntry[]): RepositoryIssue[] {
  const regions = new Map(
    entries
      .filter((entry) => entry.collection === "parkRegions" && typeof entry.data.id === "string")
      .map((entry) => [entry.data.id as string, entry]),
  );
  const issues: RepositoryIssue[] = [];
  for (const entry of entries) {
    const enclosingId = entry.data.enclosingParkRegionId;
    if (typeof enclosingId !== "string") continue;
    const enclosing = regions.get(enclosingId);
    if (enclosing && (!entry.data.parkId || enclosing.data.parkId !== entry.data.parkId))
      issues.push({
        path: entry.path,
        field: "enclosingParkRegionId",
        message: "Enclosing area must belong to the same park",
      });
    if (entry.collection !== "parkRegions") continue;
    const seen = new Set([entry.data.id]);
    let current: RepositoryEntry | undefined = enclosing;
    while (current) {
      if (seen.has(current.data.id)) {
        // Direct self-references are already reported by the schema.
        if (enclosingId !== entry.data.id)
          issues.push({
            path: entry.path,
            field: "enclosingParkRegionId",
            message: "Park-region enclosing areas must not contain a cycle",
          });
        break;
      }
      seen.add(current.data.id);
      current = regions.get(String(current.data.enclosingParkRegionId));
    }
  }
  return issues;
}
