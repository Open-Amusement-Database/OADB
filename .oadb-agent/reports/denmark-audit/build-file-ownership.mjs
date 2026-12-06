import { execFile } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../../..");
const run = promisify(execFile);
const { stdout } = await run("git", ["status", "--porcelain=v1", "-z", "--untracked-files=all"], {
  cwd: root,
  encoding: "buffer",
  maxBuffer: 50 * 1024 * 1024,
});
const paths = stdout
  .toString("utf8")
  .split("\0")
  .filter(Boolean)
  .map((row) => row.slice(3));
for (const generated of [
  ".oadb-agent/reports/denmark-audit/file-ownership.json",
  ".oadb-agent/reports/denmark-audit/build-file-ownership.mjs",
]) {
  if (!paths.includes(generated)) paths.push(generated);
}

const parkOwners = new Map(
  Object.entries({
    q593464: "/root/djurs_sommerland",
    q1063513: "/root/legoland_billund",
    q110289: "/root/tivoli_gardens",
    q892017: "/root/bonbon_land",
    q1688118: "/root/bonbon_land",
    q1159506: "/root/bonbon_land",
    q19588537: "/root/bonbon_land",
    cirkusland: "/root/tivoli_friheden",
    "family-fun-park-marielyst": "/root/bonbon_land",
    "wow-park-billund": "/root/bonbon_land",
    "wow-park-skjern": "/root/bonbon_land",
    "birkegaardens-haver": "/root/farup_sommerland",
    "madsby-legepark": "/root/farup_sommerland",
    q125316: "/root/farup_sommerland",
    q12336409: "/root/farup_sommerland",
    q22087791: "/root/farup_sommerland",
    "adventure-park-ringkobing": "/root/farup_sommerland",
    "golf-fun-park-marielyst": "/root/farup_sommerland",
    "gorilla-park-svendborg": "/root/farup_sommerland",
    "wild-n-fun-holstebro": "/root/farup_sommerland",
    "kalvehave-labyrintpark": "/root/farup_sommerland",
    labyrinthia: "/root/farup_sommerland",
    sagaland: "/root/farup_sommerland",
    verdenskortet: "/root/farup_sommerland",
    "fun-park-hirtshals": "/root/tivoli_friheden",
    q3529963: "/root/tivoli_friheden",
    q6206829: "/root/tivoli_friheden",
    q1777677: "/root/tivoli_friheden",
    "event-park-danmark": "/root/tivoli_friheden",
    "family-farm-fun-park": "/root/tivoli_friheden",
    "romo-lege-og-labyrintpark": "/root/tivoli_friheden",
    "karolinelund-tivoliland": "/root/tivoli_friheden",
    "varde-sommerland": "/root/tivoli_friheden",
    "velling-kollers-eventyrhave": "/root/tivoli_friheden",
    "romo-lege-og-hesteland": "/root/tivoli_friheden",
  }),
);
const modelOwners = new Map(
  Object.entries({
    intamin: "/root/farup_sommerland",
    zierer: "/root/farup_sommerland",
    vekoma: "/root/farup_sommerland",
    gerstlauer: "/root/farup_sommerland",
    "mack-rides": "/root/tivoli_friheden",
    "parques-reunidos": "/root/tivoli_friheden",
  }),
);

const json = async (relative) => {
  try {
    return JSON.parse(await readFile(path.join(root, relative), "utf8"));
  } catch {
    return null;
  }
};
const assign = async (relative) => {
  if (
    relative.startsWith("public/uploads/") ||
    relative.startsWith("src/content/images/") ||
    relative.startsWith("src/content/licenses/") ||
    /^\.oadb-agent\/reports\/denmark-audit\/(?:.*commons|commons-.*|search-commons|import-commons|retry-commons|search-missing-commons)/i.test(
      relative,
    )
  ) {
    return { owner: "/root/osm_candidate_triage", basis: "Commons image audit" };
  }
  if (relative.startsWith(".oadb-agent/reports/denmark-audit/parks/")) {
    const data = await json(relative);
    const owner = parkOwners.get(data?.parkId);
    return owner
      ? { owner, basis: `park fragment ${data.parkId}` }
      : { owner: "/root", basis: "coordinator-owned park/historical fragment" };
  }
  if (/^src\/content\/(parks|attractions|restaurants|shops)\//.test(relative)) {
    const data = await json(relative);
    const parkId = relative.startsWith("src/content/parks/") ? data?.id : data?.parkId;
    const owner = parkOwners.get(parkId);
    return owner
      ? { owner, basis: `assigned park ${parkId}` }
      : { owner: "/root", basis: `coordinator-owned park ${parkId ?? "unknown"}` };
  }
  if (/^src\/content\/(organizations|rideModels)\//.test(relative)) {
    const stem = path.basename(relative, ".json");
    return {
      owner: modelOwners.get(stem) ?? "/root/osm_candidate_triage",
      basis: modelOwners.has(stem)
        ? "named shared organization/model audit"
        : "consolidated remaining manufacturer/model audit",
    };
  }
  if (relative.startsWith(".oadb-agent/reports/denmark-audit/shared-park-organization")) {
    return { owner: "/root/tivoli_friheden", basis: "shared park-organization audit" };
  }
  if (/^\.oadb-agent\/reports\/denmark-audit\/shared-(intamin|zierer|vekoma|gerstlauer)/.test(relative)) {
    return { owner: "/root/farup_sommerland", basis: "named shared model audit" };
  }
  if (relative.startsWith(".oadb-agent/reports/denmark-audit/shared-mack")) {
    return { owner: "/root/tivoli_friheden", basis: "shared Mack audit" };
  }
  if (/^\.oadb-agent\/reports\/denmark-audit\/shared-.*(?:manufacturer|model)/.test(relative)) {
    return { owner: "/root/osm_candidate_triage", basis: "remaining shared model audit" };
  }
  return { owner: "/root", basis: "coordinator integration, gate, or global report" };
};

const files = [];
for (const relative of [...new Set(paths)].sort())
  files.push({ path: relative, ...(await assign(relative)) });
const duplicatePaths = files
  .map((row) => row.path)
  .filter((value, index, all) => all.indexOf(value) !== index);
const report = {
  generatedAt: new Date().toISOString(),
  rule: "Every changed or untracked path has one final accountable owner. Shared follow-up passes are contributions reviewed by that final owner, not additional ownership assignments.",
  changedFileCount: files.length,
  owners: files.reduce((sum, row) => {
    sum[row.owner] = (sum[row.owner] ?? 0) + 1;
    return sum;
  }, {}),
  unassigned: files.filter((row) => !row.owner),
  duplicatePaths,
  files,
};
await writeFile(
  path.join(import.meta.dirname, "file-ownership.json"),
  `${JSON.stringify(report, null, 2)}\n`,
);
console.log(
  `Ownership mapped for ${files.length} files; ${report.unassigned.length} unassigned; ${duplicatePaths.length} duplicates.`,
);
