import "./styles.css";
import {
  BrowserFileSystemBackend,
  cachedRepositoryHandle,
  repositoryHandlePermission,
  requestRepositoryHandlePermission,
} from "./backends/browser-filesystem";
import type { ContentBackend, ContentFileInfo } from "./core/backend";
import { GitHubBackend } from "./backends/github";
import { adminPathForEntry, resolveAdminRoute } from "./core/admin-routes";
import { collectionNames, collections, entryTitle, type CollectionName } from "./core/collections";
import { installBeforeUnloadGuard } from "./core/dirty-state";
import {
  parseEntryPath,
  validateRepository,
  type RepositoryEntry,
  type RepositoryIssue,
} from "./core/repository";
import { STUDIO_HMR_CLIENT_EVENT } from "./vite-plugin-admin-hmr";
import { mountParkLocations } from "./park-locations";

installBeforeUnloadGuard();
import.meta.hot?.send(STUDIO_HMR_CLIENT_EVENT);

export interface StudioState {
  backend: ContentBackend;
  revision: string;
  files: ContentFileInfo[];
  entries: RepositoryEntry[];
}

export async function loadRepository(backend: ContentBackend): Promise<StudioState> {
  const snapshot = await backend.connect();
  const contentFiles = snapshot.files.filter((file) => parseEntryPath(file.path));
  const entries = (
    await Promise.all(
      contentFiles.map(async (file) => {
        const collection = parseEntryPath(file.path)!;
        const data = JSON.parse(new TextDecoder().decode((await backend.read(file.path)).data));
        return { collection, path: file.path, data } as RepositoryEntry;
      }),
    )
  ).sort((a, b) =>
    entryTitle(collections[a.collection], a.data).localeCompare(
      entryTitle(collections[b.collection], b.data),
    ),
  );
  return { backend, revision: snapshot.revision, files: snapshot.files, entries };
}

let state: StudioState | undefined;
let activeCollection: CollectionName = "parks";
let selected: RepositoryEntry | undefined;
let query = "";
let draftsOnly = false;
let photoContributionOpen = false;
let parkLocations: ReturnType<typeof mountParkLocations> | undefined;

function contributePhotos() {
  if (!state || photoContributionOpen) return;
  photoContributionOpen = true;
  navigate("/admin/contribute");
  const currentState = state;
  void Promise.all([import("./photo-contribution"), import("./contributors")])
    .then(async ([{ openPhotoContribution }, { currentContributor }]) => {
      const current = await currentContributor(currentState);
      let openLocationsNext = false;
      openPhotoContribution(
        currentState,
        refresh,
        () => {
          photoContributionOpen = false;
          navigate(openLocationsNext ? "/admin/locations" : "/admin");
          applyRoute();
        },
        current?.profile,
        {
          onLocations: () => {
            openLocationsNext = true;
          },
        },
      );
    })
    .catch((error) => {
      photoContributionOpen = false;
      window.alert(error instanceof Error ? error.message : "Could not open photo contribution.");
    });
}

function navigate(path: string, replace = false) {
  if (location.pathname === path) return;
  history[replace ? "replaceState" : "pushState"](null, "", path);
}

function applyRoute(replaceInvalid = false) {
  if (!state) return;
  if (parkLocations) {
    if (!parkLocations.canLeave()) {
      navigate("/admin/locations", true);
      return;
    }
    parkLocations.dispose();
    parkLocations = undefined;
  }
  if (location.pathname.replace(/\/$/, "") === "/admin/locations") {
    parkLocations = mountParkLocations(
      document.querySelector<HTMLElement>("#studio")!,
      state,
      () => {
        navigate("/admin");
        applyRoute();
      },
    );
    return;
  }
  if (location.pathname.replace(/\/$/, "") === "/admin/contribute") {
    selected = undefined;
    render();
    contributePhotos();
    return;
  }
  const route = resolveAdminRoute(location.pathname, state.entries);
  if (!route) {
    activeCollection = "parks";
    selected = undefined;
    if (replaceInvalid) navigate("/admin", true);
  } else {
    activeCollection = route.collection;
    selected = route.entry;
  }
  render();
}

