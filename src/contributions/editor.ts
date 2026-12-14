import { createStore, del, entries, get, update } from "idb-keyval";
import {
  maxPhotos,
  maxPhotoBytes,
  pinLabel,
  samePoint,
  suggestion,
  type Point,
  type Suggestion,
} from "./model";
import { getUser, onAuthChange, type User } from "@netlify/identity";
import { solveChallenge } from "./challenge";
import type { FieldCatalog } from "../studio/field-catalog";
import type { Map as LocationMap, Marker } from "../lib/maplibre";

interface Draft {
  id: string;
  collection: Suggestion["collection"];
  subjectId: string;
  subjectName: string;
  originalPin: Point | null;
  change?: string;
  name: string;
  lat: string;
  lng: string;
  credit: string;
  evidence: string;
  owns: boolean;
  photos: { file: Blob; caption: string }[];
  revision: number;
}
const store = createStore("oadb-contributions", "drafts");
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const input = (id: string) => $<HTMLInputElement>(id);
const notice = (text: string) => {
  $("notice").textContent = text;
};
const message = (error: unknown) =>
  error instanceof Error ? error.message : "Could not finish. Please try again.";
const query = new URLSearchParams(location.search);
function draftUrl(d: Draft) {
  return "/contribute?" + new URLSearchParams({ [d.collection]: d.subjectId, draft: d.id });
}
function thumb(file: Blob, alt: string) {
  const img = new Image();
  img.src = URL.createObjectURL(file);
  img.onload = img.onerror = () => URL.revokeObjectURL(img.src);
  img.alt = alt;
  img.className = "h-20 w-24 shrink-0 rounded-lg object-cover";
  return img;
}
async function init() {
  const updateSubmit = (user: User | null) => {
    $("submit").textContent = user ? "Submit for review" : "Sign in to submit";
  };
  updateSubmit(await getUser());
  onAuthChange((_, user) => updateSubmit(user));

  const resumeId = query.get("review");
  const requestedId = resumeId || query.get("draft");
  const saved = requestedId ? await get<Draft>(requestedId, store) : undefined;
  if (resumeId && !saved) notice("This draft is no longer saved in this browser.");
  const collection =
    resumeId && saved ? saved.collection : query.has("parks") ? "parks" : "attractions";
  const subjectId = resumeId ? saved?.subjectId : query.get(collection);
  if (!subjectId) {
    $("hub").hidden = false;
    const drafts = await entries<string, Draft>(store);
    for (const [, draft] of drafts) {
      const link = document.createElement("a");
      link.href = draftUrl(draft);
      link.textContent =
        draft.subjectName +
        (draft.photos.length
          ? " · " + draft.photos.length + (draft.photos.length === 1 ? " photo" : " photos")
          : "");
      const row = document.createElement("li");
      row.append(link);
      $("draft-links").append(row);
    }
    $("saved-list").hidden = !drafts.length;
    return;
  }
  const response = await fetch("/admin/field-data.json");
  if (!response.ok)
    throw new Error("OADB could not load this park or attraction. Reload to try again.");
  const catalog: FieldCatalog = await response.json();
  const subject = catalog[collection].find((item) => item.id === subjectId && !item.draft);
  if (!subject) throw new Error("This subject is unavailable. Return to its current OADB page.");
  const park = "parkId" in subject ? catalog.parks.find((p) => p.id === subject.parkId) : subject;
  const originalPin = ("parkId" in subject ? subject.entranceLocation : subject.geo) ?? null;
  if (saved && (saved.subjectId !== subject.id || saved.collection !== collection))
    throw new Error("This draft belongs to a different subject.");
  const draft: Draft = saved ?? {
    id: crypto.randomUUID(),
    collection,
    subjectId,
    subjectName: subject.name,
    originalPin,
    name: "",
    lat: "",
    lng: "",
    credit: "",
    evidence: "",
    owns: false,
    photos: [],
    revision: 0,
  };
  $("page-title").textContent = "Contribute to " + subject.name;
  $("context").textContent = "parkId" in subject ? (park?.name ?? "") : "Park";
  $("pin-label").textContent = "Suggest a change to the " + pinLabel(collection).toLowerCase();
  const change = $<HTMLTextAreaElement>("change");
  change.placeholder =
    collection === "parks"
      ? "Describe a missing ride, a new opening date, or anything else we should update."
      : "Tell us about the manufacturer, a height restriction, an opening date, or any other detail.";
  change.value = draft.change ?? "";
  input("new-name").placeholder = draft.subjectName;
  input("new-name").value = draft.name;
  input("credit").value = draft.credit;
  input("lat").value = draft.lat;
  input("lng").value = draft.lng;
  input("owns").checked = draft.owns;
  $<HTMLTextAreaElement>("evidence").value = draft.evidence;
  const editor = $<HTMLFormElement>("editor");
  const review = $("review");
  let dirty = false;
  let busy = false;
  let map: LocationMap | undefined;
  let marker: Marker | undefined;
  let prepared: Suggestion | undefined;
  const dirtyDraft = () => {
    dirty = true;
  };
  editor.addEventListener("input", dirtyDraft);
  window.addEventListener("beforeunload", (event) => {
    if (dirty) event.preventDefault();
  });
  editor.hidden = false;
  if (saved) notice("Restored your draft from this device.");
  if (requestedId && !saved)
    notice("That draft is no longer on this device. You can start a new suggestion.");

  function readFields() {
    draft.change = change.value.trim() || undefined;
    draft.name = input("new-name").value.trim();
    draft.lat = input("lat").value;
    draft.lng = input("lng").value;
    draft.owns = input("owns").checked;
    draft.evidence = $<HTMLTextAreaElement>("evidence").value.trim();
    draft.credit = input("credit").value.trim();
  }
  async function save() {
    readFields();
    const next = { ...draft, revision: draft.revision + 1 };
    await update<Draft>(
      draft.id,
      (previous) => {
        if ((previous?.revision ?? 0) !== draft.revision)
          throw new Error("This draft changed in another tab. Reload to open its saved version.");
        return next;
      },
      store,
    );
    draft.revision = next.revision;
    history.replaceState(null, "", draftUrl(draft));
    dirty = false;
  }
  async function run(action: () => Promise<void>) {
    if (busy) return;
    busy = editor.inert = review.inert = true;
    try {
      await action();
    } catch (error) {
      notice(message(error));
    } finally {
      busy = editor.inert = review.inert = false;
    }
  }
  function showPhotos() {
    $("photo-list").replaceChildren();
    draft.photos.forEach((photo, index) => {
      const row = document.createElement("li");
      row.className = "flex flex-wrap items-center gap-3";
      const caption = document.createElement("input");
      caption.maxLength = 500;
      caption.value = photo.caption;
      caption.placeholder = "Photo caption (optional)";
      caption.setAttribute("aria-label", "Caption for photo " + (index + 1));
      caption.className = "input-field min-w-32 flex-1";
      caption.oninput = () => {
        photo.caption = caption.value;
      };
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", "Remove photo " + (index + 1));
      remove.onclick = () => {
        draft.photos.splice(index, 1);
        dirtyDraft();
        showPhotos();
      };
      row.append(thumb(photo.file, "Photo " + (index + 1)), caption, remove);
      $("photo-list").append(row);
    });
    $("license-field").hidden = !draft.photos.length;
  }
  showPhotos();
  input("files").onchange = () =>
    void run(async () => {
      const files = Array.from(input("files").files ?? []);
      input("files").value = "";
      if (draft.photos.length + files.length > maxPhotos)
        throw new Error("Choose up to eight photos per contribution.");
      notice("Preparing photos on this device…");
      const { preparePhoto } = await import("../studio/photo-files");
      const added: Draft["photos"] = [];
      let total = draft.photos.reduce((sum, photo) => sum + photo.file.size, 0);
      for (const original of files) {
        const { file } = await preparePhoto(original);
        total += file.size;
        if (total > maxPhotoBytes)
          throw new Error("These photos exceed 3 MB after resizing. Choose a smaller batch.");
        added.push({ file, caption: "" });
      }
      draft.photos.push(...added);
      dirtyDraft();
      showPhotos();
      notice("Photos ready on this device.");
    });
  function point(): Point | undefined {
    const lat = input("lat").value;
    const lng = input("lng").value;
    return lat && lng ? { lat: Number(lat), lng: Number(lng) } : undefined;
  }
  function setPin(p: Point) {
    input("lat").value = p.lat.toFixed(6);
    input("lng").value = p.lng.toFixed(6);
    marker?.setLngLat([p.lng, p.lat]);
    if (map) marker?.addTo(map);
    dirtyDraft();
  }
  for (const field of ["lat", "lng"])
    input(field).onchange = () => {
      const p = point();
      if (p && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180 && map)
        marker?.setLngLat([p.lng, p.lat]).addTo(map);
    };
  $("clear-pin").onclick = () => {
    input("lat").value = input("lng").value = "";
    marker?.remove();
    dirtyDraft();
  };
  $("use-gps").onclick = () => {
    if (!navigator.geolocation) {
      notice("Location is unavailable. Enter coordinates or choose a spot on the map.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (busy || editor.hidden) return;
        const p = { lat: position.coords.latitude, lng: position.coords.longitude };
        setPin(p);
        map?.jumpTo({ center: [p.lng, p.lat], zoom: 17 });
      },
      () => notice("Could not get your location. Choose a spot on the map or enter coordinates."),
    );
  };
  $<HTMLDetailsElement>("pin-panel").ontoggle = async () => {
    if (!$<HTMLDetailsElement>("pin-panel").open || map) return;
    try {
      const lib = await import("../lib/maplibre");
      const active = point() ?? originalPin;
      const center = active ?? park?.geo;
      map = new lib.Map({
        container: $("pin-map"),
        style:
          import.meta.env.PUBLIC_MAP_STYLE_URL ?? "https://tiles.openfreemap.org/styles/liberty",
        center: center ? [center.lng, center.lat] : [0, 0],
        zoom: center ? 16 : 1,
      });
      marker = new lib.Marker({ draggable: true });
      marker.on("dragend", () => {
        if (marker) setPin(marker.getLngLat());
      });
      if (active) marker.setLngLat([active.lng, active.lat]).addTo(map);
      map.on("click", (event) => setPin(event.lngLat));
    } catch {
      notice("Map unavailable. You can still enter coordinates.");
    }
  };
  $("save").onclick = () =>
    void run(async () => {
      await save();
      notice("Draft saved on this device.");
    });
  $("discard").onclick = () =>
    void run(async () => {
      if (!confirm("Discard this draft and its photos from this device?")) return;
      await del(draft.id, store);
      dirty = false;
      location.assign("/contribute");
    });
  const signIn = $<HTMLAnchorElement>("nav-sign-in");
  function setReviewVisible(visible: boolean) {
    review.hidden = !visible;
    signIn.href = visible ? "/account?draft=" + encodeURIComponent(draft.id) : "/account";
  }
  const showReview = () => {
    if (Boolean(draft.lat) !== Boolean(draft.lng))
      throw new Error("Enter both latitude and longitude.");
    const to = point();
    const result = suggestion.safeParse({
      draftId: draft.id,
      collection,
      subjectId,
      file: subject.path
        .split("/")
        .pop()!
        .replace(/\.json$/, ""),
      credit: draft.credit,
      change: draft.change,
      evidence: draft.evidence,
      ownsPhotos: draft.owns,
      name:
        draft.name && draft.name !== draft.subjectName
          ? { from: draft.subjectName, to: draft.name }
          : undefined,
      pin: to && !samePoint(draft.originalPin, to) ? { from: draft.originalPin, to } : undefined,
      photoCaptions: draft.photos.map((photo) => photo.caption),
    });
    if (!result.success) throw new Error(result.error.issues[0].message);
    prepared = result.data;
    const coords = (p: Point) => p.lat + ", " + p.lng;
    const rows = [
      ...(prepared.change ? ["Suggested change: " + prepared.change] : []),
      ...(prepared.name ? ["Name: " + prepared.name.from + " → " + prepared.name.to] : []),
      ...(prepared.pin
        ? [
            pinLabel(collection) +
              ": " +
              (prepared.pin.from ? coords(prepared.pin.from) : "unrecorded") +
              " → " +
              coords(prepared.pin.to),
          ]
        : []),
      ...(prepared.evidence ? ["Evidence: " + prepared.evidence] : []),
      ...(draft.photos.length ? [draft.photos.length + " photos · CC BY 4.0"] : []),
      "Public credit: " + prepared.credit,
    ];
    $("summary").replaceChildren(
      ...rows.map((text) => {
        const li = document.createElement("li");
        li.textContent = text;
        return li;
      }),
    );
    $("review-images").replaceChildren(
      ...draft.photos.map(({ file, caption }, i) => {
        const figure = document.createElement("figure");
        const label = document.createElement("figcaption");
        label.textContent = caption;
        figure.append(thumb(file, caption || "Photo " + (i + 1)), label);
        return figure;
      }),
    );
    notice("");
    editor.hidden = true;
    setReviewVisible(true);
  };
  editor.onsubmit = (event) => {
    event.preventDefault();
    void run(async () => {
      await save();
      showReview();
    });
  };
  $("edit").onclick = () => {
    setReviewVisible(false);
    editor.hidden = false;
    notice("");
  };
  $("submit").onclick = () =>
    void run(async () => {
      if (!prepared) return;
      if (!(await getUser())) {
        location.assign(signIn.href);
        return;
      }
      notice("Checking your contributor account…");
      const state = await fetch("/api/contributions", { cache: "no-store" });
      if (!state.ok || !state.headers.get("content-type")?.includes("application/json"))
        throw new Error("Contributor submissions are unavailable. Your draft is saved.");
      const data = new FormData();
      data.set("suggestion", JSON.stringify(prepared));
      const { challenge } = await state.json();
      if (challenge) data.set("challenge", await solveChallenge(challenge));
      draft.photos.forEach(({ file }) => data.append("photo", file, "photo.jpg"));
      notice("Opening your pull request…");
      const response = await fetch("/api/contributions", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not submit. Your draft is saved.");
      const link = $<HTMLAnchorElement>("result");
      link.href = result.url;
      link.hidden = false;
      setReviewVisible(false);
      notice("Submitted for review.");
      await del(draft.id, store);
      history.replaceState(null, "", "/contribute");
    });
  if (resumeId && saved) {
    history.replaceState(null, "", draftUrl(saved));
    showReview();
  }
}
void init().catch((error) => notice(message(error)));
