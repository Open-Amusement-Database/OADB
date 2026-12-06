import { isNoDerivatives } from "../lib/photo-license";
import type { RepositoryEntry } from "./core/repository";

export interface PhotoPermissionChoice {
  entry: RepositoryEntry;
  summary: string;
}

interface LicenseFacts {
  shortName: string;
  spdxId: string;
  id: string;
  kind: string;
  version: unknown;
  requiresAttribution: boolean;
  requiresShareAlike: boolean;
  draft: boolean;
}

const permissionChoices: Array<{
  summary: string;
  match: (license: LicenseFacts) => boolean;
}> = [
  {
    summary: "People can reuse and adapt these photos",
    match: (license) =>
      license.kind === "license" &&
      license.requiresAttribution &&
      !license.requiresShareAlike &&
      !hasNoDerivativesLicense(license),
  },
  {
    summary: "People can reuse and adapt these photos, if they share adaptations the same way",
    match: (license) =>
      license.kind === "license" && license.requiresShareAlike && !hasNoDerivativesLicense(license),
  },
  {
    summary: "People can use these photos with no conditions",
    match: (license) => license.kind === "publicDomainDedication",
  },
];

function facts(entry: RepositoryEntry): LicenseFacts {
  const data = entry.data;
  return {
    shortName: typeof data.shortName === "string" ? data.shortName : "",
    spdxId: typeof data.spdxId === "string" ? data.spdxId : "",
    id: typeof data.id === "string" ? data.id : "",
    kind: typeof data.kind === "string" ? data.kind : "",
    version: data.version,
    requiresAttribution: data.requiresAttribution === true,
    requiresShareAlike: data.requiresShareAlike === true,
    draft: data.draft === true,
  };
}

function hasNoDerivativesLicense(license: LicenseFacts) {
  return isNoDerivatives(`${license.shortName} ${license.spdxId} ${license.id}`);
}

function versionParts(value: unknown) {
  return typeof value === "string" ? value.split(".").map((part) => Number(part) || 0) : [];
}

function byNewestVersion(left: RepositoryEntry, right: RepositoryEntry) {
  const a = versionParts(facts(left).version);
  const b = versionParts(facts(right).version);
  const length = Math.max(a.length, b.length);
  for (let index = 0; index < length; index += 1) {
    const difference = (a[index] ?? 0) - (b[index] ?? 0);
    if (difference) return difference;
  }
  return facts(left).shortName.localeCompare(facts(right).shortName);
}

/** Current permission choices for new photos, plus the specific licenses left over. */
export function photoPermissionChoices(licenses: RepositoryEntry[]) {
  const published = licenses.filter((entry) => !facts(entry).draft);
  const featured: PhotoPermissionChoice[] = [];
  const chosen = new Set<RepositoryEntry>();
  for (const choice of permissionChoices) {
    const best = published
      .filter((entry) => choice.match(facts(entry)))
      .sort(byNewestVersion)
      .at(-1);
    if (!best || chosen.has(best)) continue;
    chosen.add(best);
    featured.push({ entry: best, summary: choice.summary });
  }
  const others = published
    .filter((entry) => !chosen.has(entry))
    .sort((left, right) => facts(left).shortName.localeCompare(facts(right).shortName));
  return { featured, others };
}
