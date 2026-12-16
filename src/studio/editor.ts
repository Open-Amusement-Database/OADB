import { DeclarativeForm, type FormValues } from "declarative-forms";
import type { FileChange } from "./core/backend";
import type { StudioState } from "./app";
import { collections, type CollectionName } from "./core/collections";
import { comparableFormValues, setEditorDirty } from "./core/dirty-state";
import {
  eventRunReferences,
  inboundReferences,
  serializeRecord,
  validateRepository,
  type RepositoryEntry,
} from "./core/repository";
import { normalizeRecord, schemaFields } from "./forms/schema-fields";

const encoder = new TextEncoder();

const imageExtensions: Record<string, string> = {
  "image/avif": ".avif",
  "image/gif": ".gif",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export function uploadedImagePath(
  id: string,
  fileName: string,
  mimeType: string,
  previousPath?: unknown,
) {
  const extension =
    fileName.match(/\.(avif|gif|jpe?g|png|webp)$/i)?.[0].toLowerCase() ??
    imageExtensions[mimeType] ??
    ".jpg";
  const fallback = `/uploads/${id}`;
  const base =
    typeof previousPath === "string" && /^(?:public\/|\/)uploads\/.+/.test(previousPath)
      ? previousPath.replace(/\.[^./]+$/, "")
      : fallback;
  return `${base}${extension}`;
}

function publicImagePath(path: string) {
  return path.startsWith("/") ? `public${path}` : path;
}

function initialRecord(collection: CollectionName) {
  return {
    id: crypto.randomUUID(),
    draft: true,
    ...(collections[collection].filenameField === "slug" && { slug: "" }),
  };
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

type PendingImage = {
  file: File;
  metadata: Record<string, unknown>;
};

function pendingResources(values: FormValues) {
  const images = (Array.isArray(values.__newImages) ? values.__newImages : []) as PendingImage[];
  const related = Object.entries(values)
    .filter(([key, value]) => key.startsWith("__newRelated_") && value)
    .map(([, value]) => value as { collection: CollectionName; data: Record<string, unknown> });
  return { images, related };
}

export function openEditor(
  state: StudioState,
  collection: CollectionName,
  previous: RepositoryEntry | undefined,
  onSaved: () => Promise<void>,
  defaults?: Record<string, unknown>,
) {
  const definition = collections[collection];
  const original = previous?.data ?? defaults ?? initialRecord(collection);
  const linkedEditions = collection === "events" && previous
    ? state.entries.flatMap(eventRunReferences).filter((ref) => ref.eventId === previous.data.id)
    : [];
  let directImageFile: File | undefined;
  let current: Record<string, unknown> = original;
  const evaluate = (values: FormValues) => {
    current = normalizeRecord(definition.schema as never, values);
    if (collection === "images" && directImageFile)
      current.path = uploadedImagePath(
        String(current.id),
        directImageFile.name,
        directImageFile.type,
        previous?.data.path,
      );
    const resources = pendingResources(values);
    const candidate = pendingEntry(state, collection, previous, current);
    const extraEntries: RepositoryEntry[] = [
      ...resources.images.map(({ metadata }) => ({
        collection: "images" as const,
        path: `${collections.images.folder}/${String(metadata.id)}.json`,
        data: collections.images.schema.parse(metadata) as Record<string, unknown>,
      })),
      ...resources.related.map(({ collection: targetName, data }) => {
        const target = collections[targetName];
        return {
          collection: targetName,
          path: `${target.folder}/${String(data[target.filenameField])}.json`,
          data,
        };
      }),
    ];
    const paths = new Set(state.files.map((file) => file.path));
    if (collection === "images" && directImageFile)
      paths.add(publicImagePath(String(current.path)));
    for (const { metadata } of resources.images) paths.add(`public${String(metadata.path)}`);
    const schemaResult = definition.schema.safeParse(current);
    const issues = validateRepository(candidate.entries.concat(extraEntries), paths).filter(
      (issue) =>
        issue.path === candidate.path || extraEntries.some((entry) => entry.path === issue.path),
    );
    for (const { eventRunId } of linkedEditions) {
      if (!Array.isArray(current.runs) || !current.runs.some((run) => run.id === eventRunId)) {
        issues.push({ path: candidate.path, field: "runs",
          message: `Edition '${eventRunId}' is still referenced. Update its appearances first.` });
        break;
      }
    }
    return { candidate, resources, extraEntries, issues, schemaResult };
  };
  const fields = schemaFields(definition, state, original, (imported) => {
    directImageFile = imported.file;
  });
  fields.push({
    name: "validation",
    kind: "message",
    message: ({ data }) => {
      const { issues, schemaResult } = evaluate(data);
      return issues.length
        ? issues.map((issue) => `${issue.field ?? "Record"}: ${issue.message}`).join(" · ")
        : !schemaResult.success
          ? schemaResult.error.issues
              .map((issue) => `${issue.path.join(".") || "Record"}: ${issue.message}`)
              .join(" · ")
          : "Ready to save.";
    },
  });
  const form = new DeclarativeForm({
    fields,
    ...(collection === "images"
      ? {
          persistFile: async (file: File) => {
            if (file.size > 15 * 1024 * 1024) throw new Error("Images must be 15 MB or smaller.");
            directImageFile = file;
            return file.name;
          },
        }
      : {}),
    confirmLabel: "Review & save",
    onCancel: () => setEditorDirty(false),
    buttons: {
      Cancel: { class: "secondary", action: () => setEditorDirty(false) },
      "Review & save": {
        id: "save-entry",
        doNotCloseModal: true,
        isActive: ({ data }) => {
          const { issues, schemaResult } = evaluate(data);
          return schemaResult.success && !issues.length;
        },
        action: async (values) => {
          const { resources } = evaluate(values);
          const parsed = definition.schema.parse(current) as Record<string, unknown>;
          if (collection === "events" && Array.isArray(parsed.runs)) {
            for (const run of parsed.runs) run.id ??= crypto.randomUUID();
          }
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
          if (collection === "images" && directImageFile) {
            const newBinaryPath = publicImagePath(String(parsed.path));
            const previousPath = previous?.data.path;
            const previousBinaryPath =
              typeof previousPath === "string" ? publicImagePath(previousPath) : undefined;
            const previousBinary = previousBinaryPath
              ? state.files.find((file) => file.path === previousBinaryPath)
              : undefined;
            const oldBinaryIsShared =
              typeof previousPath === "string" &&
              state.entries.some(
                (entry) =>
                  entry !== previous &&
                  entry.collection === "images" &&
                  entry.data.path === previousPath,
              );
            if (previousBinary && previousBinaryPath !== newBinaryPath && !oldBinaryIsShared)
              changes.push({
                action: "delete",
                path: previousBinaryPath!,
                expectedRevision: previousBinary.revision,
              });
            const existingBinary = state.files.find((file) => file.path === newBinaryPath);
            changes.push({
              action: "write",
              path: newBinaryPath,
              data: new Uint8Array(await directImageFile.arrayBuffer()),
              expectedRevision: existingBinary?.revision ?? null,
            });
          }
          changes.push({
            action: "write",
            path: candidate.path,
            data: encoder.encode(serializeRecord(parsed)),
            expectedRevision: targetFile?.revision ?? null,
          });
          for (const { file, metadata } of resources.images) {
            const image = collections.images.schema.parse(metadata) as Record<string, unknown>;
            changes.push({
              action: "write",
              path: `public${String(image.path)}`,
              data: new Uint8Array(await file.arrayBuffer()),
              expectedRevision: null,
            });
            changes.push({
              action: "write",
              path: `${collections.images.folder}/${String(image.id)}.json`,
              data: encoder.encode(serializeRecord(image)),
              expectedRevision: null,
            });
          }
          for (const { collection: targetName, data } of resources.related) {
            const target = collections[targetName];
            changes.push({
              action: "write",
              path: `${target.folder}/${String(data[target.filenameField])}.json`,
              data: encoder.encode(
                serializeRecord(target.schema.parse(data) as Record<string, unknown>),
              ),
              expectedRevision: null,
            });
          }
          const summary = changes
            .map((change) => `${change.action.toUpperCase()} ${change.path}`)
            .join("\n");
          if (!window.confirm(`Commit these changes?\n\n${summary}`)) return;
          try {
            await state.backend.commit({
              message: `${previous ? "Update" : "Add"} ${definition.singularLabel.toLowerCase()} ${String(parsed.name ?? parsed.id)}`,
              baseRevision: state.revision,
              changes,
            });
          } catch (error) {
            if (error instanceof Error && error.name === "ContentConflictError") {
              window.alert(
                `The repository changed while you were editing. Your save was not applied.\n\n${error.message}`,
              );
              return;
            }
            throw error;
          }
          setEditorDirty(false);
          form.remove();
          await onSaved();
        },
      },
    },
  });
  form.openInModal({ classNames: ["oadb-editor"] });
  void form.whenReady().then(() => {
    const initialValues = comparableFormValues(form.getValues());
    form.subscribeOnInput((values) =>
      setEditorDirty(comparableFormValues(values) !== initialValues),
    );
  });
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
    const binaryPath = publicImagePath(entry.data.path);
    const binary = state.files.find((candidate) => candidate.path === binaryPath);
    const shared = state.entries.some(
      (candidate) =>
        candidate !== entry &&
        candidate.collection === "images" &&
        candidate.data.path === entry.data.path,
    );
    if (binary && !shared)
      changes.push({ action: "delete", path: binaryPath, expectedRevision: binary.revision });
  }
  if (
    !window.confirm(
      `Delete ${entry.path}${changes.length > 1 ? " and its unreferenced image file" : ""}?`,
    )
  )
    return;
  try {
    await state.backend.commit({
      message: `Delete ${collections[entry.collection].singularLabel.toLowerCase()} ${String(entry.data.name ?? entry.data.id)}`,
      baseRevision: state.revision,
      changes,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "ContentConflictError")
      window.alert(
        `The repository changed while you were editing. Nothing was deleted.\n\n${error.message}`,
      );
    else throw error;
  }
  await onSaved();
}
