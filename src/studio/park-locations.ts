import type { StudioState } from "./app";
import { BrowserFileSystemBackend } from "./backends/browser-filesystem";
import type { ChangeSet } from "./core/backend";
import { collections, entryTitle } from "./core/collections";
import { setEditorDirty } from "./core/dirty-state";
import { serializeRecord, type RepositoryEntry } from "./core/repository";
import { createLocationMap, locationFields, locationPoint } from "./forms/attraction-locations";

function hasLocation(data: Record<string, unknown>) {
  const point = data.location as { lat?: unknown; lng?: unknown } | undefined;
  return Boolean(locationPoint(point?.lat, point?.lng));
}

export function missingParkLocations(entries: RepositoryEntry[], parkId: string) {
  return entries
    .filter(
      (entry) =>
        entry.collection === "attractions" &&
        entry.data.parkId === parkId &&
        !hasLocation(entry.data),
    )
    .sort((a, b) =>
      entryTitle(collections.attractions, a.data).localeCompare(
        entryTitle(collections.attractions, b.data),
      ),
    );
}

export async function saveAttractionLocations(
  state: StudioState,
  entry: RepositoryEntry,
  locations: Record<string, unknown>,
) {
  const data = { ...entry.data };
  for (const { name } of locationFields) {
    if (locations[name] === undefined) delete data[name];
    else data[name] = locations[name];
  }
  if (!hasLocation(data)) throw new Error("Place the attraction location before saving.");
  collections.attractions.schema.parse(data);
  const file = state.files.find((file) => file.path === entry.path);
  if (!file) throw new Error("This attraction is no longer available. Reconnect the repository.");
  const changes: ChangeSet = {
    message: `Set locations for ${entryTitle(collections.attractions, data)}`,
    baseRevision: state.revision,
    changes: [
      {
        action: "write",
        path: entry.path,
        data: new TextEncoder().encode(serializeRecord(data)),
        expectedRevision: file.revision,
      },
    ],
  };
  const result =
    state.backend instanceof BrowserFileSystemBackend
      ? await state.backend.commit(changes, { conflictScope: "changed-files" })
      : await state.backend.commit(changes);
  entry.data = data;
  state.revision = result.revision;
  state.files = result.files;
}

function mapValues(data: Record<string, unknown>) {
  const values: Record<string, unknown> = { parkId: data.parkId };
  for (const { name } of locationFields) {
    const point = data[name] as { lat?: unknown; lng?: unknown } | undefined;
    values[`${name}.lat`] = point?.lat;
    values[`${name}.lng`] = point?.lng;
  }
  return values;
}