function issuesFor(entry: RepositoryEntry, issues: RepositoryIssue[]) {
  return issues.filter((issue) => issue.path === entry.path);
}
function escape(value: unknown) {
  const node = document.createElement("span");
  node.textContent = String(value);
  return node.innerHTML;
}

function render() {
  if (!state) return;
  const issues = validateRepository(state.entries, new Set(state.files.map((file) => file.path)));
  const visible = state.entries
    .filter((entry) => entry.collection === activeCollection)
    .filter((entry) => {
      const haystack = collections[entry.collection].searchFields
        .map((field) => entry.data[field])
        .join(" ")
        .toLowerCase();
      return haystack.includes(query.toLowerCase()) && (!draftsOnly || entry.data.draft === true);
    });
  document.querySelector("#studio")!.innerHTML = `
    <div class="studio-shell">
      <aside class="sidebar"><div class="brand">OADB Studio</div><button id="contribute-photos">Contribute photos</button><button id="add-locations">Add missing locations</button><nav class="collection-nav">
        ${collectionNames.map((name) => `<button data-collection="${name}" class="${name === activeCollection ? "active" : ""}">${collections[name].label} <span class="badge">${state!.entries.filter((entry) => entry.collection === name).length}</span></button>`).join("")}
      </nav>${state.backend instanceof GitHubBackend ? '<button id="contributor-profile" class="secondary">My contributor profile</button>' : ""}<button id="disconnect" class="secondary">Disconnect</button></aside>
      <section class="content">
        <div class="toolbar"><input id="search" type="search" value="${escape(query)}" placeholder="Search ${collections[activeCollection].label.toLowerCase()}"><label><input id="drafts" type="checkbox" ${draftsOnly ? "checked" : ""}> Drafts</label><button id="new-entry">New</button></div>
        <div class="entry-list">${
          visible.length
            ? visible
                .map((entry) => {
                  const entryIssues = issuesFor(entry, issues);
                  return `<button class="entry ${entryIssues.length ? "invalid" : ""}" data-path="${entry.path}"><span>${escape(entryTitle(collections[entry.collection], entry.data))}</span><span>${entry.data.draft ? '<span class="badge draft">Draft</span>' : ""} ${entryIssues.length ? `<span class="badge">${entryIssues.length} issue${entryIssues.length === 1 ? "" : "s"}</span>` : ""}</span></button>`;
                })
                .join("")
            : '<p class="empty">No matching entries.</p>'
        }</div>
      </section>
      <aside class="inspector" ${selected ? "" : "hidden"}>${
        selected
          ? `<div class="inspector-actions"><button id="edit-entry">Edit</button><button id="delete-entry" class="danger">Delete</button><button id="close-inspector" class="secondary">Close</button></div><h2>${escape(entryTitle(collections[selected.collection], selected.data))}</h2>${issuesFor(
              selected,
              issues,
            )
              .map(
                (issue) =>
                  `<p class="badge">${escape(issue.field ?? "Record")}: ${escape(issue.message)}</p>`,
              )
              .join("")}<pre>${escape(JSON.stringify(selected.data, null, 2))}</pre>`
          : ""
      }</aside>
    </div>`;
  document.querySelectorAll<HTMLButtonElement>("[data-collection]").forEach(
    (button) =>
      (button.onclick = () => {
        activeCollection = button.dataset.collection as CollectionName;
        selected = undefined;
        navigate(`/admin/${activeCollection}`);
        render();
      }),
  );
  document.querySelectorAll<HTMLButtonElement>("[data-path]").forEach(
    (button) =>
      (button.onclick = () => {
        selected = state!.entries.find((entry) => entry.path === button.dataset.path);
        if (selected) navigate(adminPathForEntry(selected, state!.entries));
        render();
      }),
  );
  document.querySelector<HTMLInputElement>("#search")!.oninput = (event) => {
    const input = event.target as HTMLInputElement;
    const selectionStart = input.selectionStart;
    const selectionEnd = input.selectionEnd;
    const selectionDirection = input.selectionDirection;
    query = input.value;
    render();
    const nextInput = document.querySelector<HTMLInputElement>("#search");
    nextInput?.focus();
    if (nextInput && selectionStart !== null && selectionEnd !== null)
      nextInput.setSelectionRange(selectionStart, selectionEnd, selectionDirection ?? undefined);
  };
  document.querySelector<HTMLInputElement>("#drafts")!.onchange = (event) => {
    draftsOnly = (event.target as HTMLInputElement).checked;
    render();
  };
  document.querySelector<HTMLButtonElement>("#close-inspector")?.addEventListener("click", () => {
    selected = undefined;
    navigate(`/admin/${activeCollection}`);
    render();
  });
  document.querySelector<HTMLButtonElement>("#new-entry")!.onclick = () =>
    void import("./editor").then(({ openEditor }) =>
      openEditor(state!, activeCollection, undefined, refresh),
    );
  document.querySelector<HTMLButtonElement>("#contribute-photos")!.onclick = contributePhotos;
  document.querySelector<HTMLButtonElement>("#add-locations")!.onclick = () => {
    navigate("/admin/locations");
    applyRoute();
  };
  document
    .querySelector<HTMLButtonElement>("#contributor-profile")
    ?.addEventListener("click", async (event) => {
      const button = event.currentTarget as HTMLButtonElement;
      button.disabled = true;
      try {
        const { openContributorProfile } = await import("./contributors");
        await openContributorProfile(state!, refresh);
      } catch (error) {
        window.alert(
          error instanceof Error ? error.message : "Could not open your contributor profile.",
        );
      } finally {
        button.disabled = false;
      }
    });
  document
    .querySelector<HTMLButtonElement>("#edit-entry")
    ?.addEventListener(
      "click",
      () =>
        void import("./editor").then(({ openEditor }) =>
          openEditor(state!, selected!.collection, selected, refresh),
        ),
    );
  document
    .querySelector<HTMLButtonElement>("#delete-entry")
    ?.addEventListener(
      "click",
      () =>
        void import("./editor").then(({ deleteEntry }) => deleteEntry(state!, selected!, refresh)),
    );
  document.querySelector<HTMLButtonElement>("#disconnect")!.onclick = async () => {
    await state!.backend.disconnect?.();
    location.reload();
  };
}

