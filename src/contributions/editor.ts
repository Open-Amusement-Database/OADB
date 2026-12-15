import { createStore, del, entries, get, update } from "idb-keyval";
import {
  maxPhotos,
  maxPhotoBytes,
  pinLabel,
  pinKeys,
  type PinKey,
  suggestion,
  structuredEdits,
  type Point,
  type Suggestion,
} from "./model";
import { getUser, onAuthChange, type User } from "@netlify/identity";
import { contributorProfile, type Profile } from "./profile-client";
import { solveChallenge } from "./challenge";
import { checkProposal, proposalFromHash } from "./proposal";
import { loadCatalog } from "./catalog";
import { describePatch } from "./patch";
import { setupVisit } from "./visit";
import { editPin, type DraftPin } from "./pins";

interface Draft {
  id: string;
  collection: Suggestion["collection"];
  subjectId: string;
  subjectName: string;
  question?: string;
  visiting?: boolean;
  media?: boolean;
  addManufacturerId?: string;
  pins?: Partial<Record<PinKey, DraftPin>>;
  // Drafts from the original single-pin editor.
  originalPin?: Point | null;
  change?: string;
  name: string;
  lat?: string;
  lng?: string;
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
  const incoming = proposalFromHash(location.hash);
  const resumeId = query.get("review");
  const requestedId = resumeId || query.get("draft");
  if (incoming && requestedId)
    throw new Error("Open the suggestion separately from your saved draft.");
  const saved = requestedId ? await get<Draft>(requestedId, store) : undefined;
  if (resumeId && !saved) notice("This draft is no longer saved in this browser.");
  const collection =
    resumeId && saved ? saved.collection : query.has("parks") ? "parks" : "attractions";
  const subjectId = resumeId ? saved?.subjectId : query.get(collection);
  if (!subjectId) {
    $("hub").hidden = false;
    const more = document.getElementById("more-questions");
    if (more) {
      more.onclick = () => {
        const remaining = Array.from(
          $("question-list").querySelectorAll<HTMLElement>("li[hidden]"),
        );
        const batch = remaining.slice(0, Number(more.dataset.batch));
        for (const row of batch) row.hidden = false;
        more.hidden = batch.length === remaining.length;
        batch[0]?.querySelector("a")?.focus({ preventScroll: true });
      };
    }
    setupVisit(query.get("visit"));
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
  const catalog = await loadCatalog();
  if (incoming) {
    if (incoming.collection !== collection || incoming.subjectId !== subjectId)
      throw new Error("This suggestion is for a different record.");
    checkProposal(catalog, incoming);
  }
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
    visiting: query.has("visit"),
    name: incoming?.correctedName ?? "",
    change: incoming?.change,
    addManufacturerId: incoming?.addManufacturerId,
    evidence: incoming?.evidence ?? "",
    owns: false,
    photos: [],
    revision: 0,
  };
  const hasText = !!(draft.change || draft.name || draft.addManufacturerId);
  const hasPins = !!(
    incoming?.location ||
    incoming?.entranceLocation ||
    incoming?.exitLocation ||
    draft.lat ||
    Object.values(draft.pins ?? {}).some((p) => p.lat || p.lng)
  );
  // Older drafts and agent proposals can contain both kinds of change. Keep those together for review.
  const media =
    !hasText &&
    (draft.visiting || query.has("media") || draft.media || draft.photos.length > 0 || hasPins);
  draft.media = media;
  $("modes").hidden = false;
  let target = "/contribute?" + new URLSearchParams({ [collection]: subjectId });
  const question = saved ? saved.question : query.get("question");
  if (question && !incoming) {
    const href = target + "&question=" + encodeURIComponent(question);
    // Only display a published prompt belonging to this subject, including on draft restore.
    const prompt = Array.from(document.querySelectorAll<HTMLElement>("[data-question]")).find(
      (item) => item.dataset.question === href,
    );
    if (prompt) {
      target = href;
      draft.question = question;
      $("answering").append(prompt);
      $("answering").hidden = false;
    }
  }
  $<HTMLAnchorElement>("suggest-mode").href = target;
  $<HTMLAnchorElement>("media-mode").href = target + "&media";
  $(media ? "media-mode" : "suggest-mode").setAttribute("aria-current", "page");
  $("written").hidden = media;
  $("photos").hidden = !media && !draft.photos.length;
  $("locations").hidden = !media && !hasPins;
  $("media-notice").hidden = !media;
  if (media) $("evidence-hint").textContent = "(required for locations)";
  const change = $<HTMLTextAreaElement>("change");
  change.value = draft.change ?? "";
  let profile: Profile | null = null;
  const updateSubmit = (user: User | null) => {
    const credit = profile?.credit;
    $("submit").textContent = credit
      ? "Submit for review"
      : user
        ? "Choose public name"
        : "Sign in to submit";
    $(media ? "media-credit" : "credit-label").textContent = credit
      ? "Public credit: " + credit + (profile?.githubId ? " · GitHub #" + profile.githubId : "")
      : "";
    if (media)
      $("preview").textContent = credit ? "Submit photos & locations" : $("submit").textContent;
    else
      $("preview").textContent =
        credit || !change.value.trim()
          ? "Review suggestion"
          : user
            ? "Choose public name"
            : "Sign in to review";
  };
  const pending = $<HTMLSelectElement>("pending");
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  let loadedFor: string | undefined;
  async function loadPending(user: User | null) {
    if (!media || !park || loadedFor === user?.id) return;
    loadedFor = user?.id;
    $("grouping").hidden = true;
    $("grouping-status").textContent = "";
    pending.replaceChildren();
    if (!user) return;
    const params = new URLSearchParams({ parkId: park.id, timeZone });
    try {
      const response = await fetch("/api/contributions/history?" + params, { cache: "no-store" });
      if (!response.ok) throw new Error();
      const options: { key: string; number: number; subject: string; count: number }[] =
        await response.json();
      if (loadedFor !== user.id || !options.length) return;
      $("append-label").textContent = "Add to today’s pending contribution at " + park.name;
      for (const option of options) {
        const description =
          "#" +
          option.number +
          " · " +
          option.subject +
          (option.count > 1 ? " and " + (option.count - 1) + " more" : "");
        pending.add(
          new Option(description, option.key, false, String(option.number) === query.get("batch")),
        );
      }
      pending.hidden = options.length === 1;
      $("append-detail").textContent = pending.hidden ? pending.options[0].text : "";
      input("append").checked =
        !query.has("batch") || options.some((o) => String(o.number) === query.get("batch"));
      input("append").onchange = () => {
        pending.disabled = !input("append").checked;
      };
      pending.disabled = !input("append").checked;
      $("grouping").hidden = false;
    } catch {
      if (loadedFor === user.id)
        $("grouping-status").textContent =
          "Couldn’t check for pending contributions. This will be submitted separately.";
    }
  }
  let account = await getUser();
  async function showAccount(user: User | null) {
    account = user;
    profile = null;
    void loadPending(user);
    if (user) {
      const loaded = await contributorProfile().catch(() => null);
      if (account !== user) return;
      profile = loaded;
    }
    updateSubmit(user);
  }
  onAuthChange((_, user) => void showAccount(user));
  await showAccount(account);
  change.oninput = () => updateSubmit(account);

