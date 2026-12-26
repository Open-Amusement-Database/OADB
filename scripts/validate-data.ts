import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { collectionNames } from "../src/studio/core/collections";
import {
  parseEntryPath,
  validateRepository,
  validateAttractionRideModels,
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
    // The Studio registry resolves news subjects and images, including source images.
    // Shared validation resolves dated owners and operators, including those of travelling rides.
    // It checks each attraction appearance against its own installation and event edition.
    // Shared checks also cover event membership (including dated appearances), show/run locations
    // and park-region containment, featured installations and attraction conversion chains.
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
