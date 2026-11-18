import { DeclarativeForm, type FieldDescriptor, type FormValues } from "declarative-forms";
import type { CollectionDefinition, RelationshipDefinition } from "../core/collections";
import { entryTitle, collections } from "../core/collections";
import type { StudioState } from "../app";
import { importCommonsImage, type CommonsImageImport } from "../commons";
import { imagesSchema, type Image } from "../../content/schemas";
import { imageAttribution } from "../../lib/image-attribution";
import { attractionLocationsField, locationFields } from "./attraction-locations";
import { historyChangesField } from "./history-changes";

type AnySchema = { _def: Record<string, any>; safeParse(value: unknown): any };

function unwrap(schema: AnySchema): { schema: AnySchema; optional: boolean } {
  let optional = false;
  while (
    ["ZodOptional", "ZodNullable", "ZodDefault", "ZodEffects"].includes(schema._def.typeName)
  ) {
    optional ||= schema._def.typeName !== "ZodEffects";
    schema = (schema._def.innerType ?? schema._def.schema) as AnySchema;
  }
  return { schema, optional };
}

function shapeOf(schema: AnySchema): Record<string, AnySchema> {
  const current = unwrap(schema).schema;
  if (["ZodUnion", "ZodDiscriminatedUnion"].includes(current._def.typeName)) {
    const options = [...current._def.options.values()] as AnySchema[];
    return Object.assign({}, ...options.map((option) => shapeOf(option)));
  }
  return typeof current._def.shape === "function"
    ? current._def.shape()
    : (current._def.shape ?? {});
}

function unionOptions(schema: AnySchema): AnySchema[] {
  const current = unwrap(schema).schema;
  if (current._def.typeName === "ZodDiscriminatedUnion")
    return [...current._def.options.values()] as AnySchema[];
  if (current._def.typeName === "ZodUnion")
    return (current._def.options as AnySchema[]).flatMap(unionOptions);
  return current._def.typeName === "ZodObject" ? [current] : [];
}

function literalObjectUnion(schema: AnySchema) {
  const current = unwrap(schema).schema;
  if (current._def.typeName !== "ZodUnion") return undefined;
  const options = current._def.options as AnySchema[];
  const literals = options.filter((option) => typeName(option) === "ZodLiteral");
  const object = options.find((option) => typeName(option) === "ZodObject");
  if (!literals.length || !object) return undefined;
  return { literals: literals.flatMap(enumValues), object: unwrap(object).schema };
}

function unionFields(
  definition: CollectionDefinition,
  state: StudioState,
  schema: AnySchema,
  initial: FormValues,
  relationPrefix: string,
) {
  const options = unionOptions(schema);
  const shapes = options.map(shapeOf);
  const fields = fieldsForShape(
    definition,
    state,
    Object.assign({}, ...shapes),
    initial,
    "",
    relationPrefix,
  );
  const discriminator =
    unwrap(schema).schema._def.discriminator ??
    ["kind", "type"].find((key) =>
      shapes.every((shape) => shape[key] && typeName(shape[key]) === "ZodLiteral"),
    );
  if (!discriminator) return fields;
  const values = options.map((option) => enumValues(shapeOf(option)[discriminator])).flat();
  const index = fields.findIndex((field) => field.name === discriminator);
  const picker: FieldDescriptor = {
    name: discriminator,
    displayName: label(discriminator),
    kind: "select",
    options: [...new Set(values)],
    defaultValue: initial[discriminator] ?? values[0],
  };
  if (index >= 0) fields[index] = picker;
  else fields.unshift(picker);
  for (const field of fields) {
    if (field.name === discriminator) continue;
    const allowed = options
      .filter((option) => shapeOf(option)[field.name.split(".")[0]])
      .flatMap((option) => enumValues(shapeOf(option)[discriminator]));
    if (allowed.length && allowed.length !== options.length)
      field.isActive = ({ data }) => allowed.includes(String(data[discriminator]));
  }
  return fields;
}

