import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const reportRoot = import.meta.dirname;
const parkRoot = path.join(reportRoot, "parks");
const sourceFiles = (await readdir(parkRoot))
  .filter((file) => file.endsWith(".json"))
  .map((file) => path.join(parkRoot, file));
for (const file of await readdir(reportRoot)) {
  if (/^shared-(?!commons-).*-audit\.json$/.test(file))
    sourceFiles.push(path.join(reportRoot, file));
}

const occurrences = new Map();
for (const file of sourceFiles) {
  const document = JSON.parse(await readFile(file, "utf8"));
  const found = new Set();
  const walk = (node, key = "") => {
    if (typeof node === "string") {
      const candidates =
        node.startsWith("http") || /url|source|evidence|reference|checked/i.test(key)
          ? (node.match(/https?:\/\/[^\s"'<>\\]+/g) ?? [])
          : [];
      for (const raw of candidates) found.add(raw.replace(/[,;:]+$/, ""));
    } else if (Array.isArray(node)) node.forEach((child) => walk(child, key));
    else if (node && typeof node === "object") {
      for (const [childKey, child] of Object.entries(node)) walk(child, childKey);
    }
  };
  walk(document);
  for (const url of found) {
    const relative = path.relative(path.resolve(reportRoot, "../../.."), file);
    const files = occurrences.get(url) ?? new Set();
    files.add(relative);
    occurrences.set(url, files);
  }
}

const urls = [...occurrences.keys()].sort();
const results = Array(urls.length);
let cursor = 0;
const workers = Array.from({ length: 12 }, async () => {
  while (cursor < urls.length) {
    const index = cursor++;
    const url = urls[index];
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20_000);
    try {
      const response = await fetch(url, {
        redirect: "follow",
        signal: controller.signal,
        headers: {
          "user-agent": "OADB Denmark evidence audit/1.0 (+https://github.com/park-data/oadb)",
          accept: "text/html,application/json,application/pdf,*/*;q=0.8",
        },
      });
      results[index] = {
        url,
        status: response.status,
        finalUrl: response.url,
        outcome:
          response.status >= 200 && response.status < 400
            ? "reachable"
            : [401, 403, 405, 409, 418, 423, 429, 451, 455].includes(response.status)
              ? "accessBlocked"
              : "httpFailure",
        files: [...occurrences.get(url)].sort(),
      };
      await response.body?.cancel();
    } catch (error) {
      results[index] = {
        url,
        status: null,
        outcome: error?.name === "AbortError" ? "timeout" : "networkFailure",
        error: String(error?.message ?? error),
        files: [...occurrences.get(url)].sort(),
      };
    } finally {
      clearTimeout(timeout);
    }
  }
});
await Promise.all(workers);

const counts = results.reduce((sum, row) => {
  sum[row.outcome] = (sum[row.outcome] ?? 0) + 1;
  return sum;
}, {});
let manualFollowUp = null;
try {
  manualFollowUp = JSON.parse(
    await readFile(path.join(reportRoot, "source-url-validation.json"), "utf8"),
  ).manualFollowUp;
} catch {
  // The generated report may not exist on the first run.
}
const report = {
  generatedAt: new Date().toISOString(),
  method:
    "GET with redirects, a 20-second timeout, and an audit user agent. Access-blocked outcomes preserve exact source URLs but are not interpreted as evidence failure because several official sites reject automated clients.",
  sourceFileCount: sourceFiles.length,
  uniqueUrlCount: results.length,
  counts,
  unresolved: results.filter((row) => !["reachable", "accessBlocked"].includes(row.outcome)),
  results,
  ...(manualFollowUp ? { manualFollowUp } : {}),
};
await writeFile(
  path.join(reportRoot, "source-url-validation.json"),
  `${JSON.stringify(report, null, 2)}\n`,
);
console.log(`Validated ${results.length} exact URLs: ${JSON.stringify(counts)}`);
