import { DeclarativeForm } from "declarative-forms";
import type { FileChange } from "./core/backend";
import type { StudioState } from "./app";
import { collections, type CollectionName } from "./core/collections";
import {
  inboundReferences,
  serializeRecord,
  validateRepository,
  type RepositoryEntry,
} from "./core/repository";
import { normalizeRecord, schemaFields } from "./forms/schema-fields";

const encoder = new TextEncoder();

function initialRecord(collection: CollectionName) {
  return { id: crypto.randomUUID(), draft: true, ...(collection !== "images" && { slug: "" }) };
}

function pendingEntry(
  state: StudioState,
  collection: CollectionName,
  previous: RepositoryEntry | undefined,
  data: Record<string, unknown>,
) {
  const definition = collections[collection];
  const filename = String(data[definition.filenameField]);
  const path = `${definition.folder}/${filename}.json`;
  const entries = state.entries
    .filter((entry) => entry !== previous)
    .concat({ collection, path, data });
  return { path, entries };
}

export function openEditor(
  state: StudioState,
  collection: CollectionName,
  previous: RepositoryEntry | undefined,
  onSaved: () => Promise<void>,
) {
  const definition = collections[collection];
  const original = previous?.data ?? initialRecord(collection);
  let current: Record<string, unknown> = original;
  const fields = schemaFields(definition, state, original);
  fields.push({
    name: "validation",
    kind: "message",
    message: ({ data }) => {
      current = normalizeRecord(definition.schema as never, data);
      const candidate = pendingEntry(state, collection, previous, current);
      const issues = validateRepository(
        candidate.entries,
        new Set(state.files.map((file) => file.path)),
      ).filter((issue) => issue.path === candidate.path);
      return issues.length
        ? issues.map((issue) => `${issue.field ?? "Record"}: ${issue.message}`).join(" · ")
        : "Ready to save.";
    },
  });
  const form = new DeclarativeForm({
    fields,
    confirmLabel: "Review & save",
    onCancel: () => {},
    buttons: {
      Cancel: { class: "secondary" },
      "Review & save": {
        id: "save-entry",
        isActive: ({ data }) => {
          current = normalizeRecord(definition.schema as never, data);
          const candidate = pendingEntry(state, collection, previous, current);
          return (
            definition.schema.safeParse(current).success &&
            !validateRepository(
              candidate.entries,
              new Set(state.files.map((file) => file.path)),
            ).some((issue) => issue.path === candidate.path)
          );
        },
        action: async (values) => {
          current = normalizeRecord(definition.schema as never, values);
          const parsed = definition.schema.parse(current) as Record<string, unknown>;
          const candidate = pendingEntry(state, collection, previous, parsed);
          const oldFile = previous && state.files.find((file) => file.path === previous.path);
          const targetFile = state.files.find((file) => file.path === candidate.path);
          const changes: FileChange[] = [];
          if (previous && previous.path !== candidate.path)
            changes.push({
              action: "delete",
              path: previous.path,
              expectedRevision: oldFile!.revision,
            });
          changes.push({
            action: "write",
            path: candidate.path,
            data: encoder.encode(serializeRecord(parsed)),
            expectedRevision: targetFile?.revision ?? null,
          });
          const summary = changes
            .map((change) => `${change.action.toUpperCase()} ${change.path}`)
            .join("\n");
          if (!window.confirm(`Commit these changes?\n\n${summary}`)) return;
          await state.backend.commit({
            message: `${previous ? "Update" : "Add"} ${definition.singularLabel.toLowerCase()} ${String(parsed.name ?? parsed.id)}`,
            baseRevision: state.revision,
            changes,
          });
          await onSaved();
        },
      },
    },
  });
  form.openInModal({ classNames: ["oadb-editor"] });
}

export async function deleteEntry(
  state: StudioState,
  entry: RepositoryEntry,
  onSaved: () => Promise<void>,
) {
  const references = inboundReferences(state.entries, entry.collection, String(entry.data.id));
  if (references.length) {
    window.alert(
      `Cannot delete this entry. It is referenced by:\n${references.map(({ entry: source, field }) => `• ${source.path} (${field})`).join("\n")}`,
    );
    return;
  }
  const file = state.files.find((candidate) => candidate.path === entry.path);
  if (!file) throw new Error(`Missing revision for ${entry.path}`);
  const changes: FileChange[] = [
    { action: "delete", path: entry.path, expectedRevision: file.revision },
  ];
  if (entry.collection === "images" && typeof entry.data.path === "string") {
    const binaryPath = entry.data.path.startsWith("/")
      ? `public${entry.data.path}`
      : entry.data.path;
    const binary = state.files.find((candidate) => candidate.path === binaryPath);
    if (binary)
      changes.push({ action: "delete", path: binaryPath, expectedRevision: binary.revision });
  }
  if (
    !window.confirm(
      `Delete ${entry.path}${changes.length > 1 ? " and its unreferenced image file" : ""}?`,
    )
  )
    return;
  await state.backend.commit({
    message: `Delete ${collections[entry.collection].singularLabel.toLowerCase()} ${String(entry.data.name ?? entry.data.id)}`,
    baseRevision: state.revision,
    changes,
  });
  await onSaved();
}
