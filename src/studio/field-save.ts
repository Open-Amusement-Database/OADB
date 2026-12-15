import type { StudioState } from "./app";
import { FieldGitHubBackend } from "./backends/github";
import { collections, type CollectionName, type RelationshipDefinition } from "./core/collections";
import { historyReferences, valuesAtPath } from "./core/history-references";
import { eventRunReferences, type RepositoryEntry } from "./core/repository";
import { photoTargetKey, photoTargets, type PhotoContribution } from "./photos";

function fieldBackend(state: StudioState) {
  if (!(state.backend instanceof FieldGitHubBackend))
    throw new Error("Saving from the field page requires GitHub.");
  return state.backend;
}

export async function hydrateFieldEntry(state: StudioState, entry: RepositoryEntry): Promise<void> {
  const backend = fieldBackend(state);
  const remote = await backend.readPath(entry.path);
  const name = typeof entry.data.name === "string" ? entry.data.name : entry.path;
  if (!remote)
    throw new Error(
      `${name} is not in the GitHub repository. The field page can only update records from this deployment.`,
    );
  let data: unknown;
  try {
    data = JSON.parse(new TextDecoder().decode(remote.data));
  } catch {
    throw new Error(`Could not read ${entry.path}.`);
  }
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new Error(`Could not read ${entry.path}.`);
  entry.data = data as Record<string, unknown>;
  state.files = state.files
    .filter((file) => file.path !== entry.path)
    .concat({ path: entry.path, revision: remote.revision, size: remote.data.byteLength });
}

// photoChangeSet checks that referenced IDs exist. The field catalog does not carry
// every related collection, so stand-ins keep that check from rejecting a live record.
export function anchorReferencedRecords(entries: RepositoryEntry[], subject: RepositoryEntry) {
  const known = new Set(entries.map((entry) => `${entry.collection}:${String(entry.data.id)}`));
  const add = (collection: CollectionName, id: string, data: Record<string, unknown>) => {
    const key = `${collection}:${id}`;
    if (known.has(key)) return;
    known.add(key);
    entries.push({
      collection,
      path: `src/content/${collection}/field-stub-${id}.json`,
      data: { id, ...data },
    });
  };
  const editions = eventRunReferences(subject);
  const stub = (relation: RelationshipDefinition, id: string) => {
    const data: Record<string, unknown> = {};
    if (relation.taxonomyKind) data.kind = relation.taxonomyKind;
    if (relation.path === "featuredAttractionIds.*") data.parkId = subject.data.id;
    if (relation.collection === "events" && typeof subject.data.parkId === "string") {
      data.parkIds = [subject.data.parkId];
      data.runs = editions.filter((ref) => ref.eventId === id).map((ref) => ({ id: ref.eventRunId }));
    }
    if (relation.collection === "parkRegions" && typeof subject.data.parkId === "string")
      data.parkId = subject.data.parkId;
    return data;
  };
  const relations = collections[subject.collection].relationships;
  for (const relation of relations) {
    for (const value of valuesAtPath(subject.data, relation.path.split(".")))
      if (typeof value === "string" && value) add(relation.collection, value, stub(relation, value));
  }
  for (const reference of historyReferences(subject.data, relations))
    add(reference.relation.collection, reference.value, stub(reference.relation, reference.value));
}

async function refresh(state: StudioState) {
  const backend = fieldBackend(state);
  state.revision = await backend.refreshHead();
  return backend;
}

export async function prepareFieldLocation(state: StudioState, entry: RepositoryEntry) {
  await refresh(state);
  await hydrateFieldEntry(state, entry);
}

export async function prepareFieldPhotos(state: StudioState, photos: PhotoContribution[]) {
  await refresh(state);
  const subjects = new Map<string, RepositoryEntry>();
  for (const photo of photos) {
    const subject = photoTargets(state.entries, photo.parkId).find(
      (entry) => photoTargetKey(entry) === photo.targetKey,
    );
    if (!subject) throw new Error("Choose a park and subject for every photo.");
    subjects.set(subject.path, subject);
  }
  for (const subject of subjects.values()) {
    await hydrateFieldEntry(state, subject);
    // The compact catalog omits the relocation history needed to verify former installations.
    const featuredIds = subject.data.featuredAttractionIds;
    if (subject.collection === "parks" && Array.isArray(featuredIds)) {
      const formerRides = state.entries.filter((entry) =>
        entry.collection === "attractions" && featuredIds.includes(entry.data.id) &&
        entry.data.parkId !== subject.data.id && entry.data.history === undefined,
      );
      for (const ride of formerRides) await hydrateFieldEntry(state, ride);
    }
    anchorReferencedRecords(state.entries, subject);
  }
}