function typeName(schema: AnySchema) {
  return unwrap(schema).schema._def.typeName as string;
}
function label(name: string) {
  if (name === "enclosingParkRegionId") return "Enclosing area";
  return name
    .split(".")
    .at(-1)!
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (letter) => letter.toUpperCase());
}
function pathPattern(path: string) {
  return path.replace(/\.\d+(?=\.|$)/g, ".*");
}
function fieldTooltip(path: string) {
  if (path.endsWith("history.*.dateCandidates"))
    return "For a disputed date, leave Date empty and add at least two distinct dates with their sources.";
  switch (pathPattern(path)) {
    case "plannedClosureDate":
      return "Announced closure date (YYYY, YYYY-MM or YYYY-MM-DD). It may be the advertised final operating day; preserve the source’s wording in history. Clear it once the plan is resolved. This does not change operating status.";
    case "attractionType":
      return "Classify the main visitor experience. Interactivity does not change an exhibit into an activity. Leave unknown types empty.";
    case "showFormat":
      return "Live: performers are essential. Automated: programmed physical figures, fountains or lights. Film: a screened presentation, including effects.";
    case "venueId":
      return "Optional attraction in this park, including a theater or carousel. The venue supplies the enclosing area; its show list is derived from this reference.";
    case "presentationMode":
      return "Fixed location, roaming act, or parade. Leave unknown modes empty.";
    case "aliases":
      return "Other sourced names for the same place, including seasonal names.";
    case "themes":
      return "Optional themes; an event can have several, or none of these.";
    case "parkIds":
      return "Parks participating in this event; a programme may span several parks.";
    case "eventIds":
      return "Events this offering belongs to. Membership does not establish dates or participation in every edition.";
    case "runs.*.eventId":
      return "Optional event for this run. It must include the show's park; source show dates independently.";
    case "runs.*.venueId":
      return "Same-park attraction hosting this run. Overrides the show's location; choose a venue or an area, not both.";
    case "runs.*.enclosingParkRegionId":
      return "Same-park area for this run. Overrides the show's location. Leave both run locations empty to use the show's default.";
    case "runs.*.scheduleNote":
      return "Explain selected days or exceptions within the overall run window.";
    case "runs.*.scheduleUrl":
      return "Official programme calendar or schedule, when available.";
    case "seasonal":
      return "A seasonal place or production may return; this does not promise an annual return.";
    case "runs":
      return "Record sourced engagements, not daily showtimes. Dates may be partial or unknown; a season label is enough. Keep run dates here rather than duplicating them in history.";
    case "runs.*.status":
      return "Announced dates are plans. Confirmed dates document an observed run. Passing an announced date does not confirm that the programme took place.";
    case "contributorId":
      return "Use this contributor's current name and URL for credit, instead of attribution text.";
    case "attribution":
      return "Required when no contributor is selected. Preserve the creator's credit for imported images.";
    case "suitableHeroImage":
      return "Approve a sharp landscape photo for large hero backgrounds. Check wide and mobile crops, composition, and permission to crop. Unchecked images are excluded.";
    case "enclosingParkRegionId":
      return "Optionally choose the area within the same park that contains this region or place.";
    case "parentRideModelId":
      return "Set the broader manufacturer model family as the parent. Standard layouts, configurations, generations, and named variants are separate child ride models.";
    case "rideModel.rideModelId":
      return "Choose the most specific known model. Use the family when the variant is unknown; use a child when established. Only proven bespoke installations use the custom flag.";
    case "rideModel.customConfiguration":
      return "Enable only for a custom installation of a model family that also has standardized child models.";
    case "courses.*.name":
      return "Use the official course name from an available source where possible. Otherwise use a clear identifier such as left/right or a color-based designation.";
  }
}
function relationFor(definition: CollectionDefinition, path: string) {
  return definition.relationships.find((relation) => relation.path === pathPattern(path));
}
function enumValues(schema: AnySchema): string[] {
  const current = unwrap(schema).schema;
  if (current._def.typeName === "ZodLiteral") return [String(current._def.value)];
  return current._def.values ?? current._def.options ?? [];
}
function relationOptions(state: StudioState, relation: RelationshipDefinition, data?: FormValues) {
  const persisted = state.entries
    .filter((entry) => entry.collection === relation.collection)
    .filter(
      (entry) =>
        relation.collection !== "parkRegions" ||
        (Boolean(data?.parkId) && entry.data.parkId === data?.parkId && entry.data.id !== data?.id),
    )
    .filter((entry) => !relation.taxonomyKind || entry.data.kind === relation.taxonomyKind)
    .filter((entry) =>
      !["venueId", "runs.*.venueId"].includes(relation.path) ||
      relation.collection !== "attractions"
        ? true
        : entry.data.parkId === data?.parkId,
    )
    .map((entry) => ({
      value: String(entry.data.id),
      label: entryTitle(collections[entry.collection], entry.data),
    }));
  const pending =
    relation.collection === "images" && Array.isArray(data?.__newImages)
      ? data.__newImages.flatMap((value) => {
          if (!value || typeof value !== "object") return [];
          const image = value as Partial<PendingImageUpload>;
          const id = image.metadata?.id;
          if (typeof id !== "string") return [];
          return [
            {
              value: id,
              label: `${image.file?.name ?? String(image.metadata?.attribution ?? id)} (pending)`,
            },
          ];
        })
      : [];
  return [...persisted, ...pending]
    .filter(
      (option, index, options) =>
        options.findIndex(({ value }) => value === option.value) === index,
    )
    .sort((a, b) => String(a.label).localeCompare(String(b.label)));
}