export function mountParkLocations(
  root: HTMLElement,
  state: StudioState,
  onClose: () => void,
  options?: {
    beforeSave?: (entry: RepositoryEntry) => Promise<void>;
    closeLabel?: string;
    conflictMessage?: string;
  },
) {
  const closeLabel = options?.closeLabel ?? "Back to admin";
  root.innerHTML = `
    <section class="park-locations">
      <header class="park-locations-header"><h1>Add missing locations</h1><button class="secondary" id="locations-close">${closeLabel}</button></header>
      <div class="park-locations-park"><label for="locations-park">Park</label><select id="locations-park"><option value="">Choose a park</option></select></div>
      <p id="locations-progress" role="status">Choose a park to start locating its attractions.</p>
      <h2 id="locations-attraction"></h2>
      <p id="locations-context"></p>
      <div id="locations-map"></div>
      <p id="locations-coordinates"></p>
      <p id="locations-error" role="alert"></p>
      <footer class="park-locations-actions">
        <button id="locations-save" disabled>Save & next</button>
        <button class="secondary" id="locations-skip" disabled>Skip</button>
        <button class="secondary" id="locations-revisit" hidden>Revisit skipped attractions</button>
      </footer>
    </section>`;
  const select = root.querySelector<HTMLSelectElement>("#locations-park")!;
  const title = root.querySelector<HTMLElement>("#locations-attraction")!;
  const context = root.querySelector<HTMLElement>("#locations-context")!;
  const progress = root.querySelector<HTMLElement>("#locations-progress")!;
  const error = root.querySelector<HTMLElement>("#locations-error")!;
  const coordinates = root.querySelector<HTMLElement>("#locations-coordinates")!;
  const save = root.querySelector<HTMLButtonElement>("#locations-save")!;
  const skip = root.querySelector<HTMLButtonElement>("#locations-skip")!;
  const revisit = root.querySelector<HTMLButtonElement>("#locations-revisit")!;
  const close = root.querySelector<HTMLButtonElement>("#locations-close")!;
  const parks = state.entries
    .filter((entry) => entry.collection === "parks")
    .sort((a, b) =>
      entryTitle(collections.parks, a.data).localeCompare(entryTitle(collections.parks, b.data)),
    );
  for (const park of parks) {
    const option = document.createElement("option");
    option.value = String(park.data.id);
    option.textContent = entryTitle(collections.parks, park.data);
    select.append(option);
  }
  let parkId = "";
  let current: RepositoryEntry | undefined;
  let draft: Record<string, unknown> = {};
  let dirty = false;
  let saving = false;
  const skipped = new Set<string>();
  const map = createLocationMap({}, state.entries, (name, point) => {
    if (!current || saving) return;
    draft[name] = point;
    dirty = locationFields.some(
      ({ name }) => JSON.stringify(draft[name]) !== JSON.stringify(current!.data[name]),
    );
    setEditorDirty(dirty);
    map.sync(mapValues(draft));
    showCoordinates();
    save.disabled = !hasLocation(draft);
  });
  map.hidden = true;
  root.querySelector("#locations-map")!.append(map);

  function canLeave() {
    return (
      !saving && (!dirty || window.confirm("Discard the unsaved locations for this attraction?"))
    );
  }
  function showCoordinates() {
    coordinates.textContent = locationFields
      .flatMap(({ name, label }) => {
        const point = draft[name] as { lat: number; lng: number } | undefined;
        return point ? [`${label}: ${point.lat}, ${point.lng}`] : [];
      })
      .join(" · ");
  }
  function next() {
    dirty = false;
    setEditorDirty(false);
    error.textContent = "";
    const missing = missingParkLocations(state.entries, parkId);
    current = missing.find((entry) => !skipped.has(entry.path));
    draft = current ? { ...current.data } : { parkId };
    title.textContent = current ? entryTitle(collections.attractions, current.data) : "";
    context.textContent = current
      ? [current.data.status, current.data.draft ? "Draft" : "", "Entrance and exit are optional."]
          .filter(Boolean)
          .join(" · ")
      : "";
    progress.textContent = !parkId
      ? "Choose a park to start locating its attractions."
      : !missing.length
        ? "All attractions in this park have a location."
        : !current
          ? `${missing.length} attraction${missing.length === 1 ? "" : "s"} skipped. Revisit them when you are ready.`
          : `${missing.length} attraction${missing.length === 1 ? "" : "s"} missing a location · ${skipped.size} skipped`;
    save.disabled = true;
    skip.disabled = !current;
    revisit.hidden = Boolean(current) || !missing.length;
    map.hidden = !current;
    map.sync(mapValues(draft), true);
    showCoordinates();
  }
  select.onchange = () => {
    if (!canLeave()) {
      select.value = parkId;
      return;
    }
    parkId = select.value;
    skipped.clear();
    next();
  };
  close.onclick = onClose;
  skip.onclick = () => {
    if (!current || !canLeave()) return;
    skipped.add(current.path);
    next();
  };
  revisit.onclick = () => {
    skipped.clear();
    next();
  };
  save.onclick = async () => {
    if (!current || saving || !hasLocation(draft)) return;
    saving = true;
    select.disabled = close.disabled = skip.disabled = save.disabled = true;
    map.inert = true;
    save.textContent = "Saving…";
    error.textContent = "";
    try {
      await options?.beforeSave?.(current);
      await saveAttractionLocations(state, current, draft);
      next();
    } catch (cause) {
      error.textContent =
        cause instanceof Error && cause.name === "ContentConflictError"
          ? (options?.conflictMessage ??
            "The repository changed. Your locations have not been saved. Keep these coordinates and reconnect before trying again.")
          : cause instanceof Error
            ? cause.message
            : "Could not save locations. Please try again.";
    } finally {
      saving = false;
      select.disabled = close.disabled = false;
      skip.disabled = !current;
      save.disabled = !current || !hasLocation(draft);
      save.textContent = "Save & next";
      map.inert = false;
    }
  };
  return {
    canLeave,
    dispose() {
      map.dispose();
      setEditorDirty(false);
    },
  };
}
