import { resolve } from "node:path";
import { readFile } from "node:fs/promises";
import { loadCatalog, type ContributionCatalog } from "./catalog";

// Cache only this deploy's immutable public snapshot.
let snapshot: Promise<ContributionCatalog> | undefined;
export function serverCatalog(url: URL): Promise<ContributionCatalog> {
  if (["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) return loadCatalog(url.origin);
  return (snapshot ??= readFile(resolve("dist/contribution-data.json"), "utf8")
    .then((text) => JSON.parse(text))
    .catch(() => {
      snapshot = undefined;
      throw new Error("Contribution catalog unavailable.");
    }));
}