export function stringArrayValue(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string");
  return typeof value === "string" && value ? [value] : [];
}

function relatedCreationField(
  state: StudioState,
  relation: RelationshipDefinition,
  fieldName: string,
): FieldDescriptor {
  return {
    name: `__newRelated_${fieldName.replaceAll(".", "_")}`,
    kind: "custom",
    render: (context) => {
      if (context.element.firstChild) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "secondary";
      button.textContent = `Create new ${collections[relation.collection].singularLabel.toLowerCase()}…`;
      button.onclick = () => {
        const target = collections[relation.collection];
        const initial = {
          id: crypto.randomUUID(),
          draft: true,
          ...(target.filenameField === "slug" && { slug: "" }),
        };
        const child = new DeclarativeForm({
          fields: schemaFields(target, state, initial).filter(
            (field) => !field.name.startsWith("__new"),
          ),
          confirmLabel: "Add to pending changes",
          onCancel: () => {},
          onConfirm: (values) => {
            const data = target.schema.parse(
              normalizeRecord(target.schema as AnySchema, values),
            ) as Record<string, unknown>;
            context.setValue({ collection: target.name, data });
            const id = String(data.id);
            const selector = context.form.field(fieldName);
            selector?.setValue(
              relation.multiple ? [...stringArrayValue(selector.getValue()), id] : id,
            );
            button.textContent = `✓ ${entryTitle(target, data)} will be created`;
          },
        });
        child.openInModal();
      };
      context.element.append(button);
    },
  };
}

type PendingImageUpload = {
  file: File;
  metadata: Image;
  previewUrl: string;
};

function commonsImportField(onImported?: (image: CommonsImageImport) => void): FieldDescriptor {
  return {
    name: "__commonsImage",
    displayName: "Wikimedia Commons",
    kind: "custom",
    render: (context) => {
      if (context.element.firstChild) return;
      let previewUrl: string | undefined;
      const wrapper = document.createElement("div");
      wrapper.className = "commons-import-field";
      const input = document.createElement("input");
      input.type = "url";
      input.placeholder = "https://commons.wikimedia.org/wiki/File:…";
      input.setAttribute("aria-label", "Wikimedia Commons file URL");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "secondary";
      button.textContent = "Import from Commons";
      const result = document.createElement("div");
      result.className = "commons-import-result";

      button.onclick = async () => {
        button.disabled = true;
        button.textContent = "Checking Commons…";
        result.className = "commons-import-result";
        result.textContent = "Reading image and license metadata…";
        try {
          const imported = await importCommonsImage(input.value);
          context.setValue(imported);
          for (const [name, value] of Object.entries(imported.metadata))
            context.form.field(name)?.setValue(value);
          // Commons supplies the original creator's credit, not the signed-in contributor's.
          context.form.field("contributorId")?.setValue("");
          onImported?.(imported);
          const preview = document.createElement("img");
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          previewUrl = URL.createObjectURL(imported.file);
          preview.src = previewUrl;
          preview.alt = "";
          const details = document.createElement("div");
          const title = document.createElement("strong");
          title.textContent = imported.title;
          const credit = document.createElement("span");
          credit.textContent = `${imported.metadata.attribution} · ${imported.licenseName}`;
          const dimensions = document.createElement("span");
          dimensions.textContent = `${imported.width} × ${imported.height} · ${Math.ceil(imported.file.size / 1024)} KB`;
          details.append(title, credit, dimensions);
          result.className = "commons-import-result success";
          result.replaceChildren(preview, details);
        } catch (error) {
          result.className = "commons-import-result error";
          result.textContent =
            error instanceof Error ? error.message : "Could not import the image.";
        } finally {
          button.disabled = false;
          button.textContent = "Import from Commons";
        }
      };
      wrapper.append(input, button, result);
      context.element.append(wrapper);
    },
  };
}