  $("page-title").textContent = "Contribute to " + subject.name;
  $("context").textContent = "parkId" in subject ? (park?.name ?? "") : "Park";
  change.placeholder =
    collection === "parks"
      ? "Describe a missing ride, a new opening date, or anything else we should update."
      : "Tell us about the manufacturer, a height restriction, an opening date, or any other detail.";
  const proposedName = draft.name;
  if (proposedName) {
    $("rename-field").hidden = false;
    $("proposed-name").textContent = proposedName;
    input("rename").checked = true;
  }
  input("owns").checked = draft.owns;
  $<HTMLTextAreaElement>("evidence").value = draft.evidence;
  const manufacturer = catalog.organizations.find((o) => o.id === draft.addManufacturerId);
  if (draft.addManufacturerId && !manufacturer)
    throw new Error("This manufacturer is unavailable.");
  if (manufacturer) {
    $("manufacturer-field").hidden = false;
    $("manufacturer-name").textContent = manufacturer.name;
    input("manufacturer").checked = true;
  }
  const editor = $<HTMLFormElement>("editor");
  const review = $("review");
  if (media && park) {
    const back = $<HTMLAnchorElement>("park-return");
    back.textContent = "← More at " + park.name;
    back.href = "/contribute?visit=" + encodeURIComponent(park.id);
    back.hidden = !draft.visiting;
  }
  if (media) editor.prepend($("photos"));
  let dirty = false;
  let busy = false;
  let prepared: Suggestion | undefined;
  const dirtyDraft = () => {
    dirty = true;
  };
  editor.addEventListener("input", dirtyDraft);
  window.addEventListener("beforeunload", (event) => {
    if (dirty) event.preventDefault();
  });
  editor.hidden = false;
  if (incoming) notice("Check the suggested edits and sources before submitting.");
  if (saved) notice("Restored your draft from this device.");
  if (requestedId && !saved)
    notice("That draft is no longer on this device. You can start a new suggestion.");

