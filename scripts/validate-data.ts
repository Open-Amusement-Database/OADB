import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";

type JsonRecord = Record<string, unknown>;

const CONTENT_ROOT = path.join(process.cwd(), "src/content");
const COLLECTIONS = [
  "organizations",
  "images",
  "destinations",
  "districts",
  "restaurants",
  "shops",
  "parks",
  "attractions",
  "taxonomy",
] as const;

type CollectionName = (typeof COLLECTIONS)[number];
type Entry = { collection: CollectionName; file: string; data: JsonRecord };

function isValidDateOrder(from?: unknown, to?: unknown) {
  if (typeof from !== "string" || typeof to !== "string") {
    return true;
  }

  const [fromYear, fromMonth, fromDay] = from.split("-");
  const [toYear, toMonth, toDay] = to.split("-");
  const earliestFrom = `${fromYear}-${fromMonth ?? "01"}-${fromDay ?? "01"}`;
  const latestTo = `${toYear}-${toMonth ?? "12"}-${toDay ?? "31"}`;

  return earliestFrom <= latestTo;
}

function asStringArray(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === "string");
}

function asObjectArray(value: unknown): JsonRecord[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is JsonRecord =>
    Boolean(item && typeof item === "object" && !Array.isArray(item)),
  );
}

function validateImageReferences(
  entry: Entry,
  data: JsonRecord,
  knownImageIds: Set<string>,
  errors: string[],
  context = "",
) {
  const referencedImageIds = asStringArray(data.imageIds);
  const primaryImageId = typeof data.primaryImageId === "string" ? data.primaryImageId : undefined;
  const prefix = `[${entry.collection}] ${entry.file}${context ? ` ${context}` : ""}`;
  const seenImageIds = new Set<string>();
  for (const imageId of referencedImageIds) {
    if (seenImageIds.has(imageId)) {
      errors.push(`${prefix} contains duplicate imageId '${imageId}'`);
    }
    seenImageIds.add(imageId);
    if (!knownImageIds.has(imageId)) {
      errors.push(`${prefix} references unknown imageId '${imageId}'`);
    }
  }
  if (primaryImageId && !referencedImageIds.includes(primaryImageId)) {
    errors.push(`${prefix} primaryImageId '${primaryImageId}' is not present in imageIds`);
  }
}

function validateSourceImageReferences(entry: Entry, knownImageIds: Set<string>, errors: string[]) {
  for (const [index, source] of asObjectArray(entry.data.sources).entries()) {
    const imageId = typeof source.imageId === "string" ? source.imageId : undefined;

    if (imageId && !knownImageIds.has(imageId)) {
      errors.push(
        `[${entry.collection}] ${entry.file} source ${index} references unknown imageId '${imageId}'`,
      );
    }
  }
}

function validateHistoryEvents(entry: Entry, organizationIds: Set<string>, errors: string[]) {
  let previousDate: string | undefined;

  for (const [index, event] of asObjectArray(entry.data.history).entries()) {
    const prefix = `[${entry.collection}] ${entry.file} history event ${index}`;
    const kind = typeof event.kind === "string" ? event.kind : "";
    const date = typeof event.date === "string" ? event.date : undefined;

    if (date && previousDate && date < previousDate) {
      errors.push(`${prefix} is earlier than the preceding history event`);
    }
    previousDate = date ?? previousDate;

    for (const field of [
      "contractorOrganizationIds",
      "previousOwnerOrganizationIds",
      "newOwnerOrganizationIds",
    ]) {
      for (const organizationId of asStringArray(event[field])) {
        if (!organizationIds.has(organizationId)) {
          errors.push(`${prefix} references unknown ${field} value '${organizationId}'`);
        }
      }
    }

    const manufacturerOrganizationId =
      typeof event.manufacturerOrganizationId === "string"
        ? event.manufacturerOrganizationId
        : undefined;
    if (manufacturerOrganizationId && !organizationIds.has(manufacturerOrganizationId)) {
      errors.push(
        `${prefix} references unknown manufacturerOrganizationId '${manufacturerOrganizationId}'`,
      );
    }

    if (
      ["retrack", "trainChange"].includes(kind) &&
      (entry.collection !== "attractions" || entry.data.type !== "rollerCoaster")
    ) {
      errors.push(`${prefix} kind '${kind}' is only valid for roller-coaster attractions`);
    }

    if (kind === "limitedPreviews" && !isValidDateOrder(event.date, event.endDate)) {
      errors.push(`${prefix} has date after endDate`);
    }

    if (kind === "closure" && !isValidDateOrder(event.date, event.expectedReopeningDate)) {
      errors.push(`${prefix} has date after expectedReopeningDate`);
    }
  }
}