function imageCreationField(state: StudioState): FieldDescriptor {
  return {
    name: "__newImages",
    displayName: "Add images",
    kind: "custom",
    render: (context) => {
      if (context.element.firstChild) return;
      const pendingImages: PendingImageUpload[] = [];
      const wrapper = document.createElement("div");
      wrapper.className = "inline-image-field";
      const help = document.createElement("p");
      help.className = "field-help";
      help.textContent =
        "Upload an image or import one from Wikimedia Commons. It will be attached when this record is saved.";
      const pendingList = document.createElement("div");
      pendingList.className = "pending-images";
      const button = document.createElement("button");
      button.type = "button";
      button.className = "secondary";
      button.textContent = "Add new image…";

      const syncPending = async (primaryImageId?: string) => {
        context.setValue([...pendingImages]);
        await context.form.update(context.form.field("__newImages"), true);
        const imageIds = context.form.field("imageIds");
        const existingIds = stringArrayValue(imageIds?.getValue()).filter(
          (id) => !pendingImages.some((image) => image.metadata.id === id),
        );
        imageIds?.setValue([
          ...existingIds,
          ...pendingImages.map((image) => String(image.metadata.id)),
        ]);
        if (primaryImageId) context.form.field("primaryImageId")?.setValue(primaryImageId);
        // FieldHandle.setValue is intentionally imperative; explicitly refresh validation and
        // buttons after synchronizing the relationship selectors.
        await context.form.update(undefined, true);
        button.textContent = pendingImages.length
          ? `Add another image… (${pendingImages.length} pending)`
          : "Add new image…";
      };

      const renderPending = () => {
        pendingList.replaceChildren();
        for (const pending of pendingImages) {
          const card = document.createElement("article");
          card.className = "pending-image";
          const preview = document.createElement("img");
          preview.src = pending.previewUrl;
          preview.alt = "";
          const details = document.createElement("div");
          const title = document.createElement("strong");
          title.textContent = pending.file.name;
          const attribution = document.createElement("span");
          attribution.textContent = imageAttribution(
            pending.metadata,
            new Map(
              state.entries
                .filter((entry) => entry.collection === "contributors")
                .map((entry) => [
                  String(entry.data.id),
                  { name: String(entry.data.name), url: String(entry.data.url) },
                ]),
            ),
          ).name;
          details.append(title, attribution);
          const actions = document.createElement("div");
          actions.className = "pending-image-actions";
          const primary = document.createElement("button");
          primary.type = "button";
          primary.className = "secondary";
          const isPrimary =
            context.form.field("primaryImageId")?.getValue() === pending.metadata.id;
          primary.textContent = isPrimary ? "Primary image" : "Make primary";
          primary.disabled = isPrimary;
          primary.onclick = async () => {
            await syncPending(String(pending.metadata.id));
            renderPending();
          };
          const remove = document.createElement("button");
          remove.type = "button";
          remove.className = "danger";
          remove.textContent = "Remove";
          remove.onclick = async () => {
            const index = pendingImages.indexOf(pending);
            if (index < 0) return;
            pendingImages.splice(index, 1);
            URL.revokeObjectURL(pending.previewUrl);
            const imageIds = context.form.field("imageIds");
            imageIds?.setValue(
              stringArrayValue(imageIds.getValue()).filter((id) => id !== pending.metadata.id),
            );
            if (context.form.field("primaryImageId")?.getValue() === pending.metadata.id)
              context.form.field("primaryImageId")?.setValue("");
            await syncPending();
            renderPending();
          };
          actions.append(primary, remove);
          card.append(preview, details, actions);
          pendingList.append(card);
        }
      };

      button.onclick = () => {
        let imageFile: File | undefined;
        const id = crypto.randomUUID();
        const child = new DeclarativeForm({
          fields: [
            {
              name: "file",
              kind: "file",
              displayName: "Image file",
              accept: "image/avif,image/gif,image/jpeg,image/png,image/webp",
            },
            commonsImportField((imported) => {
              imageFile = imported.file;
            }),
            {
              name: "contributorId",
              displayName: "Contributor",
              kind: "select",
              options: relationOptions(state, {
                path: "contributorId",
                collection: "contributors",
              }),
              placeholder: "Search contributors…",
              tooltip: fieldTooltip("contributorId"),
            },
            {
              name: "attribution",
              displayName: "Attribution",
              tooltip: fieldTooltip("attribution"),
            },
            { name: "attributionUrl", displayName: "Attribution URL", type: "url" },
            {
              name: "licenseId",
              displayName: "License",
              kind: "select",
              options: relationOptions(state, { path: "licenseId", collection: "licenses" }),
              placeholder: "Search licenses…",
            },
            {
              name: "makePrimary",
              kind: "checkbox",
              label: "Make this the primary image",
              defaultValue: true,
            },
            {
              name: "validation",
              kind: "message",
              message: ({ data }) => {
                if (!imageFile) return "Choose an image file.";
                if (!data.contributorId && !String(data.attribution ?? "").trim())
                  return "Choose a contributor or provide attribution text.";
                if (!String(data.licenseId ?? "").trim()) return "A license is required.";
                return "The image and metadata will be added with the parent record.";
              },
            },
          ],
          persistFile: async (file) => {
            if (file.size > 15 * 1024 * 1024) throw new Error("Images must be 15 MB or smaller.");
            imageFile = file;
            return file.name;
          },
          onCancel: () => {},
          confirmLabel: "Add to pending changes",
          onConfirm: async (values) => {
            if (!imageFile) throw new Error("Choose an image file.");
            const commonsImport = values.__commonsImage as CommonsImageImport | undefined;
            const extension =
              imageFile.name.match(/\.(avif|gif|jpe?g|png|webp)$/i)?.[0].toLowerCase() ?? ".jpg";
            const metadata = imagesSchema.parse({
              id,
              draft: true,
              path: `/uploads/${id}${extension}`,
              ...(values.contributorId ? { contributorId: String(values.contributorId) } : {}),
              ...(String(values.attribution ?? "").trim()
                ? { attribution: String(values.attribution).trim() }
                : {}),
              ...(typeof values.attributionUrl === "string" && values.attributionUrl
                ? { attributionUrl: values.attributionUrl }
                : {}),
              licenseId: String(values.licenseId ?? ""),
              ...(commonsImport ? { sources: commonsImport.metadata.sources } : {}),
            });
            pendingImages.push({
              file: imageFile,
              metadata,
              previewUrl: URL.createObjectURL(imageFile),
            });
            await syncPending(values.makePrimary ? id : undefined);
            renderPending();
          },
        });
        child.openInModal();
      };
      wrapper.append(help, pendingList, button);
      context.element.append(wrapper);
    },
  };
}

