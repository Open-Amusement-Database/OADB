import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { SearchIndex } from "./search";

let index: SearchIndex | undefined;

export async function loadSearchIndex(url: URL): Promise<SearchIndex> {
  // Astro serves current content dynamically in dev. The last build may be stale or missing.
  if (process.env.NODE_ENV === "development") {
    const response = await fetch(`http://localhost:${url.port}/search-index.json`);
    if (!response.ok) throw new Error("Search index unavailable");
    return response.json();
  }

  return (index ??= JSON.parse(readFileSync(resolve("dist/search-index.json"), "utf8")));
}
