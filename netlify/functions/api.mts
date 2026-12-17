import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { handleApi, type ApiDatabase } from "../../src/lib/public-api";
import type { SearchEntry } from "../../src/lib/search";

let db: DatabaseSync | undefined;
let searchIndex: SearchEntry[] | undefined;

export default function api(request: Request) {
  return handleApi(request, {
    db: (db ??= new DatabaseSync(resolve("generated/query.sqlite"), {
      readOnly: true,
    })) as ApiDatabase,
    searchIndex: () =>
      (searchIndex ??= JSON.parse(readFileSync(resolve("dist/search-index.json"), "utf8"))),
  });
}

export const config = {
  path: "/api/v1/*",
  // Full records are static files.
  excludedPath: ["/api/v1/*/*.json"],
  rateLimit: {
    action: "rate_limit",
    aggregateBy: ["ip", "domain"],
    windowLimit: 120,
    windowSize: 60,
  },
};