function validateOrganizationRoles(
  entry: Entry,
  field: "ownership" | "operation",
  orgIds: Set<string>,
  errors: string[],
) {
  const roles = entry.data[field];
  if (roles === undefined) return;
  if (!Array.isArray(roles)) {
    errors.push(`[${entry.collection}] ${entry.file} ${field} must be an array`);
    return;
  }

  const seen = new Set<string>();
  for (const value of roles) {
    const role = value as JsonRecord;
    const organizationId = typeof role?.organizationId === "string" ? role.organizationId : "";
    if (!orgIds.has(organizationId)) {
      errors.push(
        `[${entry.collection}] ${entry.file} ${field} references unknown organizationId '${organizationId}'`,
      );
    }
    const identity = `${organizationId}:${String(role.effectiveFrom ?? "")}:${String(role.effectiveTo ?? "")}`;
    if (seen.has(identity)) {
      errors.push(
        `[${entry.collection}] ${entry.file} has duplicate ${field} record for '${organizationId}'`,
      );
    }
    seen.add(identity);
    if (!isValidDateOrder(role.effectiveFrom, role.effectiveTo)) {
      errors.push(
        `[${entry.collection}] ${entry.file} ${field} has effectiveFrom after effectiveTo`,
      );
    }
  }
}

async function readCollection(collection: CollectionName): Promise<Entry[]> {
  const folder = path.join(CONTENT_ROOT, collection);
  let files: string[] = [];
  try {
    files = await readdir(folder);
  } catch {
    return [];
  }

  const jsonFiles = files.filter((file) => file.endsWith(".json"));
  const entries: Entry[] = [];

  for (const file of jsonFiles) {
    const fullPath = path.join(folder, file);
    const raw = await readFile(fullPath, "utf8");
    const data = JSON.parse(raw) as JsonRecord;
    entries.push({ collection, file, data });
  }

  return entries;
}

function collectDuplicates(entries: Entry[], field: "id") {
  const errors: string[] = [];
  const seen = new Map<string, string>();
  for (const entry of entries) {
    const value = entry.data[field];
    if (typeof value !== "string" || !value) {
      errors.push(`[${entry.collection}] ${entry.file} missing ${field}`);
      continue;
    }
    const key = `${entry.collection}:${value}`;
    const previous = seen.get(key);
    if (previous) {
      errors.push(
        `[${entry.collection}] duplicate ${field} '${value}' in ${previous} and ${entry.file}`,
      );
    } else {
      seen.set(key, entry.file);
    }
  }
  return errors;
}

function collectDuplicateSlugs(entries: Entry[]) {
  const errors: string[] = [];
  const seen = new Map<string, string>();
  for (const entry of entries) {
    if (entry.collection === "images") {
      continue;
    }
    const value = entry.data.slug;
    if (typeof value !== "string" || !value) {
      errors.push(`[${entry.collection}] ${entry.file} missing slug`);
      continue;
    }

    const key =
      entry.collection === "attractions"
        ? `attractions:${String(entry.data.parkId ?? "")}:${value}`
        : `${entry.collection}:${value}`;
    const previous = seen.get(key);
    if (previous) {
      errors.push(
        `[${entry.collection}] duplicate slug '${value}' in ${previous} and ${entry.file}`,
      );
    } else {
      seen.set(key, entry.file);
    }
  }
  return errors;
}