  function readFields() {
    draft.change = change.value.trim() || undefined;
    draft.name = input("rename").checked ? proposedName : "";
    draft.owns = input("owns").checked;
    draft.evidence = $<HTMLTextAreaElement>("evidence").value.trim();
    draft.addManufacturerId = input("manufacturer").checked ? manufacturer?.id : undefined;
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
    signIn.href = accountUrl;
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
  draft.pins ??= {
    pin: {
      from: draft.originalPin === undefined ? originalPin : draft.originalPin,
      lat: draft.lat ?? "",
      lng: draft.lng ?? "",
    },
  };
  if ("parkId" in subject) {
    draft.pins.ridePin ??= { from: subject.location ?? null, lat: "", lng: "" };
    draft.pins.exitPin ??= { from: subject.exitLocation ?? null, lat: "", lng: "" };
  }
  if (incoming) {
    const points = {
      pin: collection === "parks" ? incoming.location : incoming.entranceLocation,
      ridePin: incoming.location,
      exitPin: incoming.exitLocation,
    };
    for (const key of pinKeys) {
      const pin = draft.pins[key];
      const p = points[key];
      if (pin && p) {
        pin.lat = String(p.lat);
        pin.lng = String(p.lng);
      }
    }
  }
  const pinEditors = pinKeys.flatMap((key) => {
    const pin = draft.pins![key];
    return pin ? [{ key, read: editPin(key, collection, pin, park?.geo, dirtyDraft) }] : [];
  });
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
  const accountUrl = "/account?draft=" + encodeURIComponent(draft.id);
  if (saved) signIn.href = accountUrl;
  function setReviewVisible(visible: boolean) {
    review.hidden = !visible;
    $("modes").hidden = visible;
  }
  const prepare = () => {
    const result = suggestion.safeParse({
      draftId: draft.id,
      collection,
      subjectId,
      file: subject.path
        .split("/")
        .pop()!
        .replace(/\.json$/, ""),
      change: draft.change,
      manufacturer:
        draft.addManufacturerId && manufacturer
          ? {
              id: manufacturer.id,
              file: manufacturer.path
                .split("/")
                .pop()!
                .replace(/\.json$/, ""),
            }
          : undefined,
      evidence: draft.evidence,
      ownsPhotos: draft.owns,
      name:
        draft.name && draft.name !== draft.subjectName
          ? { from: draft.subjectName, to: draft.name }
          : undefined,
      ...Object.fromEntries(pinEditors.map(({ key, read }) => [key, read()])),
      photoCaptions: draft.photos.map((photo) => photo.caption),
    });
    if (!result.success) throw new Error(result.error.issues[0].message);
    return result.data;
  };
  const matches = $("featured-matches");
  const submitButton = $<HTMLButtonElement>("submit");
  function resetChoices() {
    matches.replaceChildren();
    submitButton.disabled = false;
    $("as-written").hidden = true;
  }
  function matchFeatured(
    value: Suggestion,
    choices: { from: string[] | null; matches: { mention: string; id: string | null }[] },
  ) {
    const rides = catalog.attractions
      .filter((r) => r.parkId === subjectId && !r.draft)
      .sort((a, b) => a.name.localeCompare(b.name));
    const selects = choices.matches.map(({ mention, id }) => {
      const label = document.createElement("label");
      label.className = "block";
      const select = document.createElement("select");
      select.className = "input-field mt-1 w-full";
      select.add(new Option("Choose an attraction…", ""));
      for (const ride of rides) select.add(new Option(ride.name, ride.id));
      select.value = id ?? "";
      select.onchange = refresh;
      label.append(mention, select);
      matches.append(label);
      return select;
    });
    function refresh() {
      const ids = selects.map((s) => s.value);
      const result = suggestion.safeParse({
        ...value,
        originalText: value.change,
        change: undefined,
        patches: [{ path: "/featuredAttractionIds", from: choices.from, value: ids }],
      });
      $("extraction-status").textContent = ids.includes("")
        ? "Match each name to an attraction at this park to replace the featured list."
        : new Set(ids).size < ids.length
          ? "Choose each attraction only once."
          : result.success
            ? "Check the names and order before replacing the featured list."
            : "This list is already featured. Choose a different selection or order.";
      submitButton.disabled = !result.success;
      showReview(result.success ? result.data : value);
    }
    refresh();
  }
  async function reviewSuggestion(value: Suggestion, resume = false) {
    resetChoices();
    const status = $("extraction-status");
    status.textContent = "";
    if (!value.change) return showReview(value);
    if (!profile?.credit || (await getUser())?.id !== account?.id) {
      if (!resume) location.assign(accountUrl);
      return;
    }
    notice("Preparing your suggested edits…");
    try {
      const response = await fetch("/api/contributions/structure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collection, subjectId, change: value.change }),
      });
      if (!response.ok) throw new Error();
      const result = await response.json();
      const edits = structuredEdits.parse(result.edits);
      if ((edits.name && value.name) || (edits.manufacturer && value.manufacturer))
        throw new Error();
      if (!Object.keys(edits).length && !result.featuredChoices) {
        status.textContent =
          "No automatic edits matched. This will open a draft pull request with your text for an editor.";
        return showReview(value);
      }
      $("as-written").hidden = false;
      $("as-written").onclick = () => {
        resetChoices();
        status.textContent = "This will open a draft pull request with your text for an editor.";
        showReview(value);
      };
      if (result.featuredChoices) return matchFeatured(value, result.featuredChoices);
      const merged = suggestion.parse({
        ...value,
        ...edits,
        ...(result.needsEditor === false ? { originalText: value.change, change: undefined } : {}),
      });
      status.textContent = merged.change
        ? "Check the AI edits below. An editor will handle the remaining changes."
        : "Check the AI edits against your original suggestion.";
      showReview(merged);
    } catch {
      resetChoices();
      status.textContent =
        "AI edits are unavailable. You can still send your original suggestion to an editor.";
      showReview(value);
    }
  }
  function showReview(value: Suggestion) {
    prepared = value;
    const coords = (p: Point) => p.lat + ", " + p.lng;
    const maker = catalog.organizations.find((o) => o.id === value.manufacturer?.id);
    const rows = [
      ...(prepared.originalText ? ["Your suggestion: " + prepared.originalText] : []),
      ...(prepared.minimumHeight
        ? [
            "Minimum height: " +
              (prepared.minimumHeight.from === null
                ? "unrecorded"
                : prepared.minimumHeight.from + " cm") +
              " → " +
              prepared.minimumHeight.to +
              " cm",
          ]
        : []),
      ...(prepared.change ? ["Suggested change: " + prepared.change] : []),
      ...(prepared.patches ?? []).map((patch) =>
        describePatch(patch, (id) => catalog.attractions.find((ride) => ride.id === id)?.name),
      ),
      ...(prepared.manufacturer
        ? [
            "Add manufacturer: " +
              (maker?.name ?? prepared.manufacturer.id) +
              " (" +
              prepared.manufacturer.id +
              ")",
          ]
        : []),
      ...(prepared.name ? ["Name: " + prepared.name.from + " → " + prepared.name.to] : []),
      ...pinKeys.flatMap((key) => {
        const pin = value[key];
        return pin
          ? [
              pinLabel(collection, key) +
                ": " +
                (pin.from ? coords(pin.from) : "unrecorded") +
                " → " +
                coords(pin.to),
            ]
          : [];
      }),
      ...(prepared.evidence ? ["Evidence: " + prepared.evidence] : []),
      ...(draft.photos.length ? [draft.photos.length + " photos · CC BY 4.0"] : []),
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
  }
  editor.onsubmit = (event) => {
    event.preventDefault();
    void run(async () => {
      await save();
      const value = prepare();
      if (media) await submit(value);
      else await reviewSuggestion(value);
    });
  };
  $("edit").onclick = () => {
    setReviewVisible(false);
    editor.hidden = false;
    notice("");
  };
  $("submit").onclick = () =>
    void run(async () => {
      if (prepared) await submit(prepared);
    });
  async function submit(value: Suggestion) {
    if (!profile?.credit || (await getUser())?.id !== account?.id) {
      location.assign(accountUrl);
      return;
    }
    const append = media && !$("grouping").hidden && input("append").checked ? pending.value : "";
    notice("Checking your contributor account…");
    const state = await fetch("/api/contributions", { cache: "no-store" });
    if (!state.ok || !state.headers.get("content-type")?.includes("application/json"))
      throw new Error("Contributor submissions are unavailable. Your draft is saved.");
    const data = new FormData();
    data.set("suggestion", JSON.stringify(value));
    data.set("displayedCredit", profile.credit);
    data.set("displayedGitHub", String(profile?.githubId ?? ""));
    if (append) {
      data.set("appendTo", append);
      data.set("timeZone", timeZone);
    }
    const { challenge } = await state.json();
    if (challenge) data.set("challenge", await solveChallenge(challenge));
    draft.photos.forEach(({ file }) => data.append("photo", file, "photo.jpg"));
    notice(append ? "Adding to your contribution…" : "Opening your pull request…");
    const response = await fetch("/api/contributions", { method: "POST", body: data });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not submit. Your draft is saved.");
    const link = $<HTMLAnchorElement>("result");
    link.href = result.url;
    $("history-link").hidden = false;
    link.hidden = false;
    setReviewVisible(false);
    editor.hidden = true;
    signIn.href = "/account";
    if (media && park) $("park-return").hidden = false;
    notice(
      result.appended
        ? "Added to your pending contribution."
        : append && result.appended === false
          ? "Submitted separately. The earlier contribution is no longer available."
          : "Submitted for review.",
    );
    await del(draft.id, store);
    history.replaceState(null, "", "/contribute");
  }
  if (resumeId && saved) {
    history.replaceState(null, "", draftUrl(saved));
    if (!media) await run(() => reviewSuggestion(prepare(), true));
  }
}
void init().catch((error) => notice(message(error)));
