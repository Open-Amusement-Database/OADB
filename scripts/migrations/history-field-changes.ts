import { readdir, readFile, writeFile } from "node:fs/promises";
import { collections } from "../../src/studio/core/collections";
import { historyFieldSchemas } from "../../src/content/history";
import { z } from "astro/zod";

type RecordValue = Record<string, any>;
const write = process.argv.includes("--write");
const titles: Record<string, string> = {
  announced: "Announced",
  constructionStarted: "Construction started",
  constructionFinished: "Construction finished",
  pressOpening: "Press opening",
  limitedPreviews: "Limited previews began",
  publicOpening: "Opened to the public",
  closure: "Closed",
  ownershipChange: "Ownership changed",
  renameOrRebrand: "Renamed",
  relocation: "Relocated",
  retrack: "Retracked",
  trainChange: "Trains changed",
  statusChange: "Status changed",
};
const organizations = new Map<string, string>();
for (const file of await readdir(collections.organizations.folder)) {
  if (!file.endsWith(".json")) continue;
  const data = JSON.parse(await readFile(`${collections.organizations.folder}/${file}`, "utf8"));
  organizations.set(data.id, data.name);
}
const organizationNames = (ids: string[]) =>
  ids.map((id) => organizations.get(id) ?? id).join(", ");
const addressText = (address: RecordValue) =>
  [
    ...new Set(
      [address.full, address.locality, address.region, address.countryCode].filter(Boolean),
    ),
  ].join(", ");
const counts: Record<string, number> = {};
let eventCount = 0;
let changedFiles = 0;