async function refresh() {
  state = await loadRepository(state!.backend);
  applyRoute();
}

async function connect(backend: ContentBackend) {
  const status = document.querySelector<HTMLElement>("#status")!;
  try {
    status.textContent = "Loading repository…";
    state = await loadRepository(backend);
    applyRoute(true);
    return true;
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "Could not open repository.";
    return false;
  }
}

const localButton = document.querySelector<HTMLButtonElement>("#connect-local");
const status = document.querySelector<HTMLElement>("#status");

function offerLocalPicker(message?: string) {
  if (!localButton) return;
  localButton.disabled = false;
  localButton.textContent = "Open local repository";
  localButton.onclick = () => void connect(new BrowserFileSystemBackend());
  if (message && status) status.textContent = message;
}

async function restoreLocalRepository() {
  if (!localButton || !status) return;
  try {
    const handle = await cachedRepositoryHandle();
    if (!handle) return;
    status.textContent = "Checking remembered repository…";
    const permission = await repositoryHandlePermission(handle);
    if (permission === "granted") {
      await connect(new BrowserFileSystemBackend(handle));
      return;
    }
    if (permission === "denied") {
      offerLocalPicker(
        "Access to the remembered repository was denied. Choose it again to reconnect.",
      );
      return;
    }
    localButton.textContent = `Reconnect ${handle.name}`;
    status.textContent = "The browser needs permission to reopen the remembered repository.";
    localButton.onclick = async () => {
      localButton.disabled = true;
      status.textContent = "Requesting repository access…";
      try {
        const renewed = await requestRepositoryHandlePermission(handle);
        if (renewed === "granted") {
          const connected = await connect(new BrowserFileSystemBackend(handle));
          if (!connected) offerLocalPicker(status.textContent);
        } else offerLocalPicker("Repository access was not granted. Choose a folder to continue.");
      } catch (error) {
        offerLocalPicker(
          error instanceof Error ? error.message : "Could not restore repository access.",
        );
      }
    };
  } catch {
    offerLocalPicker(
      "The remembered repository could not be restored. Choose it again to reconnect.",
    );
  }
}

offerLocalPicker();
void restoreLocalRepository();
window.addEventListener("popstate", () => applyRoute());
document
  .querySelector<HTMLButtonElement>("#connect-github")
  ?.addEventListener("click", () => void connect(new GitHubBackend()));
