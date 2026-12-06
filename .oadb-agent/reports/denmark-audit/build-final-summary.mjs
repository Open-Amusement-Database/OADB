import { readdir, readFile, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../../..");
const load = async (file) => JSON.parse(await readFile(file, "utf8"));
const baseline = await load(path.join(import.meta.dirname, "baseline.json"));
const baselineIds = new Set(baseline.repositoryDenmarkAttractions.map((row) => row.id));
const run = promisify(execFile);
const { stdout: changedAttractionOutput } = await run(
  "git",
  ["diff", "--name-only", "--", "src/content/attractions"],
  { cwd: root },
);
const changedTrackedAttractionFiles = new Set(
  changedAttractionOutput.trim().split("\n").filter(Boolean),
);

const parks = await Promise.all(
  (await readdir(path.join(root, "src/content/parks")))
    .filter((file) => file.endsWith(".json"))
    .map(async (file) => ({ file, data: await load(path.join(root, "src/content/parks", file)) })),
);
const denmarkParks = parks.filter(({ data }) => data.address?.countryCode === "DK");
const parkIds = new Set(denmarkParks.map(({ data }) => data.id));
const attractions = (
  await Promise.all(
    (await readdir(path.join(root, "src/content/attractions")))
      .filter((file) => file.endsWith(".json"))
      .map(async (file) => ({
        file,
        data: await load(path.join(root, "src/content/attractions", file)),
      })),
  )
).filter(({ data }) => parkIds.has(data.parkId));
const restaurants = (
  await Promise.all(
    (await readdir(path.join(root, "src/content/restaurants")))
      .filter((file) => file.endsWith(".json"))
      .map(async (file) => ({
        file,
        data: await load(path.join(root, "src/content/restaurants", file)),
      })),
  )
).filter(({ data }) => parkIds.has(data.parkId));
const shops = (
  await Promise.all(
    (await readdir(path.join(root, "src/content/shops")))
      .filter((file) => file.endsWith(".json"))
      .map(async (file) => ({
        file,
        data: await load(path.join(root, "src/content/shops", file)),
      })),
  )
).filter(({ data }) => parkIds.has(data.parkId));

const fragmentFiles = (await readdir(path.join(import.meta.dirname, "parks"))).filter((file) =>
  file.endsWith(".json"),
);
const fragments = new Map();
for (const file of fragmentFiles) {
  const data = await load(path.join(import.meta.dirname, "parks", file));
  fragments.set(data.parkId ?? path.basename(file, ".json"), { file, data });
}
const outOfScope = await load(path.join(import.meta.dirname, "out-of-scope-repository-parks.json"));
for (const row of outOfScope.rows) {
  fragments.set(row.parkId, {
    file: "../out-of-scope-repository-parks.json",
    data: { ...row, completenessLanes: outOfScope.sharedLaneRule },
  });
}
const get = (object, dotted) => dotted.split(".").reduce((value, key) => value?.[key], object);
const officialCountPaths = [
  "inventoryBaseline.currentOfficialAttractionCount",
  "counts.officialCurrentAttractions",
  "inventoryReconciliation.officialCurrentRideCount",
  "inventoryReconciliation.canonicalCurrentRowCount",
  "inventoryReconciliation.officialAccountedAttractionCount",
  "inventoryBaseline.currentOfficialMapCount",
  "inventoryBaseline.currentOfficialActivityCount",
  "inventoryBaseline.currentOfficialEntityCount",
  "inventoryBaseline.currentOfficialActivityRosterCount",
  "inventoryBaseline.officialCurrentNamedActivityCount",
  "inventoryBaseline.appliedAttractionCount",
];
const urls = (value) => {
  const result = new Set();
  const walk = (node) => {
    if (typeof node === "string") {
      for (const url of node.match(/https?:\/\/[^\s"'<>\\)\]]+/g) ?? [])
        result.add(url.replace(/[.,;:]+$/, ""));
    } else if (Array.isArray(node)) node.forEach(walk);
    else if (node && typeof node === "object") Object.values(node).forEach(walk);
  };
  walk(value);
  return [...result].sort();
};
const reviewNodes = (value) => {
  const result = [];
  const walk = (node, location = "") => {
    if (!node || typeof node !== "object") return;
    for (const [key, child] of Object.entries(node)) {
      const childLocation = location ? `${location}.${key}` : key;
      if (/review|required|unresolved|notfound|limitation|conflict|gap/i.test(key)) {
        if (child !== null && child !== false && child !== "applied" && child !== "complete") {
          result.push({ location: childLocation, value: child });
        }
      } else if (
        key === "result" &&
        ["reviewRequired", "notFound", "unresolved", "conflicting"].includes(child)
      ) {
        result.push({ location, value: node });
      } else walk(child, childLocation);
    }
  };
  walk(value);
  return result.map((item) => {
    const text = `${item.location} ${JSON.stringify(item.value)}`.toLocaleLowerCase();
    const disposition = /schema|migration|merge|delete|scope approval|approval required/.test(text)
      ? "retained-explicit-approval-required"
      : /commons|image|license|sha-?1/.test(text)
        ? "reconciled-by-shared-commons-audit-or-retained-not-found"
        : /manufacturer|model|ride|coaster|installation/.test(text)
          ? "retained-as-unknown-pending-qualifying-evidence"
          : /owner|operator|organization|organisation|legal|cvr|ultimate/.test(text)
            ? "retained-shared-entity-evidence-gap"
            : /not.?found|unavailable|blocked|access|404|455|missing/.test(text)
              ? "retained-evidence-not-found-or-access-limited"
              : "retained-explicit-review-item";
    return { ...item, disposition };
  });
};

const rows = denmarkParks
  .map(({ file, data: park }) => {
    const owned = attractions.filter(({ data }) => data.parkId === park.id);
    const current = owned.filter(
      ({ data }) => !data.draft && ["operating", "seasonal"].includes(data.status),
    );
    const fragment = fragments.get(park.id);
    const officialCurrent = fragment
      ? (officialCountPaths
          .map((key) => get(fragment.data, key))
          .find((value) => Number.isInteger(value)) ?? null)
      : null;
    const created = owned.filter(({ data }) => !baselineIds.has(data.id)).length;
    const updated = owned.filter(
      ({ file: attractionFile, data }) =>
        baselineIds.has(data.id) &&
        changedTrackedAttractionFiles.has(`src/content/attractions/${attractionFile}`),
    ).length;
    return {
      parkId: park.id,
      name: park.name,
      parkFile: `src/content/parks/${file}`,
      parkStatus: park.status,
      draft: park.draft,
      officialCurrentAttractions: officialCurrent,
      accountedCurrentAttractions: current.length,
      repositoryAttractionsAllStatuses: owned.length,
      unresolvedDraftAttractions: owned
        .filter(({ data }) => data.draft)
        .map(({ data }) => ({ id: data.id, name: data.name, status: data.status })),
      createdAttractions: created,
      updatedBaselineAttractions: updated,
      remainingCurrentDiscrepancy:
        officialCurrent === null
          ? "reviewRequired/notFound"
          : Math.max(0, officialCurrent - current.length),
      repositoryOnlyCurrentExcess:
        officialCurrent === null
          ? "reviewRequired/notFound"
          : Math.max(0, current.length - officialCurrent),
      rideModelClassification: owned.reduce((sum, { data }) => {
        const key = data.rideModel ?? "missing";
        sum[key] = (sum[key] ?? 0) + 1;
        return sum;
      }, {}),
      restaurants: restaurants.filter(({ data }) => data.parkId === park.id).length,
      shops: shops.filter(({ data }) => data.parkId === park.id).length,
      fragment: fragment
        ? fragment.file.startsWith("../")
          ? `.oadb-agent/reports/denmark-audit/${fragment.file.slice(3)}`
          : `.oadb-agent/reports/denmark-audit/parks/${fragment.file}`
        : null,
      sourceUrls: fragment ? urls(fragment.data) : [],
      coordinatorReviewDisposition: fragment
        ? {
            status: "inspected-explicit-review-gates-retained",
            items: reviewNodes(fragment.data),
          }
        : { status: "missing-fragment" },
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, "da"));
const allReviewItems = rows.flatMap((row) => row.coordinatorReviewDisposition.items ?? []);

const totals = {
  parks: rows.length,
  nonDraftParks: rows.filter((row) => !row.draft).length,
  attractions: attractions.length,
  unresolvedDraftAttractions: attractions.filter(({ data }) => data.draft).length,
  createdAttractions: attractions.filter(({ data }) => !baselineIds.has(data.id)).length,
  updatedBaselineAttractions: attractions.filter(
    ({ file, data }) =>
      baselineIds.has(data.id) &&
      changedTrackedAttractionFiles.has(`src/content/attractions/${file}`),
  ).length,
  currentNonDraftAttractions: attractions.filter(
    ({ data }) => !data.draft && ["operating", "seasonal"].includes(data.status),
  ).length,
  currentAttractionsIncludingExplicitDrafts: attractions.filter(({ data }) =>
    ["operating", "seasonal"].includes(data.status),
  ).length,
  explicitRideModelClassifications: attractions.filter(({ data }) => data.rideModel !== undefined)
    .length,
  missingRideModelClassifications: attractions.filter(({ data }) => data.rideModel === undefined)
    .length,
  restaurants: restaurants.length,
  shops: shops.length,
  parksWithNumericOfficialCount: rows.filter((row) =>
    Number.isInteger(row.officialCurrentAttractions),
  ).length,
  parksWithExplicitReviewCount: rows.filter((row) => row.officialCurrentAttractions === null)
    .length,
  numericCurrentDiscrepancyTotal: rows.reduce(
    (sum, row) =>
      sum +
      (typeof row.remainingCurrentDiscrepancy === "number" ? row.remainingCurrentDiscrepancy : 0),
    0,
  ),
  officialCurrentAttractionsTotalForNumericParks: rows.reduce(
    (sum, row) =>
      sum + (Number.isInteger(row.officialCurrentAttractions) ? row.officialCurrentAttractions : 0),
    0,
  ),
  accountedCurrentAttractionsForNumericParks: rows.reduce(
    (sum, row) =>
      sum +
      (Number.isInteger(row.officialCurrentAttractions) ? row.accountedCurrentAttractions : 0),
    0,
  ),
  repositoryOnlyCurrentExcessTotal: rows.reduce(
    (sum, row) =>
      sum +
      (typeof row.repositoryOnlyCurrentExcess === "number" ? row.repositoryOnlyCurrentExcess : 0),
    0,
  ),
  coordinatorReviewedItems: allReviewItems.length,
  coordinatorReviewDispositions: allReviewItems.reduce((sum, row) => {
    sum[row.disposition] = (sum[row.disposition] ?? 0) + 1;
    return sum;
  }, {}),
};
await writeFile(
  path.join(import.meta.dirname, "final-quantitative-summary.json"),
  `${JSON.stringify({ generatedAt: new Date().toISOString(), baseline, totals, parks: rows }, null, 2)}\n`,
);
console.log(JSON.stringify(totals, null, 2));
