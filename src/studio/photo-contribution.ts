import type { StudioState } from "./app";
import { contributorsSchema, type Contributor } from "../content/schemas";
import { githubRecognitionHeaders } from "./backends/github";
import { collections, entryTitle } from "./core/collections";
import { setEditorDirty } from "./core/dirty-state";
import type { RepositoryEntry } from "./core/repository";
import { photoPermissionChoices } from "./photo-licenses";
import { preparePhoto, recognitionImage } from "./photo-files";
import {
  nearbyParks,
  photoChangeSet,
  photoTargets,
  photoTargetKey,
  type PhotoContribution,
} from "./photos";

type PendingPhoto = PhotoContribution & {
  name: string;
  preview: string;
  nearby: ReturnType<typeof nearbyParks>;
  locationMessage: string;
};

function element<K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, className?: string) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text: string, action: () => void, className = "secondary") {
  const node = element("button", text, className);
  node.type = "button";
  node.onclick = action;
  return node;
}

// Native searchable choices work with touch and keyboard without loading a UI framework.
function entityPicker(
  label: string,
  entries: RepositoryEntry[],
  selectedId: string,
  onChange: (id: string) => void,
  key = (entry: RepositoryEntry) => String(entry.data.id),
) {
  const wrapper = element("label");
  const input = element("input");
  input.type = "search";
  input.placeholder = `Search ${label.toLowerCase()}…`;
  input.autocomplete = "off";
  const list = element("datalist");
  list.id = `photo-choice-${crypto.randomUUID()}`;
  input.setAttribute("list", list.id);
  const names = entries.map((entry) => {
    const title = entryTitle(collections[entry.collection], entry.data);
    const address = entry.data.address as { locality?: string; countryCode?: string } | undefined;
    const detail =
      entry.collection === "parks"
        ? label === "Subject"
          ? "General park photo"
          : [address?.locality, address?.countryCode].filter(Boolean).join(", ")
        : collections[entry.collection].singularLabel;
    return { id: key(entry), text: [title, detail].filter(Boolean).join(" · ") };
  });
  const counts = new Map<string, number>();
  for (const entry of names) counts.set(entry.text, (counts.get(entry.text) ?? 0) + 1);
  for (const entry of names) if (counts.get(entry.text)! > 1) entry.text += ` · ${entry.id}`;
  input.value = names.find((entry) => entry.id === selectedId)?.text ?? "";
  const options = () => {
    const query = input.value.toLowerCase();
    const matches = names.filter((entry) => entry.text.toLowerCase().includes(query)).slice(0, 30);
    list.replaceChildren(
      ...matches.map((entry) => {
        const option = element("option");
        option.value = entry.text;
        return option;
      }),
    );
  };
  input.oninput = () => {
    onChange(names.find((entry) => entry.text === input.value)?.id ?? "");
    options();
  };
  options();
  wrapper.append(element("span", label), input, list);
  return wrapper;
}