function imageFileField(): FieldDescriptor {
  return {
    name: "__imageFile",
    displayName: "Image file",
    kind: "file",
    accept: "image/avif,image/gif,image/jpeg,image/png,image/webp",
    tooltip:
      "Upload a file to set its path automatically. On an existing image, this replaces the file.",
  };
}

function applyPresentationTabs(
  definition: CollectionDefinition,
  fields: FieldDescriptor[],
): FieldDescriptor[] {
  const tabs = definition.presentation?.tabs;
  if (!tabs?.length) return fields;
  const grouped = new Map(tabs.map(({ name }) => [name, [] as FieldDescriptor[]]));
  for (const field of fields) {
    const tab =
      tabs
        .slice(1)
        .find(({ fields: names }) =>
          names?.some((name) => field.name === name || field.name.startsWith(`${name}.`)),
        ) ?? tabs[0];
    grouped.get(tab.name)!.push({ ...field, tab: tab.name });
  }
  return tabs.flatMap(({ name }) => grouped.get(name) ?? []);
}

export function flatten(value: Record<string, unknown>, prefix = "", output: FormValues = {}) {
  for (const [key, child] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (child && typeof child === "object" && !Array.isArray(child) && !(child instanceof File))
      flatten(child as Record<string, unknown>, path, output);
    else output[path] = child;
  }
  return output;
}

