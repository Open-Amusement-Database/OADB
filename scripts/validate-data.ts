import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { collectionNames } from "../src/studio/core/collections";
import {
  parseEntryPath,
  validateRepository,
  type JsonRecord,
  type RepositoryEntry,
  type RepositoryIssue,
} from "../src/studio/core/repository";

async function walk(folder: string): Promise<string[]> {
  try {
    const items = await readdir(folder, { withFileTypes: true });
    return (
      await Promise.all(
        items.map((item) => {
          const child = path.join(folder, item.name);
          return item.isDirectory() ? walk(child) : [child];
        }),
      )
    ).flat();
  } catch {
    return [];
  }
}

function validateRideModelHierarchy(entries: RepositoryEntry[]): RepositoryIssue[] {
  const models = new Map(
    entries
      .filter((entry) => entry.collection === "rideModels" && typeof entry.data.id === "string")
      .map((entry) => [entry.data.id as string, entry]),
  );
  const issues: RepositoryIssue[] = [];
  for (const entry of models.values()) {
    const seen = new Set([entry.data.id as string]);
    let current: RepositoryEntry | undefined = entry;
    while (current && typeof current.data.parentRideModelId === "string") {
      const parentId = current.data.parentRideModelId;
      if (seen.has(parentId)) {
        issues.push({
          path: entry.path,
          field: "parentRideModelId",
          message: "Ride-model parent relationships must not contain a cycle",
        });
        break;
      }
      seen.add(parentId);
      current = models.get(parentId);
    }
  }
  return issues;
}

function validateAttractionRideModels(entries: RepositoryEntry[]): RepositoryIssue[] {
  const parentModelIds = new Set(
    entries
      .filter((entry) => entry.collection === "rideModels")
      .map((entry) => entry.data.parentRideModelId)
      .filter((id): id is string => typeof id === "string"),
  );
  const issues: RepositoryIssue[] = [];
  for (const entry of entries.filter((entry) => entry.collection === "attractions")) {
    const assignment = entry.data.rideModel;
    if (!assignment || typeof assignment !== "object" || Array.isArray(assignment)) continue;
    const rideModelId = (assignment as JsonRecord).rideModelId;
    if (typeof rideModelId !== "string") continue;
    const custom = (assignment as JsonRecord).customConfiguration === true;
    const hasChildModels = parentModelIds.has(rideModelId);
    if (custom && !hasChildModels)
      issues.push({
        path: entry.path,
        field: "rideModel.customConfiguration",
        message: "A custom configuration must reference a ride model with standardized children",
      });
    if (!custom && hasChildModels)
      issues.push({
        path: entry.path,
        field: "rideModel.rideModelId",
        message:
          "Reference a specific child ride model, or mark a custom installation with customConfiguration",
      });
  }
  return issues;
}

function validateLicenseCatalog(entries: RepositoryEntry[]): RepositoryIssue[] {
  const issues: RepositoryIssue[] = [];
  const canonicalUrls = new Map<string, RepositoryEntry>();
  const spdxIds = new Map<string, RepositoryEntry>();
  for (const entry of entries.filter((candidate) => candidate.collection === "licenses")) {
    if (typeof entry.data.canonicalUrl === "string") {
      const key = entry.data.canonicalUrl.replace(/\/$/, "").toLowerCase();
      const previous = canonicalUrls.get(key);
      if (previous)
        issues.push({
          path: entry.path,
          field: "canonicalUrl",
          message: `Duplicate canonical license URL (also in ${previous.path})`,
        });
      else canonicalUrls.set(key, entry);
    }
    if (typeof entry.data.spdxId === "string") {
      const key = entry.data.spdxId.toUpperCase();
      const previous = spdxIds.get(key);
      if (previous)
        issues.push({
          path: entry.path,
          field: "spdxId",
          message: `Duplicate SPDX identifier (also in ${previous.path})`,
        });
      else spdxIds.set(key, entry);
    }
  }
  return issues;
}

async function run() {
  const files = await walk(path.join(process.cwd(), "src/content"));
  const entries: RepositoryEntry[] = [];
  for (const absolutePath of files.filter((file) => file.endsWith(".json"))) {
    const relativePath = path.relative(process.cwd(), absolutePath).split(path.sep).join("/");
    const collection = parseEntryPath(relativePath);
    if (!collection) continue;
    entries.push({
      collection,
      path: relativePath,
      data: JSON.parse(await readFile(absolutePath, "utf8")) as JsonRecord,
    });
  }
  const publicFiles = await walk(path.join(process.cwd(), "public"));
  const repositoryPaths = new Set(
    publicFiles.map((file) => path.relative(process.cwd(), file).split(path.sep).join("/")),
  );
  const issues = [
    ...validateRepository(entries, repositoryPaths),
    ...validateRideModelHierarchy(entries),
    ...validateAttractionRideModels(entries),
    ...validateLicenseCatalog(entries),
  ];
  if (!issues.length) {
    console.log(
      `Data validation passed (${entries.length} entries across ${collectionNames.length} collections).`,
    );
    return;
  }
  console.error("Data validation failed:");
  for (const issue of issues)
    console.error(`- [${issue.path}]${issue.field ? ` ${issue.field}:` : ""} ${issue.message}`);
  process.exitCode = 1;
}
run().catch((error) => {
  console.error(error);
  process.exit(1);
});
