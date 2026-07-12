import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

type JsonRecord = Record<string, unknown>;

const CONTENT_ROOT = path.join(process.cwd(), "src/content");
const COLLECTIONS = [
  "organizations",
  "destinations",
  "parks",
  "attractions",
  "relationships",
  "taxonomy",
] as const;

type CollectionName = (typeof COLLECTIONS)[number];
type Entry = { collection: CollectionName; file: string; data: JsonRecord };

function isValidDateOrder(from?: unknown, to?: unknown) {
  if (typeof from !== "string" || typeof to !== "string") {
    return true;
  }
  return to >= from;
}

function asStringArray(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === "string");
}

function validateImageSet(
  entry: Entry,
  imagesValue: unknown,
  primaryImageIdValue: unknown,
  errors: string[],
) {
  if (imagesValue === undefined) {
    if (typeof primaryImageIdValue === "string") {
      errors.push(
        `[${entry.collection}] ${entry.file} has primaryImageId '${primaryImageIdValue}' but no images array`,
      );
    }
    return;
  }
  if (!Array.isArray(imagesValue)) {
    errors.push(`[${entry.collection}] ${entry.file} images must be an array when present`);
    return;
  }

  const seenImageIds = new Set<string>();
  for (const image of imagesValue) {
    if (!image || typeof image !== "object") {
      errors.push(`[${entry.collection}] ${entry.file} has invalid image object`);
      continue;
    }
    const imageRecord = image as JsonRecord;
    const imageId = typeof imageRecord.id === "string" ? imageRecord.id : "";
    if (!imageId) {
      errors.push(`[${entry.collection}] ${entry.file} image is missing id`);
      continue;
    }
    if (seenImageIds.has(imageId)) {
      errors.push(`[${entry.collection}] ${entry.file} has duplicate image id '${imageId}'`);
    }
    seenImageIds.add(imageId);
  }

  if (typeof primaryImageIdValue === "string" && !seenImageIds.has(primaryImageIdValue)) {
    errors.push(
      `[${entry.collection}] ${entry.file} primaryImageId '${primaryImageIdValue}' does not match any image id`,
    );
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

function collectDuplicates(entries: Entry[], field: "id" | "slug") {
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

  for (const park of byCollection.get("parks") ?? []) {
    if (park.data.destinationId && !destinationIds.has(String(park.data.destinationId))) {
      errors.push(
        `[parks] ${park.file} references unknown destinationId '${park.data.destinationId}'`,
      );
    }
    for (const orgId of asStringArray(park.data.ownerOrgIds)) {
      if (!orgIds.has(orgId)) {
        errors.push(`[parks] ${park.file} has unknown ownerOrgId '${orgId}'`);
      }
    }
    for (const orgId of asStringArray(park.data.operatorOrgIds)) {
      if (!orgIds.has(orgId)) {
        errors.push(`[parks] ${park.file} has unknown operatorOrgId '${orgId}'`);
      }
    }
    if (!isValidDateOrder(park.data.openedDate, park.data.closedDate)) {
      errors.push(`[parks] ${park.file} has openedDate after closedDate`);
    }
    if (park.data.wikidataId && !/^Q\d+$/.test(String(park.data.wikidataId))) {
      errors.push(`[parks] ${park.file} has invalid wikidataId '${park.data.wikidataId}'`);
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
    validateImageSet(park, park.data.images, park.data.primaryImageId, errors);
  }

  for (const organization of byCollection.get("organizations") ?? []) {
    if (!isValidDateOrder(organization.data.foundedDate, organization.data.dissolvedDate)) {
      errors.push(`[organizations] ${organization.file} has foundedDate after dissolvedDate`);
    }
    if (organization.data.wikidataId && !/^Q\d+$/.test(String(organization.data.wikidataId))) {
      errors.push(
        `[organizations] ${organization.file} has invalid wikidataId '${organization.data.wikidataId}'`,
      );
    }
  }

  for (const destination of byCollection.get("destinations") ?? []) {
    if (destination.data.kind !== "shared-site" && destination.data.kind !== "resort") {
      errors.push(`[destinations] ${destination.file} has invalid or missing kind`);
    }
    for (const parkId of asStringArray(destination.data.parkIds)) {
      if (!parkIds.has(parkId)) {
        errors.push(`[destinations] ${destination.file} references unknown parkId '${parkId}'`);
      }
    }
    if (destination.data.wikidataId && !/^Q\d+$/.test(String(destination.data.wikidataId))) {
      errors.push(
        `[destinations] ${destination.file} has invalid wikidataId '${destination.data.wikidataId}'`,
      );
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
    if (!isValidDateOrder(attraction.data.openedDate, attraction.data.closedDate)) {
      errors.push(`[attractions] ${attraction.file} has openedDate after closedDate`);
    }
    if (attraction.data.wikidataId && !/^Q\d+$/.test(String(attraction.data.wikidataId))) {
      errors.push(
        `[attractions] ${attraction.file} has invalid wikidataId '${attraction.data.wikidataId}'`,
      );
    }
    validateImageSet(attraction, attraction.data.images, attraction.data.primaryImageId, errors);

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

  const relationshipByPark = new Map<string, { owners: Set<string>; operators: Set<string> }>();
  for (const relationship of byCollection.get("relationships") ?? []) {
    const data = relationship.data;
    if (!orgIds.has(String(data.fromOrgId))) {
      errors.push(
        `[relationships] ${relationship.file} references unknown fromOrgId '${data.fromOrgId}'`,
      );
    }
    if (!isValidDateOrder(data.effectiveFrom, data.effectiveTo)) {
      errors.push(`[relationships] ${relationship.file} has effectiveFrom after effectiveTo`);
    }

    if (data.toOrgId && !orgIds.has(String(data.toOrgId))) {
      errors.push(
        `[relationships] ${relationship.file} references unknown toOrgId '${data.toOrgId}'`,
      );
    }
    if (data.toParkId && !parkIds.has(String(data.toParkId))) {
      errors.push(
        `[relationships] ${relationship.file} references unknown toParkId '${data.toParkId}'`,
      );
    }
    if (data.toDestinationId && !destinationIds.has(String(data.toDestinationId))) {
      errors.push(
        `[relationships] ${relationship.file} references unknown toDestinationId '${data.toDestinationId}'`,
      );
    }

    if (typeof data.toParkId === "string") {
      const record = relationshipByPark.get(data.toParkId) ?? {
        owners: new Set<string>(),
        operators: new Set<string>(),
      };
      if (data.relationType === "owns") {
        record.owners.add(String(data.fromOrgId));
      }
      if (data.relationType === "operates") {
        record.operators.add(String(data.fromOrgId));
      }
      relationshipByPark.set(data.toParkId, record);
    }
  }

  for (const park of byCollection.get("parks") ?? []) {
    const record = relationshipByPark.get(String(park.data.id));
    if (!record) {
      continue;
    }

    const ownerOrgIds = new Set(asStringArray(park.data.ownerOrgIds));
    for (const owner of ownerOrgIds) {
      if (!record.owners.has(owner)) {
        errors.push(
          `[parks] ${park.file} ownerOrgId '${owner}' has no matching owns relationship for park '${park.data.id}'`,
        );
      }
    }

    const operatorOrgIds = new Set(asStringArray(park.data.operatorOrgIds));
    for (const operator of operatorOrgIds) {
      if (!record.operators.has(operator)) {
        errors.push(
          `[parks] ${park.file} operatorOrgId '${operator}' has no matching operates relationship for park '${park.data.id}'`,
        );
      }
    }
  }

  return errors;
}

async function run() {
  const entries = (
    await Promise.all(COLLECTIONS.map((collection) => readCollection(collection)))
  ).flat();

  const duplicateErrors = [
    ...collectDuplicates(entries, "id"),
    ...collectDuplicates(entries, "slug"),
  ];
  const referenceErrors = collectReferenceErrors(entries);
  const errors = [...duplicateErrors, ...referenceErrors];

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