function collectReferenceErrors(entries: Entry[]) {
  const errors: string[] = [];

  const byCollection = new Map<CollectionName, Entry[]>();
  for (const collection of COLLECTIONS) {
    byCollection.set(
      collection,
      entries.filter((entry) => entry.collection === collection),
    );
  }

  const orgIds = new Set(
    (byCollection.get("organizations") ?? [])
      .map((entry) => entry.data.id)
      .filter((id): id is string => typeof id === "string"),
  );
  const imageIds = new Set(
    (byCollection.get("images") ?? [])
      .map((entry) => entry.data.id)
      .filter((id): id is string => typeof id === "string"),
  );
  const destinationIds = new Set(
    (byCollection.get("destinations") ?? [])
      .map((entry) => entry.data.id)
      .filter((id): id is string => typeof id === "string"),
  );
  const parkIds = new Set(
    (byCollection.get("parks") ?? [])
      .map((entry) => entry.data.id)
      .filter((id): id is string => typeof id === "string"),
  );
  const districtIds = new Set(
    (byCollection.get("districts") ?? [])
      .map((entry) => entry.data.id)
      .filter((id): id is string => typeof id === "string"),
  );

  const taxonomyEntries = byCollection.get("taxonomy") ?? [];
  const taxonomyByKind = new Map<string, Set<string>>();
  for (const entry of taxonomyEntries) {
    const kind = typeof entry.data.kind === "string" ? entry.data.kind : "";
    const id = typeof entry.data.id === "string" ? entry.data.id : "";
    if (!kind || !id) {
      continue;
    }
    const ids = taxonomyByKind.get(kind) ?? new Set<string>();
    ids.add(id);
    taxonomyByKind.set(kind, ids);
  }

  for (const entry of entries) {
    validateSourceImageReferences(entry, imageIds, errors);
    validateHistoryEvents(entry, orgIds, errors);
  }

  for (const park of byCollection.get("parks") ?? []) {
    if (park.data.destinationId && !destinationIds.has(String(park.data.destinationId))) {
      errors.push(
        `[parks] ${park.file} references unknown destinationId '${park.data.destinationId}'`,
      );
    }
    validateOrganizationRoles(park, "ownership", orgIds, errors);
    validateOrganizationRoles(park, "operation", orgIds, errors);
    if (park.data.wikidataId && !/^Q\d+$/.test(String(park.data.wikidataId))) {
      errors.push(`[parks] ${park.file} has invalid wikidataId '${park.data.wikidataId}'`);
    }
    const administrativeHierarchy = park.data.administrativeHierarchy as JsonRecord[] | undefined;
    if (administrativeHierarchy) {
      let previousAdminLevel = 0;
      for (const area of administrativeHierarchy) {
        const adminLevel = Number(area.adminLevel);
        if (
          !Number.isInteger(adminLevel) ||
          adminLevel < 2 ||
          adminLevel > 12 ||
          adminLevel <= previousAdminLevel
        ) {
          errors.push(
            `[parks] ${park.file} administrativeHierarchy must use increasing, unique OSM admin levels from 2 to 12`,
          );
          break;
        }
        previousAdminLevel = adminLevel;
      }
    }
    const adminRegionLevel1 = park.data.administrativeRegionLevel1 as JsonRecord | undefined;
    if (adminRegionLevel1) {
      if (typeof adminRegionLevel1.name !== "string" || adminRegionLevel1.name.trim() === "") {
        errors.push(`[parks] ${park.file} has invalid administrativeRegionLevel1.name`);
      }
      if (adminRegionLevel1.wikidataId && !/^Q\d+$/.test(String(adminRegionLevel1.wikidataId))) {
        errors.push(
          `[parks] ${park.file} has invalid administrativeRegionLevel1.wikidataId '${adminRegionLevel1.wikidataId}'`,
        );
      }
    }
    validateImageReferences(park, park.data, imageIds, errors);
  }

  for (const organization of byCollection.get("organizations") ?? []) {
    if (
      organization.data.parentOrganizationId &&
      !orgIds.has(String(organization.data.parentOrganizationId))
    ) {
      errors.push(
        `[organizations] ${organization.file} references unknown parentOrganizationId '${organization.data.parentOrganizationId}'`,
      );
    }
    if (organization.data.parentOrganizationId === organization.data.id) {
      errors.push(`[organizations] ${organization.file} cannot be its own parent organization`);
    }
    if (!isValidDateOrder(organization.data.foundedDate, organization.data.dissolvedDate)) {
      errors.push(`[organizations] ${organization.file} has foundedDate after dissolvedDate`);
    }
    if (organization.data.wikidataId && !/^Q\d+$/.test(String(organization.data.wikidataId))) {
      errors.push(
        `[organizations] ${organization.file} has invalid wikidataId '${organization.data.wikidataId}'`,
      );
    }
  }

  const parentByOrganizationId = new Map(
    (byCollection.get("organizations") ?? [])
      .filter((entry) => typeof entry.data.parentOrganizationId === "string")
      .map((entry) => [String(entry.data.id), String(entry.data.parentOrganizationId)]),
  );
  for (const organizationId of parentByOrganizationId.keys()) {
    const visited = new Set<string>();
    let current: string | undefined = organizationId;
    while (current) {
      if (visited.has(current)) {
        errors.push(`[organizations] parentOrganizationId cycle detected from '${organizationId}'`);
        break;
      }
      visited.add(current);
      current = parentByOrganizationId.get(current);
    }
  }

  for (const destination of byCollection.get("destinations") ?? []) {
    if (destination.data.kind !== "shared-site" && destination.data.kind !== "resort") {
      errors.push(`[destinations] ${destination.file} has invalid or missing kind`);
    }
    validateOrganizationRoles(destination, "ownership", orgIds, errors);
    validateOrganizationRoles(destination, "operation", orgIds, errors);
    validateImageReferences(destination, destination.data, imageIds, errors);
    for (const [index, accommodation] of asObjectArray(destination.data.accommodations).entries()) {
      validateImageReferences(
        destination,
        accommodation,
        imageIds,
        errors,
        `accommodation ${index}`,
      );
    }
    for (const [index, waterpark] of asObjectArray(destination.data.waterparks).entries()) {
      validateImageReferences(destination, waterpark, imageIds, errors, `waterpark ${index}`);
    }
    if (destination.data.wikidataId && !/^Q\d+$/.test(String(destination.data.wikidataId))) {
      errors.push(
        `[destinations] ${destination.file} has invalid wikidataId '${destination.data.wikidataId}'`,
      );
    }
  }

  for (const district of byCollection.get("districts") ?? []) {
    if (!destinationIds.has(String(district.data.destinationId))) {
      errors.push(
        `[districts] ${district.file} references unknown destinationId '${district.data.destinationId}'`,
      );
    }
    validateImageReferences(district, district.data, imageIds, errors);
  }

  for (const collection of ["restaurants", "shops"] as const) {
    for (const entity of byCollection.get(collection) ?? []) {
      const parkId = typeof entity.data.parkId === "string" ? entity.data.parkId : undefined;
      const districtId =
        typeof entity.data.districtId === "string" ? entity.data.districtId : undefined;
      if (Number(Boolean(parkId)) + Number(Boolean(districtId)) !== 1) {
        errors.push(`[${collection}] ${entity.file} must reference exactly one park or district`);
      } else if (parkId && !parkIds.has(parkId)) {
        errors.push(`[${collection}] ${entity.file} references unknown parkId '${parkId}'`);
      } else if (districtId && !districtIds.has(districtId)) {
        errors.push(`[${collection}] ${entity.file} references unknown districtId '${districtId}'`);
      }
      validateImageReferences(entity, entity.data, imageIds, errors);
    }
  }

  for (const attraction of byCollection.get("attractions") ?? []) {
    if (!parkIds.has(String(attraction.data.parkId))) {
      errors.push(
        `[attractions] ${attraction.file} references unknown parkId '${attraction.data.parkId}'`,
      );
    }
    for (const manufacturerId of asStringArray(attraction.data.manufacturerIds)) {
      if (!orgIds.has(manufacturerId)) {
        errors.push(
          `[attractions] ${attraction.file} has unknown manufacturerId '${manufacturerId}'`,
        );
      }
    }
    if (attraction.data.wikidataId && !/^Q\d+$/.test(String(attraction.data.wikidataId))) {
      errors.push(
        `[attractions] ${attraction.file} has invalid wikidataId '${attraction.data.wikidataId}'`,
      );
    }
    validateImageReferences(attraction, attraction.data, imageIds, errors);

    const coaster = attraction.data.coaster as JsonRecord | undefined;
    if (coaster) {
      const liftMechanismId = coaster.liftMechanismId;
      if (
        typeof liftMechanismId === "string" &&
        !taxonomyByKind.get("liftMechanism")?.has(liftMechanismId)
      ) {
        errors.push(
          `[attractions] ${attraction.file} has unknown liftMechanismId '${liftMechanismId}'`,
        );
      }

      const launch = coaster.launch as JsonRecord | undefined;
      const launchTypeId = launch?.launchTypeId;
      if (
        typeof launchTypeId === "string" &&
        !taxonomyByKind.get("launchType")?.has(launchTypeId)
      ) {
        errors.push(`[attractions] ${attraction.file} has unknown launchTypeId '${launchTypeId}'`);
      }

      const elements = coaster.elements;
      if (Array.isArray(elements)) {
        for (const element of elements) {
          const elementId = (element as JsonRecord).elementId;
          if (
            typeof elementId === "string" &&
            !taxonomyByKind.get("coasterElement")?.has(elementId)
          ) {
            errors.push(
              `[attractions] ${attraction.file} has unknown coaster elementId '${elementId}'`,
            );
          }
        }
      }
    }
  }

  return errors;
}

async function run() {
  const entries = (
    await Promise.all(COLLECTIONS.map((collection) => readCollection(collection)))
  ).flat();

  const duplicateErrors = [...collectDuplicates(entries, "id"), ...collectDuplicateSlugs(entries)];
  const referenceErrors = collectReferenceErrors(entries);
  const imagePathErrors: string[] = [];
  for (const image of entries.filter((entry) => entry.collection === "images")) {
    const configuredPath = typeof image.data.path === "string" ? image.data.path : "";
    const repositoryPath = configuredPath.startsWith("/")
      ? path.join("public", configuredPath.slice(1))
      : configuredPath;
    try {
      await access(path.join(process.cwd(), repositoryPath));
    } catch {
      imagePathErrors.push(`[images] ${image.file} references missing file '${repositoryPath}'`);
    }
  }
  const errors = [...duplicateErrors, ...referenceErrors, ...imagePathErrors];

  if (errors.length === 0) {
    console.log("Data validation passed.");
    return;
  }

  console.error("Data validation failed:");
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exitCode = 1;
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