export function openPhotoContribution(
  state: StudioState,
  onSaved: () => Promise<void>,
  onClose: () => void = () => {},
  defaultContributor?: Contributor,
  options?: {
    beforeSave?: (photos: PhotoContribution[]) => Promise<void>;
    onLocations?: () => void;
  },
) {
  const dialog = element("dialog", undefined, "photo-contribution");
  dialog.setAttribute("aria-labelledby", "photo-heading");
  const form = element("form");
  const header = element("header", undefined, "photo-header");
  const heading = element("h2", "Contribute photos");
  heading.id = "photo-heading";
  let photos: PendingPhoto[] = [];
  let busy = false;
  let committed = false;
  const parks = state.entries.filter((entry) => entry.collection === "parks");
  const licenses = state.entries.filter(
    (entry) => entry.collection === "licenses" && !entry.data.draft,
  );
  const status = element("p", "Choose photos to get started.", "photo-status");
  status.setAttribute("role", "status");
  const cards = element("div", undefined, "photo-cards");
  const controls = element("fieldset", undefined, "photo-controls");
  const upload = element("input");
  upload.type = "file";
  upload.multiple = true;
  upload.accept = "image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif,.heic,.heif";
  const uploadLabel = element("label", "Choose photos");
  uploadLabel.append(upload);
  const credit = element("input");
  credit.required = true;
  credit.maxLength = 240;
  credit.autocomplete = "name";
  const creditLabel = element("label", "Photographer / credit");
  creditLabel.append(credit);
  const contributors = new Map(
    state.entries
      .filter((entry) => entry.collection === "contributors")
      .flatMap((entry) => {
        const parsed = contributorsSchema.safeParse(entry.data);
        return parsed.success ? [[parsed.data.id, parsed.data] as const] : [];
      }),
  );
  if (defaultContributor && !contributors.has(defaultContributor.id))
    contributors.set(defaultContributor.id, defaultContributor);
  const contributor = element("select");
  contributor.append(new Option("Enter credit manually", ""));
  for (const profile of contributors.values())
    contributor.append(new Option(profile.name, profile.id));
  contributor.value = defaultContributor?.id ?? "";
  const contributorLabel = element("label", "Credit contributor");
  contributorLabel.hidden = !contributors.size;
  contributorLabel.append(contributor);
  const profileLink = element("a");
  profileLink.target = "_blank";
  profileLink.rel = "noopener noreferrer";
  const updateCredit = () => {
    const profile = contributors.get(contributor.value);
    creditLabel.hidden = !!profile;
    credit.required = !profile;
    profileLink.hidden = !profile;
    if (profile) {
      profileLink.textContent = `Photos credited to ${profile.name}`;
      profileLink.href = profile.url;
    }
  };
  contributor.onchange = updateCredit;
  updateCredit();
  const { featured, others } = photoPermissionChoices(licenses);
  const licenseGroup = `photo-license-${crypto.randomUUID()}`;
  const licenseChoice = element("fieldset", undefined, "photo-licenses");
  const licenseOptions = element("div", undefined, "photo-license-options");
  const otherLicenses = element("div", undefined, "photo-license-options");
  otherLicenses.hidden = featured.length > 0;
  const licenseLink = element("a", "Read this license");
  licenseLink.target = "_blank";
  licenseLink.rel = "noopener noreferrer";
  licenseLink.hidden = true;
  const selectedLicense = () =>
    licenseChoice.querySelector<HTMLInputElement>('input[type="radio"]:checked')?.value ?? "";
  const updateLicenseLink = () => {
    const entry = licenses.find((entry) => entry.data.id === selectedLicense());
    const url = entry?.data.canonicalUrl;
    const name = entry?.data.shortName ?? entry?.data.name;
    licenseLink.hidden = !entry || typeof url !== "string" || !/^https?:\/\//.test(String(url));
    if (!licenseLink.hidden && typeof name === "string") {
      licenseLink.href = String(url);
      licenseLink.textContent = `Read ${name}`;
    }
  };
  const licenseOption = (entry: RepositoryEntry, text: string, required = false) => {
    const input = element("input");
    input.type = "radio";
    input.name = licenseGroup;
    input.value = String(entry.data.id);
    input.required = required;
    input.onchange = updateLicenseLink;
    const label = element("label", undefined, "photo-license-option");
    label.append(input, element("span", text));
    return label;
  };
  featured.forEach(({ entry, summary }, index) =>
    licenseOptions.append(licenseOption(entry, summary, index === 0)),
  );
  otherLicenses.append(element("p", "Specific licenses", "field-help"));
  for (const entry of others)
    otherLicenses.append(
      licenseOption(entry, String(entry.data.shortName ?? entry.data.name), featured.length === 0),
    );
  const showAllLicenses = button("Show all license options", () => {
    otherLicenses.hidden = false;
    showAllLicenses.hidden = true;
  });
  showAllLicenses.hidden = !others.length || !featured.length;
  licenseChoice.append(
    element("legend", "What can people do with these photos?"),
    element("p", "Your name is shown with every photo.", "field-help"),
    licenseOptions,
    showAllLicenses,
    otherLicenses,
    licenseLink,
  );
  const rights = element("input");
  rights.type = "checkbox";
  rights.required = true;
  const rightsLabel = element("label", undefined, "photo-rights");
  rightsLabel.append(rights, document.createTextNode("I can share these photos this way."));
  const save = element("button", "Save photos");
  save.type = "submit";
  const footer = element("footer", undefined, "photo-footer");

  const close = () => {
    if (busy) return;
    if (!committed && photos.length && !window.confirm("Discard these unsaved photos?")) return;
    dialog.close();
  };
  header.append(heading, button("Close", close));
  controls.append(
    uploadLabel,
    element(
      "p",
      "Up to 20 photos. Location suggests nearby parks; you can always search. Photos are resized to JPEG before saving.",
      "field-help",
    ),
    contributorLabel,
    profileLink,
    creditLabel,
    licenseChoice,
    rightsLabel,
  );
  footer.append(status, save);
  form.append(header, controls, cards, footer);
  const done = element("section", undefined, "photo-done");
  done.hidden = true;
  const doneHeading = element("h2", "Photos saved");
  doneHeading.id = "photo-done-heading";
  const doneSummary = element("p", undefined, "photo-done-summary");
  doneSummary.setAttribute("role", "status");
  const doneNote = element("p", undefined, "field-help");
  doneNote.hidden = true;
  const doneActions = element("div", undefined, "field-actions");
  const contributeMore = button(
    "Contribute more photos",
    () => {
      committed = false;
      rights.checked = false;
      status.textContent = "Choose photos to get started.";
      done.hidden = true;
      form.hidden = false;
      dialog.setAttribute("aria-labelledby", "photo-heading");
      setBusy(false);
      upload.focus();
    },
    "",
  );
  doneActions.append(contributeMore);
  if (options?.onLocations)
    doneActions.append(
      button("Add missing locations", () => {
        options.onLocations?.();
        dialog.close();
      }),
    );
  doneActions.append(button("Done", close));
  done.append(
    element("p", "OADB", "eyebrow"),
    doneHeading,
    doneSummary,
    element("p", "Saved to the repository."),
    doneNote,
    doneActions,
  );
  dialog.append(form, done);
  const showComplete = (count: number, note: string) => {
    photos.forEach((photo) => URL.revokeObjectURL(photo.preview));
    photos = [];
    doneSummary.textContent = `${count} photo${count === 1 ? "" : "s"} committed.`;
    doneNote.hidden = !note;
    doneNote.textContent = note;
    form.hidden = true;
    done.hidden = false;
    dialog.setAttribute("aria-labelledby", "photo-done-heading");
    contributeMore.focus();
  };
  document.body.append(dialog);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener("close", () => {
    photos.forEach((photo) => URL.revokeObjectURL(photo.preview));
    setEditorDirty(false);
    dialog.remove();
    onClose();
  });
  const updateSave = () => {
    save.disabled =
      busy ||
      committed ||
      !photos.length ||
      photos.some((photo) => !photo.parkId || !photo.targetKey);
    save.textContent = committed
      ? "Photos saved"
      : `Save ${photos.length || ""} photo${photos.length === 1 ? "" : "s"}`;
  };
  const setBusy = (value: boolean) => {
    busy = value;
    controls.disabled = value || committed;
    cards.querySelectorAll<HTMLFieldSetElement>("fieldset").forEach((node) => {
      node.disabled = value || committed;
    });
    header.querySelector("button")!.disabled = value;
    updateSave();
  };
  const setPark = (photo: PendingPhoto, parkId: string) => {
    photo.parkId = parkId;
    photo.targetKey = parkId ? `parks:${parkId}` : "";
  };

  function renderCards() {
    cards.replaceChildren();
    for (const photo of photos) {
      const card = element("fieldset", undefined, "photo-card");
      card.append(element("legend", photo.name));
      const img = element("img");
      img.src = photo.preview;
      img.alt = `Preview of ${photo.name}`;
      const preview = element("div", undefined, "photo-preview");
      preview.append(
        img,
        button("Remove", () => {
          URL.revokeObjectURL(photo.preview);
          photos = photos.filter((candidate) => candidate !== photo);
          setEditorDirty(photos.length > 0);
          renderCards();
        }),
      );
      const fields = element("div", undefined, "photo-fields");
      const subject = element("div");
      const suggestion = element("div", undefined, "photo-suggestion");
      suggestion.setAttribute("role", "status");
      const identify = button("Suggest subject with AI", () => {
        void recognize();
      });
      const samePark = button("Use this park for all photos", () => {
        photos.forEach((candidate) => setPark(candidate, photo.parkId));
        renderCards();
      });
      const renderSubject = () => {
        subject.replaceChildren();
        const targets = photoTargets(state.entries, photo.parkId);
        if (photo.parkId)
          subject.append(
            entityPicker(
              "Subject",
              targets,
              photo.targetKey,
              (key) => {
                photo.targetKey = key;
                updateSave();
              },
              photoTargetKey,
            ),
          );
        identify.disabled = !photo.parkId;
        samePark.disabled = !photo.parkId;
        updateSave();
      };
      const parkPicker = entityPicker("Park", parks, photo.parkId, (id) => {
        setPark(photo, id);
        suggestion.replaceChildren();
        renderSubject();
      });
      fields.append(element("p", photo.locationMessage, "field-help"));
      if (photo.nearby.length) {
        const nearby = element("div", undefined, "photo-nearby");
        for (const { entry, distanceKm } of photo.nearby)
          nearby.append(
            button(`${entry.data.name} · ${distanceKm.toFixed(1)} km`, () => {
              setPark(photo, String(entry.data.id));
              renderCards();
            }),
          );
        fields.append(nearby);
      }
      const caption = element("input");
      caption.maxLength = 500;
      caption.value = photo.description;
      caption.oninput = () => {
        photo.description = caption.value;
      };
      const captionLabel = element("label", "Caption (optional)");
      captionLabel.append(caption);
      fields.append(
        parkPicker,
        samePark,
        subject,
        identify,
        element(
          "p",
          "AI sends this photo and the selected park’s inventory to OpenAI. Review its suggestion before saving.",
          "field-help",
        ),
        suggestion,
        captionLabel,
      );
      card.append(preview, fields);
      cards.append(card);
      renderSubject();

      async function recognize() {
        setBusy(true);
        suggestion.replaceChildren(element("p", "Looking for a matching subject…"));
        try {
          const park = parks.find((entry) => entry.data.id === photo.parkId)!;
          const targets = photoTargets(state.entries, photo.parkId);
          const response = await fetch("/admin/api/identify-photo", {
            method: "POST",
            headers: { "content-type": "application/json", ...githubRecognitionHeaders() },
            body: JSON.stringify({
              image: await recognitionImage(photo.file),
              park: String(park.data.name),
              candidates: targets.map((entry) => ({
                id: photoTargetKey(entry),
                name: entryTitle(collections[entry.collection], entry.data),
                kind: entry.collection,
              })),
            }),
            signal: AbortSignal.timeout(60_000),
          });
          const result = (await response.json()) as {
            targetKey?: string | null;
            reason?: string;
            error?: string;
          };
          if (!response.ok)
            throw new Error(
              result.error ?? "Recognition is unavailable. Choose the subject manually.",
            );
          const match = targets.find((entry) => photoTargetKey(entry) === result.targetKey);
          suggestion.replaceChildren(
            element(
              "p",
              match
                ? `Suggested: ${entryTitle(collections[match.collection], match.data)}`
                : "No confident match. Choose the subject manually.",
            ),
          );
          if (result.reason) suggestion.append(element("p", result.reason));
          if (match)
            suggestion.append(
              button("Use suggestion", () => {
                photo.targetKey = photoTargetKey(match);
                renderSubject();
                suggestion.replaceChildren(
                  element("p", "Suggestion applied. Review the subject before saving."),
                );
              }),
            );
        } catch (error) {
          suggestion.replaceChildren(
            element(
              "p",
              error instanceof Error
                ? error.message
                : "Recognition failed. Choose the subject manually.",
            ),
          );
        } finally {
          setBusy(false);
        }
      }
    }
    updateSave();
  }

  upload.onchange = async () => {
    const files = [...(upload.files ?? [])];
    upload.value = "";
    if (files.length + photos.length > 20) {
      status.textContent = "Choose up to 20 photos per batch.";
      return;
    }
    setBusy(true);
    const errors: string[] = [];
    for (const [index, file] of files.entries()) {
      status.textContent = `Preparing ${index + 1} of ${files.length}: ${file.name}`;
      try {
        const prepared = await preparePhoto(file);
        const nearby = prepared.location ? nearbyParks(state.entries, prepared.location) : [];
        const parkId = nearby.length ? String(nearby[0].entry.data.id) : "";
        photos.push({
          id: crypto.randomUUID(),
          file: prepared.file,
          name: file.name,
          preview: URL.createObjectURL(prepared.file),
          parkId,
          targetKey: parkId ? `parks:${parkId}` : "",
          description: "",
          nearby,
          locationMessage: !prepared.location
            ? "No location metadata. Search for the park."
            : nearby.length
              ? "Nearby parks from this photo’s location. Check the suggested park."
              : "No park found within 25 km. Search for the park.",
        });
        setEditorDirty(true);
      } catch (error) {
        errors.push(
          `${file.name}: ${error instanceof Error ? error.message : "Could not prepare this photo."}`,
        );
      }
    }
    renderCards();
    setBusy(false);
    status.textContent = errors.length
      ? errors.join("\n")
      : `${photos.length} photos ready. Review their parks and subjects.`;
  };
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (save.disabled || !form.reportValidity()) return;
    setBusy(true);
    status.textContent = "Saving photos and their assignments…";
    try {
      await options?.beforeSave?.(photos);
      const changes = await photoChangeSet(
        state,
        photos,
        contributors.get(contributor.value) ?? credit.value,
        selectedLicense(),
      );
      await state.backend.commit(changes);
      committed = true;
      setEditorDirty(false);
      const count = photos.length;
      let note = "";
      try {
        await onSaved();
      } catch {
        note = "Reconnect Studio to refresh the list; the photos are already saved.";
      }
      showComplete(count, note);
    } catch (error) {
      status.textContent =
        error instanceof Error ? error.message : "Could not save. Your photos are still here.";
    } finally {
      setBusy(false);
    }
  };
  updateSave();
  dialog.showModal();
  upload.focus();
}