function setPath(target: Record<string, unknown>, path: string, value: unknown) {
  const segments = path.split(".");
  let current = target;
  for (const segment of segments.slice(0, -1))
    current = (current[segment] ??= {}) as Record<string, unknown>;
  current[segments.at(-1)!] = value;
}

function normalizeValue(schema: AnySchema, value: unknown): unknown {
  const { schema: current, optional } = unwrap(schema);
  if (current._def.typeName === "ZodLazy") return value;
  if (value === "" || value === undefined || value === null) return undefined;
  if (current._def.typeName === "ZodNumber")
    return typeof value === "number" ? value : Number(value);
  if (current._def.typeName === "ZodBoolean") return Boolean(value);
  if (current._def.typeName === "ZodLiteral" && current._def.value === true)
    return value ? true : undefined;
  if (current._def.typeName === "ZodArray") {
    const values = Array.isArray(value)
      ? value
      : String(value)
          .split(",")
          .map((part) => part.trim())
          .filter(Boolean);
    // Empty controls mean "not supplied" for optional lists that require items
    // when present (such as attraction courses and trajectory guidance).
    if (optional && values.length === 0 && current._def.minLength?.value > 0) return undefined;
    return values.map((item) => normalizeValue(current._def.type, item));
  }
  if (
    ["ZodObject", "ZodUnion", "ZodDiscriminatedUnion"].includes(current._def.typeName) &&
    value &&
    typeof value === "object"
  )
    return normalizeRecord(current, value as FormValues);
  return value;
}

export function normalizeRecord(schema: AnySchema, values: FormValues): Record<string, unknown> {
  const output: Record<string, unknown> = {};
  const shape = shapeOf(schema);
  const handledUnionRoots = new Set<string>();
  for (const [key, childSchema] of Object.entries(shape)) {
    const mixedUnion = literalObjectUnion(childSchema);
    if (!mixedUnion) continue;
    const variantPath = `${key}.__variant`;
    const variant = values[variantPath];
    if (variant === undefined || variant === "") continue;
    handledUnionRoots.add(key);
    if (mixedUnion.literals.includes(String(variant))) {
      output[key] = variant;
      continue;
    }
    if (variant === "known") {
      const nested = Object.fromEntries(
        Object.entries(values)
          .filter(([path]) => path.startsWith(`${key}.`) && path !== variantPath)
          .map(([path, value]) => [path.slice(key.length + 1), value]),
      );
      output[key] = normalizeRecord(mixedUnion.object, nested);
    }
  }
  for (const [path, value] of Object.entries(values)) {
    if (path === "activeTab" || value === undefined || value === "") continue;
    const root = path.split(".")[0];
    if (handledUnionRoots.has(root)) continue;
    const childSchema = shape[root];
    if (!childSchema) continue;
    // An emptied candidates editor switches the event back to its single date.
    if (path === "dateCandidates" && Array.isArray(value) && value.length === 0) continue;
    if (path.includes(".")) setPath(output, path, value);
    else output[path] = normalizeValue(childSchema, value);
  }
  for (const [key, childSchema] of Object.entries(shape)) {
    if (handledUnionRoots.has(key)) continue;
    if (
      typeName(childSchema) !== "ZodLazy" &&
      output[key] &&
      typeof output[key] === "object" &&
      !Array.isArray(output[key])
    )
      output[key] = normalizeRecord(childSchema, flatten(output[key] as Record<string, unknown>));
  }
  return output;
}