function migrateEvent(event: RecordValue, schema: z.core.$ZodType | undefined, subject: RecordValue) {
  if (!event.kind) return event;
  if (!titles[event.kind]) throw new Error(`Unknown history kind ${event.kind}`);
  eventCount++;
  const result: RecordValue = {};
  for (const key of ["date", "dateCandidates", "description", "sources"])
    if (event[key] !== undefined) result[key] = event[key];
  result.title =
    event.kind === "closure" && event.temporary ? "Temporarily closed" : titles[event.kind];
  const changes: RecordValue[] = [];
  function add(path: string, oldValue: unknown, newValue: unknown) {
    if (!schema || !historyFieldSchemas(schema, path).length) return false;
    const fields = historyFieldSchemas(schema, path);
    for (const value of [oldValue, newValue])
      if (
        value !== undefined &&
        !fields.some((field) => z.safeParse(field, value === null ? undefined : value).success)
      )
        return false;
    if (
      oldValue !== undefined &&
      newValue !== undefined &&
      JSON.stringify(oldValue) === JSON.stringify(newValue)
    )
      return true;
    changes.push({
      path,
      ...(oldValue !== undefined ? { oldValue } : {}),
      ...(newValue !== undefined ? { newValue } : {}),
    });
    return true;
  }
  function describe(text: string) {
    result.description = [result.description, text].filter(Boolean).join(" ");
  }
  if (event.kind === "renameOrRebrand") {
    if (!add("name", event.previousName, event.newName)) throw new Error("Cannot migrate rename");
  }
  if (event.kind === "statusChange") {
    if (!add("status", event.previousStatus, event.newStatus))
      throw new Error("Cannot migrate status");
  } else if (event.statusAfter !== undefined) {
    if (!add("status", undefined, event.statusAfter))
      throw new Error("Cannot migrate resulting status");
  } else if (event.kind === "publicOpening") {
    // Preserve the old event's operating meaning, without guessing an earlier state.
    for (const status of ["operating", "active", "current"])
      if (add("status", undefined, status)) break;
  } else if (event.kind === "closure" && event.temporary !== true) {
    for (const status of ["defunct", "closed", "retired", "former"])
      if (add("status", undefined, status)) break;
  } else if (event.kind === "closure" && event.temporary === true) {
    add("status", undefined, "sbno");
  }
  if (event.kind === "ownershipChange") {
    if (
      !add(
        "ownership",
        event.previousOwnerOrganizationIds?.map((organizationId: string) => ({ organizationId })),
        event.newOwnerOrganizationIds.map((organizationId: string) => ({ organizationId })),
      )
    )
      throw new Error("Cannot migrate ownership");
  }
  if (event.kind === "relocation") {
    if (!add("address", event.previousAddress, event.newAddress)) {
      if (event.previousAddress)
        describe(`Previous location: ${addressText(event.previousAddress)}.`);
      if (event.newAddress) describe(`New location: ${addressText(event.newAddress)}.`);
    }
  }
  for (const [key, label] of [
    ["plannedPublicOpeningDate", "Planned public opening"],
    ["expectedReopeningDate", "Expected reopening"],
    ["endDate", "Previews ended"],
    ["previousTrainDescription", "Previous trains"],
    ["newTrainDescription", "New trains"],
  ])
    if (event[key] !== undefined)
      describe(`${label}: ${event[key]}${String(event[key]).endsWith(".") ? "" : "."}`);
  if (event.contractorOrganizationIds?.length)
    describe(`Contractors: ${organizationNames(event.contractorOrganizationIds)}.`);
  if (event.manufacturerOrganizationId)
    describe(`Train manufacturer: ${organizationNames([event.manufacturerOrganizationId])}.`);
  if (event.retrackedLengthM !== undefined)
    describe(`Track replaced: ${event.retrackedLengthM} m.`);
  if (
    subject.id === "q30930493" &&
    event.kind === "renameOrRebrand" &&
    event.date === "2017-07-15"
  ) {
    for (const [path, oldValue, newValue] of [
      ["trajectory.lengthM", 1189, 1244],
      ["trajectory.metrics.heightM", 52, 49],
      ["trajectory.metrics.maxSpeedKmh", 172, 180],
      ["trajectory.metrics.inversionsCount", 0, 1],
    ] as const)
      add(path, oldValue, newValue);
    result.title = "Rebuilt and renamed";
  }
  if (changes.length) result.changes = changes;
  const handled = new Set([
    "kind",
    "date",
    "dateCandidates",
    "description",
    "sources",
    "previousName",
    "newName",
    "previousStatus",
    "newStatus",
    "statusAfter",
    "temporary",
    "previousOwnerOrganizationIds",
    "newOwnerOrganizationIds",
    "previousAddress",
    "newAddress",
    "plannedPublicOpeningDate",
    "expectedReopeningDate",
    "endDate",
    "previousTrainDescription",
    "newTrainDescription",
    "contractorOrganizationIds",
    "manufacturerOrganizationId",
    "retrackedLengthM",
  ]);
  for (const key of Object.keys(event))
    if (!handled.has(key)) throw new Error(`Unhandled legacy history field ${key}`);
  return result;
}
function migrate(subject: unknown, schema?: z.core.$ZodType): void {
  if (Array.isArray(subject)) {
    subject.forEach((item, index) =>
      migrate(item, schema && historyFieldSchemas(schema, String(index))[0]),
    );
  } else if (subject && typeof subject === "object") {
    const record = subject as RecordValue;
    if (Array.isArray(record.history))
      record.history = record.history.map((event) => migrateEvent(event, schema, record));
    for (const [key, child] of Object.entries(record))
      if (key !== "history") migrate(child, schema && historyFieldSchemas(schema, key)[0]);
  }
}
for (const definition of Object.values(collections)) {
  for (const file of await readdir(definition.folder)) {
    if (!file.endsWith(".json")) continue;
    const path = `${definition.folder}/${file}`;
    const data = JSON.parse(await readFile(path, "utf8"));
    const before = JSON.stringify(data);
    migrate(data, definition.schema);
    if (JSON.stringify(data) === before) continue;
    const result = definition.schema.safeParse(data);
    if (!result.success) throw new Error(`${path}: ${JSON.stringify(result.error.issues)}`);
    changedFiles++;
    counts[definition.name] = (counts[definition.name] ?? 0) + 1;
    if (write) await writeFile(path, `${JSON.stringify(data, null, 2)}\n`);
  }
}
console.log(
  JSON.stringify(
    { mode: write ? "write" : "dry-run", changedFiles, eventCount, collections: counts },
    null,
    2,
  ),
);
