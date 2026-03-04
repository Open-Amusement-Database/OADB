import { mkdir, readdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const CONTENT_ROOT = path.join(process.cwd(), "src/content");
const REPORT_PATH = path.join(process.cwd(), "reports", "wikidata-ingest-report.json");
const WIKIDATA_SPARQL_ENDPOINT = "https://query.wikidata.org/sparql";

type IngestFailure = {
  entityType: "park" | "resort" | "attraction";
  qid?: string;
  label?: string;
  reason: string;
  source: "query" | "ingest";
};

type ParsedArgs = {
  pageSize: number;
  maxParkPages?: number;
  maxAttractionPages?: number;
  skipAttractions: boolean;
};

type SparqlBindingValue = { type: string; value: string };
type SparqlBinding = Record<string, SparqlBindingValue | undefined>;
type SparqlResponse = {
  results?: {
    bindings?: SparqlBinding[];
  };
};

const taxonomyRecords = [
  {
    id: "roller-coaster",
    slug: "roller-coaster",
    kind: "attractionType",
    name: { en: "Roller Coaster" },
  },
  { id: "dark-ride", slug: "dark-ride", kind: "attractionType", name: { en: "Dark Ride" } },
  { id: "water-ride", slug: "water-ride", kind: "attractionType", name: { en: "Water Ride" } },
  { id: "chain-lift", slug: "chain-lift", kind: "liftMechanism", name: { en: "Chain Lift" } },
  {
    id: "friction-wheel-launch",
    slug: "friction-wheel-launch",
    kind: "launchType",
    name: { en: "Friction Wheel Launch" },
  },
  {
    id: "camelback-hill",
    slug: "camelback-hill",
    kind: "coasterElement",
    name: { en: "Camelback Hill" },
  },
  { id: "operating", slug: "operating", kind: "parkStatus", name: { en: "Operating" } },
  {
    id: "attraction-operating",
    slug: "attraction-operating",
    kind: "attractionStatus",
    name: { en: "Operating" },
  },
  { id: "estimated", slug: "estimated", kind: "throughputMethod", name: { en: "Estimated" } },
] as const;

function parseArgs(argv: string[]): ParsedArgs {
  const args: ParsedArgs = {
    pageSize: 250,
    skipAttractions: false,
  };

  for (const arg of argv) {
    if (arg.startsWith("--page-size=")) {
      args.pageSize = Math.max(1, Number(arg.split("=")[1] ?? "250"));
    } else if (arg.startsWith("--max-park-pages=")) {
      args.maxParkPages = Math.max(1, Number(arg.split("=")[1] ?? "1"));
    } else if (arg.startsWith("--max-attraction-pages=")) {
      args.maxAttractionPages = Math.max(1, Number(arg.split("=")[1] ?? "1"));
    } else if (arg === "--skip-attractions") {
      args.skipAttractions = true;
    }
  }

  return args;
}

function extractQid(uri: string): string | undefined {
  const qid = uri.split("/").pop();
  if (!qid || !/^Q\d+$/.test(qid)) {
    return undefined;
  }
  return qid;
}

function toKebabCase(value: string): string {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  return cleaned || "unknown";
}

async function runSparqlQuery(query: string, retries = 3): Promise<SparqlBinding[]> {
  const url = `${WIKIDATA_SPARQL_ENDPOINT}?format=json&query=${encodeURIComponent(query)}`;
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(url, {
        headers: {
          accept: "application/sparql-results+json",
          "user-agent": "oadb-wikidata-ingest/0.2",
        },
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const payload = (await response.json()) as SparqlResponse;
      return payload.results?.bindings ?? [];
    } catch (error) {
      if (attempt === retries) {
        throw error;
      }
      console.warn(`[sparql] attempt ${attempt} failed, retrying...`);
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    } finally {
      clearTimeout(timeout);
    }
  }
  return [];
}

function parksAndResortsQuery(offset: number, limit: number) {
  return `
PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>

SELECT DISTINCT ?entity ?entityLabel ?entityDescription ?entityType ?countryCode ?localityLabel WHERE {
  VALUES ?entityType { wd:Q194195 wd:Q1207283 }
  ?entity wdt:P31/wdt:P279* ?entityType .
  OPTIONAL {
    ?entity wdt:P17 ?country .
    ?country wdt:P297 ?countryCode .
  }
  OPTIONAL {
    ?entity wdt:P131 ?locality .
    ?locality rdfs:label ?localityLabel .
    FILTER(LANG(?localityLabel) = "en")
  }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
LIMIT ${limit}
OFFSET ${offset}
`;
}

function attractionsQuery(offset: number, limit: number) {
  return `
PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX wdt: <http://www.wikidata.org/prop/direct/>

SELECT DISTINCT ?attraction ?attractionLabel ?attractionDescription ?parent ?isCoaster WHERE {
  VALUES ?parentType { wd:Q194195 wd:Q1207283 }
  ?parent wdt:P31/wdt:P279* ?parentType .
  {
    ?attraction wdt:P131 ?parent .
  } UNION {
    ?attraction wdt:P361 ?parent .
  }
  ?attraction wdt:P31/wdt:P279* wd:Q570116 .
  BIND(EXISTS { ?attraction wdt:P31/wdt:P279* wd:Q11446 } AS ?isCoaster)
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
LIMIT ${limit}
OFFSET ${offset}
`;
}

async function ensureDir(collection: string) {
  await mkdir(path.join(CONTENT_ROOT, collection), { recursive: true });
}

async function writeCollectionRecord(collection: string, filename: string, data: unknown) {
  await ensureDir(collection);
  const filePath = path.join(CONTENT_ROOT, collection, `${filename}.json`);
  await writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

async function clearGeneratedCollectionFiles(collection: "parks" | "resorts" | "attractions") {
  const folder = path.join(CONTENT_ROOT, collection);
  await ensureDir(collection);
  const files = await readdir(folder);
  for (const file of files) {
    if (file.startsWith("wd-") && file.endsWith(".json")) {
      await unlink(path.join(folder, file));
    }
  }
}

async function run() {
  const args = parseArgs(process.argv.slice(2));
  const failures: IngestFailure[] = [];
  const parentQidToEntityId = new Map<string, string>();
  const seenEntityQids = new Set<string>();
  const seenAttractionQids = new Set<string>();

  await clearGeneratedCollectionFiles("parks");
  await clearGeneratedCollectionFiles("resorts");
  await clearGeneratedCollectionFiles("attractions");

  console.log("[ingest] starting parks/resorts import");
  let parkPageIndex = 0;
  let rawEntityCount = 0;
  let ingestedParkCount = 0;
  let ingestedResortCount = 0;

  while (true) {
    parkPageIndex += 1;
    if (args.maxParkPages && parkPageIndex > args.maxParkPages) {
      console.log(`[parks/resorts] reached max pages (${args.maxParkPages}), stopping page loop`);
      break;
    }

    const offset = (parkPageIndex - 1) * args.pageSize;
    let bindings: SparqlBinding[] = [];
    try {
      bindings = await runSparqlQuery(parksAndResortsQuery(offset, args.pageSize));
    } catch (error) {
      failures.push({
        entityType: "park",
        reason: `query failed for page ${parkPageIndex}: ${String(error)}`,
        source: "query",
      });
      break;
    }

    rawEntityCount += bindings.length;
    console.log(
      `[parks/resorts] page ${parkPageIndex} fetched ${bindings.length} rows (raw total ${rawEntityCount})`,
    );

    if (bindings.length === 0) {
      break;
    }

    for (const binding of bindings) {
      const entityUri = binding.entity?.value;
      const entityType = binding.entityType?.value;
      const label = binding.entityLabel?.value ?? "";
      const description = binding.entityDescription?.value;
      const countryCode = (binding.countryCode?.value ?? "ZZ").toUpperCase();
      const locality = binding.localityLabel?.value ?? "Unknown";

      if (!entityUri || !entityType) {
        failures.push({
          entityType: "park",
          label,
          reason: "missing entity uri or entity type",
          source: "ingest",
        });
        continue;
      }

      const qid = extractQid(entityUri);
      if (!qid) {
        failures.push({
          entityType: "park",
          label,
          reason: "entity uri did not map to QID",
          source: "ingest",
        });
        continue;
      }

      if (seenEntityQids.has(qid)) {
        continue;
      }
      seenEntityQids.add(qid);

      const isPark = entityType.endsWith("/Q194195");
      const collection = isPark ? "parks" : "resorts";
      const entityId = `wd-${qid.toLowerCase()}`;
      const slug = `${toKebabCase(label || qid)}-${qid.toLowerCase()}`;
      parentQidToEntityId.set(qid, entityId);

      try {
        if (isPark) {
          await writeCollectionRecord(collection, entityId, {
            id: entityId,
            slug,
            wikidataId: qid,
            name: label || qid,
            status: "operating",
            address: {
              locality,
              countryCode: /^[A-Z]{2}$/.test(countryCode) ? countryCode : "ZZ",
            },
            notes: description,
          });
          ingestedParkCount += 1;
        } else {
          await writeCollectionRecord(collection, entityId, {
            id: entityId,
            slug,
            wikidataId: qid,
            name: label || qid,
            address: {
              locality,
              countryCode: /^[A-Z]{2}$/.test(countryCode) ? countryCode : "ZZ",
            },
            notes: description,
          });
          ingestedResortCount += 1;
        }
      } catch (error) {
        failures.push({
          entityType: isPark ? "park" : "resort",
          qid,
          label,
          reason: `write failed: ${String(error)}`,
          source: "ingest",
        });
      }
    }

    if (bindings.length < args.pageSize) {
      break;
    }
  }

  let rawAttractionCount = 0;
  let ingestedAttractionCount = 0;
  if (!args.skipAttractions) {
    console.log("[ingest] starting attractions import");
    let attractionPageIndex = 0;

    while (true) {
      attractionPageIndex += 1;
      if (args.maxAttractionPages && attractionPageIndex > args.maxAttractionPages) {
        console.log(
          `[attractions] reached max pages (${args.maxAttractionPages}), stopping page loop`,
        );
        break;
      }

      const offset = (attractionPageIndex - 1) * args.pageSize;
      let bindings: SparqlBinding[] = [];
      try {
        bindings = await runSparqlQuery(attractionsQuery(offset, args.pageSize));
      } catch (error) {
        failures.push({
          entityType: "attraction",
          reason: `query failed for page ${attractionPageIndex}: ${String(error)}`,
          source: "query",
        });
        break;
      }

      rawAttractionCount += bindings.length;
      console.log(
        `[attractions] page ${attractionPageIndex} fetched ${bindings.length} rows (raw total ${rawAttractionCount})`,
      );

      if (bindings.length === 0) {
        break;
      }

      for (const binding of bindings) {
        const attractionUri = binding.attraction?.value;
        const label = binding.attractionLabel?.value ?? "";
        const description = binding.attractionDescription?.value;
        const parentUri = binding.parent?.value;
        const isCoaster = binding.isCoaster?.value === "true";

        if (!attractionUri || !parentUri) {
          failures.push({
            entityType: "attraction",
            label,
            reason: "missing attraction uri or parent uri",
            source: "ingest",
          });
          continue;
        }

        const attractionQid = extractQid(attractionUri);
        const parentQid = extractQid(parentUri);
        if (!attractionQid || !parentQid) {
          failures.push({
            entityType: "attraction",
            label,
            reason: "uri did not map to QID",
            source: "ingest",
          });
          continue;
        }

        if (seenAttractionQids.has(attractionQid)) {
          continue;
        }
        seenAttractionQids.add(attractionQid);

        const parentId = parentQidToEntityId.get(parentQid);
        if (!parentId) {
          failures.push({
            entityType: "attraction",
            qid: attractionQid,
            label,
            reason: `parent ${parentQid} was not ingested as park/resort`,
            source: "ingest",
          });
          continue;
        }

        const entityId = `wd-${attractionQid.toLowerCase()}`;
        const slug = `${toKebabCase(label || attractionQid)}-${attractionQid.toLowerCase()}`;

        try {
          await writeCollectionRecord("attractions", entityId, {
            id: entityId,
            slug,
            wikidataId: attractionQid,
            parkId: parentId,
            name: label || attractionQid,
            type: isCoaster ? "rollerCoaster" : "other",
            status: "operating",
            description,
            ...(isCoaster ? { coaster: {} } : {}),
          });
          ingestedAttractionCount += 1;
        } catch (error) {
          failures.push({
            entityType: "attraction",
            qid: attractionQid,
            label,
            reason: `write failed: ${String(error)}`,
            source: "ingest",
          });
        }
      }

      if (bindings.length < args.pageSize) {
        break;
      }
    }
  }

  for (const tax of taxonomyRecords) {
    await writeCollectionRecord("taxonomy", tax.slug, tax);
  }

  await mkdir(path.dirname(REPORT_PATH), { recursive: true });
  const report = {
    generatedAt: new Date().toISOString(),
    args,
    summary: {
      parksIngested: ingestedParkCount,
      resortsIngested: ingestedResortCount,
      attractionsIngested: ingestedAttractionCount,
      rawParkResortRows: rawEntityCount,
      rawAttractionRows: rawAttractionCount,
      failures: failures.length,
    },
    failures,
  };
  await writeFile(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`, "utf8");

  console.log("[ingest] completed");
  console.log(
    `[summary] parks=${ingestedParkCount}, resorts=${ingestedResortCount}, attractions=${ingestedAttractionCount}, failures=${failures.length}`,
  );
  if (failures.length > 0) {
    console.log("[summary] failed entities (first 20):");
    for (const failure of failures.slice(0, 20)) {
      console.log(
        `  - [${failure.entityType}] ${failure.qid ?? "unknown"} ${failure.label ?? ""} :: ${failure.reason}`,
      );
    }
    console.log(`[summary] full report written to ${REPORT_PATH}`);
  }
}

run().catch((error) => {
  console.error("[fatal] unexpected top-level failure", error);
  process.exit(1);
});
