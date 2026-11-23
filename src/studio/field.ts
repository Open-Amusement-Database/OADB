import "./styles.css";
import type { StudioState } from "./app";
import { FieldGitHubBackend, githubSessionPresent } from "./backends/github";
import { contributorsSchema, type Contributor } from "../content/schemas";
import { installBeforeUnloadGuard } from "./core/dirty-state";
import { fieldEntries, type FieldCatalog } from "./field-catalog";
import { prepareFieldLocation, prepareFieldPhotos } from "./field-save";
import { mountParkLocations } from "./park-locations";
import type { RepositoryEntry } from "./core/repository";

installBeforeUnloadGuard();

const root = document.querySelector<HTMLElement>("#field")!;
const backend = new FieldGitHubBackend();
let state: StudioState | undefined;
let locations: ReturnType<typeof mountParkLocations> | undefined;
let account = "";

function element<K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, className?: string) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text: string, action: () => void, className?: string) {
  const node = element("button", text, className);
  node.type = "button";
  node.onclick = action;
  return node;
}

async function loadContributor(): Promise<Contributor | undefined> {
  if (!state || !githubSessionPresent()) return undefined;
  await backend.authenticate();
  const user = await backend.currentUser();
  account = user.login;
  if (!Number.isSafeInteger(user.id) || user.id <= 0)
    throw new Error("GitHub did not return a valid account ID.");
  const id = `github-${user.id}`;
  const path = `src/content/contributors/${id}.json`;
  const remote = await backend.readPath(path);
  let entry = state.entries.find(
    (item) => item.collection === "contributors" && item.data.id === id,
  );
  if (remote) {
    const data = JSON.parse(new TextDecoder().decode(remote.data)) as Record<string, unknown>;
    if (entry) entry.data = data;
    else {
      entry = { collection: "contributors", path, data };
      state.entries.push(entry);
    }
  }
  return contributorsSchema.parse(entry?.data ?? { id, name: user.login, url: user.html_url });
}

function showMenu() {
  if (!state) return;
  const parks = state.entries.filter((entry) => entry.collection === "parks").length;
  const attractions = state.entries.filter((entry) => entry.collection === "attractions").length;
  const section = element("section", undefined, "welcome field-welcome");
  section.append(
    element("p", "OADB", "eyebrow"),
    element("h1", "Field"),
    element(
      "p",
      "Contribute photos and fill in missing attraction locations. Parks and attractions come from this deployment. GitHub is used only when you save.",
    ),
  );
  const actions = element("div", undefined, "field-actions");
  actions.append(
    button("Contribute photos", () => void openPhotos()),
    button("Add missing locations", openLocations, "secondary"),
  );
  if (account) actions.append(button("Disconnect GitHub", () => void disconnect(), "secondary"));
  else actions.append(button("Connect GitHub", () => void connect(), "secondary"));
  section.append(actions);
  const status = element(
    "p",
    `${parks.toLocaleString()} parks and ${attractions.toLocaleString()} attractions from this deployment.${account ? ` Signed in as ${account}.` : ""}`,
    "field-note",
  );
  status.id = "field-status";
  status.setAttribute("role", "status");
  const full = element("p", undefined, "field-note");
  const link = element("a", "Open the full studio");
  link.href = "/admin";
  full.append(link);
  section.append(status, full);
  root.replaceChildren(section);
}

async function connect() {
  const status = document.querySelector<HTMLElement>("#field-status");
  if (status) status.textContent = "Connecting to GitHub…";
  try {
    await backend.authenticate();
    const user = await backend.currentUser();
    account = user.login;
    showMenu();
  } catch (error) {
    account = "";
    showMenu();
    const next = document.querySelector<HTMLElement>("#field-status");
    if (next)
      next.textContent = error instanceof Error ? error.message : "Could not connect to GitHub.";
  }
}

async function disconnect() {
  await backend.disconnect();
  account = "";
  showMenu();
}

async function openPhotos() {
  if (!state) return;
  let profile: Contributor | undefined;
  try {
    profile = await loadContributor();
  } catch (error) {
    const status = document.querySelector<HTMLElement>("#field-status");
    if (status)
      status.textContent =
        error instanceof Error ? error.message : "Could not load your contributor profile.";
    return;
  }
  const { openPhotoContribution } = await import("./photo-contribution");
  openPhotoContribution(
    state,
    async () => {},
    () => {},
    profile,
    {
      beforeSave: (photos) => prepareFieldPhotos(state!, photos),
      onLocations: openLocations,
    },
  );
}

function openLocations() {
  if (!state) return;
  const current = state;
  locations = mountParkLocations(
    root,
    current,
    () => {
      if (!locations?.canLeave()) return;
      locations?.dispose();
      locations = undefined;
      showMenu();
    },
    {
      closeLabel: "Back",
      conflictMessage:
        "The repository changed. Your locations have not been saved. Keep these coordinates and try again.",
      beforeSave: (entry: RepositoryEntry) => prepareFieldLocation(current, entry),
    },
  );
}

async function start() {
  try {
    const response = await fetch("/admin/field-data.json");
    if (!response.ok) throw new Error(`Could not load park data (${response.status}).`);
    const catalog = (await response.json()) as FieldCatalog;
    state = {
      backend,
      revision: "",
      files: [],
      entries: fieldEntries(catalog),
    };
    if (githubSessionPresent()) {
      try {
        await backend.authenticate();
        account = (await backend.currentUser()).login;
      } catch {
        await backend.disconnect();
        account = "";
      }
    }
    showMenu();
  } catch (error) {
    const status = document.querySelector<HTMLElement>("#field-status");
    if (status)
      status.textContent =
        error instanceof Error ? error.message : "Could not load parks and attractions.";
  }
}

void start();