function fieldsForShape(
  definition: CollectionDefinition,
  state: StudioState,
  shape: Record<string, AnySchema>,
  initial: FormValues,
  prefix = "",
  relationPrefix = prefix,
): FieldDescriptor[] {
  return Object.entries(shape).flatMap(([name, originalSchema]): FieldDescriptor[] => {
    const path = prefix ? `${prefix}.${name}` : name;
    const semanticPath = relationPrefix ? `${relationPrefix}.${name}` : name;
    const { schema } = unwrap(originalSchema);
    const relation =
      relationFor(definition, semanticPath) ??
      (typeName(schema) === "ZodArray" ? relationFor(definition, `${semanticPath}.*`) : undefined);
    const tooltip =
      definition.name === "shows" && semanticPath === "status"
        ? "Production lifecycle: active means part of the repertoire, including between seasonal runs. It does not mean performing today."
        : definition.name === "parkRegions" && semanticPath === "status"
          ? "Whether this named area still exists. Former areas remain available for historical locations. Leave empty if unclassified; seasonal or temporary closure does not make an area former."
          : fieldTooltip(semanticPath);
    if (semanticPath.endsWith("history.*.changes"))
      return [historyChangesField(definition, state, semanticPath, path)];
    const common = {
      name: path,
      displayName: label(path),
      defaultValue: initial[path],
      ...(tooltip ? { tooltip } : {}),
    };
    if (name === "id" && definition.name === "contributors")
      return [{ ...common, kind: "computed", compute: () => initial[path] }];
    if (name === "id")
      return [
        { ...common, tooltip: "Immutable identifier. New entries receive a UUID automatically." },
      ];
    if (relation) {
      const isImageRelation = relation.collection === "images";
      const isRegionRelation = relation.collection === "parkRegions";
      const isRunLocation =
        definition.name === "shows" &&
        ["runs.*.venueId", "runs.*.enclosingParkRegionId"].includes(semanticPath);
      const isShowVenue =
        definition.name === "shows" && ["venueId", "runs.*.venueId"].includes(semanticPath);
      const displayName =
        semanticPath === "imageIds"
          ? "Attached images"
          : semanticPath === "primaryImageId"
            ? "Primary image"
            : common.displayName;
      const fields: FieldDescriptor[] = [
        {
          ...common,
          displayName,
          kind: "select",
          multiple: typeName(schema) === "ZodArray",
          options:
            isImageRelation || isRegionRelation || isShowVenue
              ? ({ data, parentData }) =>
                  relationOptions(state, relation, isRunLocation ? parentData : data)
              : relationOptions(state, relation),
          ...(isImageRelation ? { reloadOnChangeOf: ["__newImages"] } : {}),
          ...(isShowVenue ? { reloadOnChangeOf: ["parkId"] } : {}),
          ...(isRegionRelation ? { reloadOnChangeOf: ["parkId", "id"] } : {}),
          placeholder: `Search ${collections[relation.collection].label.toLowerCase()}…`,
        },
      ];
      if (!semanticPath.includes("*") && relation.collection !== "images" && !isShowVenue)
        fields.push(relatedCreationField(state, relation, path));
      return fields;
    }
    switch (schema._def.typeName) {
      case "ZodBoolean":
        return [{ ...common, kind: "checkbox", label: label(path) }];
      case "ZodNumber":
        return [{ ...common, type: "number" }];
      case "ZodEnum":
        return [{ ...common, kind: "select", options: enumValues(schema) }];
      case "ZodLiteral":
        if (schema._def.value === true)
          return [{ ...common, kind: "checkbox", label: label(path) }];
        return [
          {
            ...common,
            kind: "computed",
            compute: () => schema._def.value,
          },
        ];
      case "ZodObject":
        return fieldsForShape(definition, state, shapeOf(schema), initial, path, semanticPath);
      case "ZodUnion": {
        const mixedUnion = literalObjectUnion(schema);
        if (!mixedUnion) return [{ ...common, kind: "text" }];
        const variantPath = `${path}.__variant`;
        const knownValue = "known";
        const variant =
          initial[path] ??
          (Object.keys(initial).some((key) => key.startsWith(`${path}.`)) ? knownValue : undefined);
        const objectFields = fieldsForShape(
          definition,
          state,
          shapeOf(mixedUnion.object),
          initial,
          path,
          semanticPath,
        ).map((field) => ({
          ...field,
          isActive: ({ data }: Parameters<NonNullable<FieldDescriptor["isActive"]>>[0]) =>
            data[variantPath] === knownValue,
        }));
        return [
          {
            name: variantPath,
            displayName: common.displayName,
            kind: "select",
            options: [...mixedUnion.literals, knownValue],
            defaultValue: variant,
          },
          ...objectFields,
        ];
      }
      case "ZodArray": {
        const item = unwrap(schema._def.type).schema;
        if (item._def.typeName === "ZodEnum")
          return [{ ...common, kind: "select", multiple: true, options: enumValues(item) }];
        if (["ZodObject", "ZodUnion", "ZodDiscriminatedUnion"].includes(item._def.typeName))
          return [
            {
              ...common,
              kind: "array",
              of:
                item._def.typeName === "ZodObject"
                  ? fieldsForShape(definition, state, shapeOf(item), {}, "", `${semanticPath}.*`)
                  : unionFields(definition, state, item, {}, `${semanticPath}.*`),
              newButtonLabel: `Add ${label(name).toLowerCase()}`,
              renderEntry: (entry) =>
                String(
                  entry.name ??
                    entry.label ??
                    entry.date ??
                    (Array.isArray(entry.dateCandidates)
                      ? `${entry.dateCandidates.map((candidate) => candidate.date).join(" or ")} (disputed)`
                      : undefined) ??
                    Object.values(entry).find(Boolean) ??
                    "Entry",
                ),
            },
          ];
        return [
          {
            ...common,
            kind: "textarea",
            allowNewlines: true,
            tooltip: "Enter comma-separated values.",
            defaultValue: Array.isArray(initial[path])
              ? (initial[path] as unknown[]).join(", ")
              : initial[path],
          },
        ];
      }
      default:
        return [
          {
            ...common,
            kind: ["description", "notes", "scheduleNote"].includes(name) ? "textarea" : "text",
            ...(["description", "notes", "scheduleNote"].includes(name)
              ? { allowNewlines: true }
              : {}),
          },
        ];
    }
  });
}

export function schemaFields(
  definition: CollectionDefinition,
  state: StudioState,
  initialRecord: Record<string, unknown>,
  onImageImported?: (image: CommonsImageImport) => void,
): FieldDescriptor[] {
  const initial = flatten(initialRecord);
  const root = unwrap(definition.schema as AnySchema).schema;
  const shape = shapeOf(root);
  const fields =
    root._def.typeName === "ZodDiscriminatedUnion"
      ? unionFields(definition, state, root, initial, "")
      : fieldsForShape(definition, state, shape, initial);
  if (root._def.typeName === "ZodDiscriminatedUnion") {
    const discriminator = root._def.discriminator as string;
    const options = [...root._def.options.keys()] as string[];
    const index = fields.findIndex((field) => field.name === discriminator);
    if (index >= 0)
      fields[index] = {
        name: discriminator,
        displayName: label(discriminator),
        kind: "select",
        options,
        defaultValue: initial[discriminator] ?? options[0],
      };
  }
  if (definition.name === "images") {
    const pathIndex = fields.findIndex((field) => field.name === "path");
    fields.splice(
      pathIndex < 0 ? fields.length : pathIndex,
      0,
      imageFileField(),
      commonsImportField(onImageImported),
    );
  }
  if (definition.name === "attractions") {
    for (const { name, label } of locationFields) {
      for (const [coordinate, title] of [
        ["lat", "latitude"],
        ["lng", "longitude"],
      ]) {
        const field = fields.find((field) => field.name === `${name}.${coordinate}`);
        if (field) {
          field.displayName = `${label} ${title}`;
          field.tooltip =
            "Optional decimal degrees. Set both latitude and longitude, or leave both empty.";
        }
      }
    }
    fields.splice(
      fields.findIndex((field) => field.name === "location.lat"),
      0,
      attractionLocationsField(state.entries),
    );
  }
  if (definition.relationships.some((relation) => relation.path === "imageIds.*")) {
    const imageIdsIndex = fields.findIndex((field) => field.name === "imageIds");
    fields.splice(imageIdsIndex < 0 ? fields.length : imageIdsIndex, 0, imageCreationField(state));
  }
  return applyPresentationTabs(definition, fields);
}
