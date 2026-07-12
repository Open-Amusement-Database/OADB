import { mkdir, readdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  createOpenStreetMapLocationClient,
  type OpenStreetMapLocation,
} from "./location/openstreetmap";

const CONTENT_ROOT = path.join(process.cwd(), "src/content");
const REPORT_PATH = path.join(process.cwd(), "reports", "wikidata-ingest-report.json");
const WIKIDATA_SPARQL_ENDPOINT = "https://query.wikidata.org/sparql";

type IngestFailure = {
  entityType: "park" | "destination" | "attraction";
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
  detailBatchSize: number;
  attractionConcurrency: number;
  countries?: string[];
  skipAdministrativeRegions: boolean;
  nominatimUrl?: string;
  nominatimDelayMs: number;
};

type SparqlBindingValue = { type: string; value: string };
type SparqlBinding = Record<string, SparqlBindingValue | undefined>;
type SparqlResponse = {
  results?: {
    bindings?: SparqlBinding[];
  };
};

type ParkOrDestinationType = "park" | "destination";
type EntityIndexRow = { qid: string; entityType: ParkOrDestinationType };
type EntityDetails = {
  qid: string;
  label?: string;
  description?: string;
  countryCode?: string;
  countryQid?: string;
  localityLabel?: string;
  localityQid?: string;
  geo?: {
    lat: number;
    lng: number;
  };
};
type CountryRow = { qid: string; countryCode?: string; label?: string };
type EntityClassRow = { qid: string; entityType: ParkOrDestinationType };
type LabelMap = Map<string, string>;

type JsonRecord = Record<string, unknown>;
type CollectionName = "parks" | "destinations" | "attractions";
type CollectionRecord = {
  fileStem: string;
  data: JsonRecord;
};
type CollectionState = {
  collection: CollectionName;
  byFileStem: Map<string, CollectionRecord>;
  byId: Map<string, CollectionRecord>;
  byWikidataId: Map<string, CollectionRecord>;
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
    pageSize: 100,
    skipAttractions: false,
    detailBatchSize: 40,
    attractionConcurrency: 4,
    skipAdministrativeRegions: false,
    nominatimDelayMs: 15_000,
  };

  for (const arg of argv) {
    if (arg.startsWith("--page-size=")) {
      args.pageSize = Math.max(1, Number(arg.split("=")[1] ?? "100"));
    } else if (arg.startsWith("--max-park-pages=")) {
      args.maxParkPages = Math.max(1, Number(arg.split("=")[1] ?? "1"));
    } else if (arg.startsWith("--max-attraction-pages=")) {
      args.maxAttractionPages = Math.max(1, Number(arg.split("=")[1] ?? "1"));
    } else if (arg.startsWith("--detail-batch-size=")) {
      args.detailBatchSize = Math.max(1, Number(arg.split("=")[1] ?? "40"));
    } else if (arg.startsWith("--attraction-concurrency=")) {
      args.attractionConcurrency = Math.max(1, Number(arg.split("=")[1] ?? "4"));
    } else if (arg === "--skip-attractions") {
      args.skipAttractions = true;
    } else if (arg.startsWith("--countries=")) {
      args.countries = (arg.split("=")[1] ?? "")
        .split(",")
        .map((value) => value.trim().toUpperCase())
        .filter(Boolean);
    } else if (arg === "--skip-administrative-regions") {
      args.skipAdministrativeRegions = true;
    } else if (arg.startsWith("--nominatim-url=")) {
      args.nominatimUrl = arg.slice("--nominatim-url=".length);
    } else if (arg.startsWith("--nominatim-delay-ms=")) {
      args.nominatimDelayMs = Math.max(0, Number(arg.split("=")[1] ?? "15000"));
    }
  }

  return args;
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

function getErrorReason(error: unknown): string {
  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }
  return String(error);
}

function toEntityId(qid: string): string {
  return qid.toLowerCase();
}

function getCursorFilterClause(variableName: string, cursorQid?: string): string {
  if (!cursorQid) {
    return "";
  }
  return `FILTER(${variableName} > "${cursorQid}")`;
}

function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

async function runSparqlQuery(query: string, retries = 3): Promise<SparqlBinding[]> {
  const url = `${WIKIDATA_SPARQL_ENDPOINT}?format=json&query=${encodeURIComponent(query)}`;
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5 * 60 * 1000);
    try {
      const response = await fetch(url, {
        headers: {
          accept: "application/sparql-results+json",
          "user-agent": "oadb-wikidata-ingest/0.4",
        },
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const payload = (await response.json()) as SparqlResponse;
      return payload.results?.bindings ?? [];
    } catch (error) {
      const reason = getErrorReason(error);
      if (attempt === retries) {
        console.error(`[sparql] attempt ${attempt} failed: ${reason}`);
        throw error;
      }
      console.warn(`[sparql] attempt ${attempt} failed: ${reason}. Retrying...`);
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    } finally {
      clearTimeout(timeout);
    }
  }
  return [];
}

function countriesQuery() {
  return `
PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>

SELECT DISTINCT ?countryQid ?countryCode ?countryLabel WHERE {
  ?country wdt:P31 wd:Q6256 .
  BIND(STRAFTER(STR(?country), "http://www.wikidata.org/entity/") AS ?countryQid)
  OPTIONAL { ?country wdt:P297 ?countryCode . }
  OPTIONAL {
    ?country rdfs:label ?countryLabel .
    FILTER(LANG(?countryLabel) = "en")
  }
}
ORDER BY ?countryQid
`;
}

function parkDestinationClassesQuery() {
  return `
PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX wdt: <http://www.wikidata.org/prop/direct/>

SELECT DISTINCT ?classQid ?entityType WHERE {
  VALUES ?entityType { wd:Q194195 wd:Q1207283 }
  ?class wdt:P279* ?entityType .
  BIND(STRAFTER(STR(?class), "http://www.wikidata.org/entity/") AS ?classQid)
}
`;
}

function parksDestinationsIndexByCountryQuery(
  countryQid: string,
  entityClasses: EntityClassRow[],
  limit: number,
  cursorQid?: string,
) {
  const cursorFilter = getCursorFilterClause("?qid", cursorQid);
  const classValues = entityClasses
    .map(
      ({ qid, entityType }) => `(wd:${qid} wd:${entityType === "park" ? "Q194195" : "Q1207283"})`,
    )
    .join("\n    ");
  return `
PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX wdt: <http://www.wikidata.org/prop/direct/>

SELECT DISTINCT ?qid ?entityType WHERE {
  VALUES (?class ?entityType) {
    ${classValues}
  }
  ?entity wdt:P17 wd:${countryQid} .
  ?entity wdt:P31 ?class .
  BIND(STRAFTER(STR(?entity), "http://www.wikidata.org/entity/") AS ?qid)
  ${cursorFilter}
}
ORDER BY ?qid
LIMIT ${limit}
`;
}

function entityDetailsQuery(qids: string[]) {
  const values = qids.map((qid) => `wd:${qid}`).join(" ");
  return `
PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX schema: <http://schema.org/>

SELECT DISTINCT ?entity ?qid ?label ?description ?countryCode ?countryQid ?localityLabel ?localityQid ?coordinates WHERE {
  VALUES ?entity { ${values} }
  BIND(STRAFTER(STR(?entity), "http://www.wikidata.org/entity/") AS ?qid)

  OPTIONAL {
    ?entity rdfs:label ?label .
    FILTER(LANG(?label) = "en")
  }
  OPTIONAL {
    ?entity schema:description ?description .
    FILTER(LANG(?description) = "en")
  }
  OPTIONAL {
    ?entity wdt:P17 ?country .
    BIND(STRAFTER(STR(?country), "http://www.wikidata.org/entity/") AS ?countryQid)
    ?country wdt:P297 ?countryCode .
  }
  OPTIONAL {
    ?entity wdt:P131 ?locality .
    BIND(STRAFTER(STR(?locality), "http://www.wikidata.org/entity/") AS ?localityQid)
    ?locality rdfs:label ?localityLabel .
    FILTER(LANG(?localityLabel) = "en")
  }
  OPTIONAL { ?entity wdt:P625 ?coordinates . }
}
`;
}

function anyLanguageLabelsQuery(qids: string[]) {
  const values = qids.map((qid) => `wd:${qid}`).join(" ");
  return `
PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>

SELECT ?qid (SAMPLE(?label) AS ?anyLabel) WHERE {
  VALUES ?entity { ${values} }
  BIND(STRAFTER(STR(?entity), "http://www.wikidata.org/entity/") AS ?qid)
  ?entity rdfs:label ?label .
}
GROUP BY ?qid
`;
}

function attractionsForParentQuery(parentQid: string, limit: number, cursorQid?: string) {
  const cursorFilter = getCursorFilterClause("?attractionQid", cursorQid);
  return `
PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX schema: <http://schema.org/>

SELECT DISTINCT ?attractionQid ?attractionLabel ?attractionDescription ?isCoaster WHERE {
  VALUES ?parent { wd:${parentQid} }
  {
    ?attraction wdt:P131 ?parent .
  } UNION {
    ?attraction wdt:P361 ?parent .
  }
  ?attraction wdt:P31/wdt:P279* wd:Q570116 .
  BIND(STRAFTER(STR(?attraction), "http://www.wikidata.org/entity/") AS ?attractionQid)
  ${cursorFilter}

  OPTIONAL {
    ?attraction rdfs:label ?attractionLabel .
    FILTER(LANG(?attractionLabel) = "en")
  }
  OPTIONAL {
    ?attraction schema:description ?attractionDescription .
    FILTER(LANG(?attractionDescription) = "en")
  }
  BIND(EXISTS { ?attraction wdt:P31/wdt:P279* wd:Q11446 } AS ?isCoaster)
}
ORDER BY ?attractionQid
LIMIT ${limit}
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

function isPlainObject(value: unknown): value is JsonRecord {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function deepMerge(base: unknown, incoming: unknown): unknown {
  if (incoming === undefined) {
    return base;
  }
  if (Array.isArray(incoming)) {
    return incoming;
  }
  if (isPlainObject(base) && isPlainObject(incoming)) {
    const merged: JsonRecord = { ...base };
    for (const [key, value] of Object.entries(incoming)) {
      merged[key] = deepMerge(base[key], value);
    }
    return merged;
  }
  return incoming;
}

function registerRecordInState(state: CollectionState, record: CollectionRecord) {
  state.byFileStem.set(record.fileStem, record);
  if (typeof record.data.id === "string") {
    state.byId.set(record.data.id, record);
  }
  if (typeof record.data.wikidataId === "string") {
    state.byWikidataId.set(record.data.wikidataId, record);
  }
}

function unregisterRecordInState(state: CollectionState, record: CollectionRecord) {
  state.byFileStem.delete(record.fileStem);
  if (typeof record.data.id === "string") {
    state.byId.delete(record.data.id);
  }
  if (typeof record.data.wikidataId === "string") {
    state.byWikidataId.delete(record.data.wikidataId);
  }
}

async function loadCollectionState(collection: CollectionName): Promise<CollectionState> {
  await ensureDir(collection);
  const folder = path.join(CONTENT_ROOT, collection);
  const files = await readdir(folder);
  const state: CollectionState = {
    collection,
    byFileStem: new Map(),
    byId: new Map(),
    byWikidataId: new Map(),
  };

  for (const file of files) {
    if (!file.endsWith(".json")) {
      continue;
    }
    const fileStem = file.slice(0, -".json".length);
    const filePath = path.join(folder, file);
    try {
      const raw = await readFile(filePath, "utf8");
      const data = JSON.parse(raw) as JsonRecord;
      registerRecordInState(state, { fileStem, data });
    } catch {
      // Ignore malformed JSON here; validation step reports issues later.
    }
  }
  return state;
}

async function upsertCollectionRecord(
  state: CollectionState,
  incomingData: JsonRecord,
): Promise<{ id: string; slug: string }> {
  const incomingWikidataId =
    typeof incomingData.wikidataId === "string" ? incomingData.wikidataId : undefined;
  const incomingId = typeof incomingData.id === "string" ? incomingData.id : undefined;
  const incomingSlug = typeof incomingData.slug === "string" ? incomingData.slug : undefined;

  const existingRecord =
    (incomingWikidataId ? state.byWikidataId.get(incomingWikidataId) : undefined) ??
    (incomingId ? state.byId.get(incomingId) : undefined) ??
    (incomingSlug ? state.byFileStem.get(incomingSlug) : undefined);

  const mergedData = deepMerge(existingRecord?.data ?? {}, incomingData) as JsonRecord;
  if (Array.isArray(incomingData.sources) && Array.isArray(existingRecord?.data.sources)) {
    const sources = [...existingRecord.data.sources, ...incomingData.sources];
    mergedData.sources = sources.filter(
      (source, index) =>
        index ===
        sources.findIndex(
          (candidate) =>
            isPlainObject(source) &&
            isPlainObject(candidate) &&
            source.name === candidate.name &&
            source.url === candidate.url,
        ),
    );
  }
  if (Array.isArray(incomingData.administrativeHierarchy)) {
    delete mergedData.administrativeRegionLevel1;
  }

  // Imports are drafts by default, but a curator's explicit publish decision wins on reruns.
  if (typeof existingRecord?.data.draft === "boolean") {
    mergedData.draft = existingRecord.data.draft;
  }

  if (existingRecord && typeof existingRecord.data.id === "string") {
    mergedData.id = existingRecord.data.id;
  }
  if (existingRecord && typeof existingRecord.data.slug === "string") {
    mergedData.slug = existingRecord.data.slug;
  }

  if (typeof mergedData.id !== "string" || !mergedData.id) {
    throw new Error(`Cannot upsert ${state.collection}: missing id`);
  }
  if (typeof mergedData.slug !== "string" || !mergedData.slug) {
    mergedData.slug = mergedData.id;
  }

  const finalId = mergedData.id as string;
  const finalSlug = mergedData.slug as string;
  const finalFileStem = finalSlug;
  await writeCollectionRecord(state.collection, finalFileStem, mergedData);

  if (existingRecord && existingRecord.fileStem !== finalFileStem) {
    await unlink(path.join(CONTENT_ROOT, state.collection, `${existingRecord.fileStem}.json`));
    unregisterRecordInState(state, existingRecord);
  } else if (existingRecord) {
    unregisterRecordInState(state, existingRecord);
  }

  const nextRecord: CollectionRecord = {
    fileStem: finalFileStem,
    data: mergedData,
  };
  registerRecordInState(state, nextRecord);

  return {
    id: finalId,
    slug: finalSlug,
  };
}

function parseWikidataCoordinates(value: string | undefined) {
  const match = value ? /^Point\((-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)\)$/.exec(value) : undefined;
  if (!match) {
    return undefined;
  }
  return {
    lat: Number(match[2]),
    lng: Number(match[1]),
  };
}

async function fetchEntityDetailsInBatches(
  qids: string[],
  detailBatchSize: number,
  failures: IngestFailure[],
) {
  const detailsByQid = new Map<string, EntityDetails>();
  const chunks = chunkArray(qids, detailBatchSize);
  let chunkIndex = 0;

  for (const chunk of chunks) {
    chunkIndex += 1;
    try {
      const rows = await runSparqlQuery(entityDetailsQuery(chunk));
      for (const row of rows) {
        const qid = row.qid?.value;
        if (!qid || !/^Q\d+$/.test(qid)) {
          continue;
        }
        detailsByQid.set(qid, {
          qid,
          label: row.label?.value,
          description: row.description?.value,
          countryCode: row.countryCode?.value,
          countryQid: row.countryQid?.value,
          localityLabel: row.localityLabel?.value,
          localityQid: row.localityQid?.value,
          geo: parseWikidataCoordinates(row.coordinates?.value),
        });
      }
      console.log(
        `[details] batch ${chunkIndex}/${chunks.length} processed (${chunk.length} entities, got ${rows.length} rows)`,
      );
    } catch (error) {
      const reason = getErrorReason(error);
      failures.push({
        entityType: "park",
        reason: `entity details batch ${chunkIndex} failed: ${reason}`,
        source: "query",
      });
      console.warn(`[details] batch ${chunkIndex} failed: ${reason}`);
    }
  }

  return detailsByQid;
}

async function fetchAnyLanguageLabelsForQids(
  qids: string[],
  failures: IngestFailure[],
  entityType: "park" | "destination" | "attraction",
): Promise<LabelMap> {
  const labels: LabelMap = new Map();
  const validQids = qids.filter((qid) => /^Q\d+$/.test(qid));
  if (validQids.length === 0) {
    return labels;
  }

  try {
    const rows = await runSparqlQuery(anyLanguageLabelsQuery(validQids));
    for (const row of rows) {
      const qid = row.qid?.value;
      const label = row.anyLabel?.value;
      if (qid && label) {
        labels.set(qid, label);
      }
    }
  } catch (error) {
    failures.push({
      entityType,
      reason: `any-language label query failed: ${getErrorReason(error)}`,
      source: "query",
    });
  }

  return labels;
}

async function run() {
  const args = parseArgs(process.argv.slice(2));
  const failures: IngestFailure[] = [];

  const seenEntityQids = new Set<string>();
  const seenAttractionQids = new Set<string>();
  const parkQids: string[] = [];
  const parentQidToEntityId = new Map<string, string>();
  const openStreetMapLocationCache = new Map<string, OpenStreetMapLocation | undefined>();
  const labelCache: LabelMap = new Map();
  const openStreetMapClient = createOpenStreetMapLocationClient({
    baseUrl: args.nominatimUrl,
    minimumDelayMs: args.nominatimDelayMs,
  });

  const parkState = await loadCollectionState("parks");
  const destinationState = await loadCollectionState("destinations");
  const attractionState = await loadCollectionState("attractions");

  console.log("[ingest] phase 1: country-partitioned parks/destinations index + detail batches");
  let rawEntityCount = 0;
  let ingestedParkCount = 0;
  let ingestedDestinationCount = 0;
  let globalParkPageIndex = 0;

  let countryRowsRaw: SparqlBinding[] = [];
  try {
    countryRowsRaw = await runSparqlQuery(countriesQuery());
  } catch (error) {
    failures.push({
      entityType: "park",
      reason: `countries query failed: ${getErrorReason(error)}`,
      source: "query",
    });
    countryRowsRaw = [];
  }

  let countries: CountryRow[] = countryRowsRaw
    .map((row) => ({
      qid: row.countryQid?.value ?? "",
      countryCode: row.countryCode?.value,
      label: row.countryLabel?.value,
    }))
    .filter((country) => /^Q\d+$/.test(country.qid));

  if (args.countries?.length) {
    const requestedCountries = new Set(args.countries);
    countries = countries.filter(
      (country) =>
        requestedCountries.has(country.qid.toUpperCase()) ||
        (country.countryCode && requestedCountries.has(country.countryCode.toUpperCase())),
    );
    const matchedCountries = new Set(
      countries.flatMap((country) => [
        country.qid.toUpperCase(),
        country.countryCode?.toUpperCase(),
      ]),
    );
    const unmatched = args.countries.filter((country) => !matchedCountries.has(country));
    if (unmatched.length > 0) {
      throw new Error(`Unknown --countries value(s): ${unmatched.join(", ")}`);
    }
  }

  console.log(`[parks/destinations] countries loaded: ${countries.length}`);

  const entityClassRowsRaw = await runSparqlQuery(parkDestinationClassesQuery());
  const entityClasses = entityClassRowsRaw
    .map<EntityClassRow>((row) => ({
      qid: row.classQid?.value ?? "",
      entityType: row.entityType?.value.endsWith("/Q194195") ? "park" : "destination",
    }))
    .filter((row) => /^Q\d+$/.test(row.qid));
  if (entityClasses.length === 0) {
    throw new Error("Wikidata returned no park/destination classes");
  }
  console.log(`[parks/destinations] entity classes loaded: ${entityClasses.length}`);

  for (const country of countries) {
    let parkCursorQid: string | undefined;
    let countryPage = 0;

    while (true) {
      countryPage += 1;
      globalParkPageIndex += 1;
      if (args.maxParkPages && globalParkPageIndex > args.maxParkPages) {
        console.log(
          `[parks/destinations] reached max pages (${args.maxParkPages}), stopping country loop`,
        );
        break;
      }

      let indexRowsRaw: SparqlBinding[] = [];
      try {
        indexRowsRaw = await runSparqlQuery(
          parksDestinationsIndexByCountryQuery(
            country.qid,
            entityClasses,
            args.pageSize,
            parkCursorQid,
          ),
        );
      } catch (error) {
        failures.push({
          entityType: "park",
          reason: `index query failed for country ${country.qid} (${country.label ?? "unknown"}) page ${countryPage} (cursor=${parkCursorQid ?? "start"}): ${getErrorReason(error)}`,
          source: "query",
        });
        break;
      }

      rawEntityCount += indexRowsRaw.length;
      console.log(
        `[parks/destinations] country=${country.countryCode ?? country.qid} page=${countryPage} rows=${indexRowsRaw.length} (raw total ${rawEntityCount}, cursor=${parkCursorQid ?? "start"})`,
      );

      if (indexRowsRaw.length === 0) {
        break;
      }

      const indexRows: EntityIndexRow[] = [];
      for (const row of indexRowsRaw) {
        const qid = row.qid?.value;
        const entityTypeUri = row.entityType?.value;
        if (!qid || !/^Q\d+$/.test(qid) || !entityTypeUri) {
          failures.push({
            entityType: "park",
            reason: "invalid row in index query",
            source: "ingest",
          });
          continue;
        }
        if (seenEntityQids.has(qid)) {
          continue;
        }
        seenEntityQids.add(qid);
        indexRows.push({
          qid,
          entityType: entityTypeUri.endsWith("/Q194195") ? "park" : "destination",
        });
      }

      const detailsByQid = await fetchEntityDetailsInBatches(
        indexRows.map((row) => row.qid),
        args.detailBatchSize,
        failures,
      );
      const missingParkLabels = indexRows
        .map((row) => row.qid)
        .filter((qid) => !(detailsByQid.get(qid)?.label ?? "").trim());
      if (missingParkLabels.length > 0) {
        const fallbackLabels = await fetchAnyLanguageLabelsForQids(
          missingParkLabels,
          failures,
          "park",
        );
        for (const [qid, label] of fallbackLabels.entries()) {
          labelCache.set(qid, label);
          const detail = detailsByQid.get(qid);
          if (detail && !detail.label) {
            detail.label = label;
          }
        }
      }

      for (const row of indexRows) {
        const details = detailsByQid.get(row.qid);
        const label = details?.label ?? row.qid;
        const entityId = toEntityId(row.qid);
        const slug = `${toKebabCase(label)}-${row.qid.toLowerCase()}`;
        const countryCode =
          details?.countryCode && /^[A-Z]{2}$/.test(details.countryCode)
            ? details.countryCode
            : "ZZ";
        const localityLabel = details?.localityLabel ?? "Unknown";

        try {
          let openStreetMapLocation: OpenStreetMapLocation | undefined;
          if (!args.skipAdministrativeRegions) {
            if (openStreetMapLocationCache.has(row.qid)) {
              openStreetMapLocation = openStreetMapLocationCache.get(row.qid);
            } else {
              try {
                openStreetMapLocation = await openStreetMapClient.findLocation({
                  name: label,
                  address: {
                    locality: details?.localityLabel,
                    countryCode,
                  },
                  geo: details?.geo,
                });
                openStreetMapLocationCache.set(row.qid, openStreetMapLocation);
              } catch (error) {
                failures.push({
                  entityType: row.entityType,
                  qid: row.qid,
                  label,
                  reason: `OpenStreetMap location lookup failed: ${getErrorReason(error)}`,
                  source: "query",
                });
              }
            }
          }
          const locationData = openStreetMapLocation
            ? {
                ...(openStreetMapLocation.geoSource === "openstreetmap"
                  ? { geo: openStreetMapLocation.geo }
                  : {}),
                administrativeHierarchy: openStreetMapLocation.administrativeHierarchy,
                sources: [
                  {
                    name: "OpenStreetMap contributors",
                    url: openStreetMapLocation.sourceUrl,
                    description:
                      "Coordinates and administrative hierarchy from OpenStreetMap, licensed under ODbL.",
                  },
                ],
              }
            : {};

          if (row.entityType === "park") {
            parkQids.push(row.qid);
            const upsertedPark = await upsertCollectionRecord(parkState, {
              draft: true,
              id: entityId,
              slug,
              wikidataId: row.qid,
              name: label,
              status: "operating",
              address: {
                locality: localityLabel,
                countryCode,
              },
              ...locationData,
              notes: details?.description,
            });
            parentQidToEntityId.set(row.qid, upsertedPark.id);
            ingestedParkCount += 1;
          } else {
            const upsertedDestination = await upsertCollectionRecord(destinationState, {
              draft: true,
              id: entityId,
              slug,
              wikidataId: row.qid,
              name: label,
              kind: "resort",
              address: {
                locality: localityLabel,
                countryCode,
              },
              ...locationData,
              notes: details?.description,
            });
            parentQidToEntityId.set(row.qid, upsertedDestination.id);
            ingestedDestinationCount += 1;
          }
        } catch (error) {
          failures.push({
            entityType: row.entityType,
            qid: row.qid,
            label,
            reason: `write failed: ${getErrorReason(error)}`,
            source: "ingest",
          });
        }
      }

      const lastQid = indexRowsRaw.at(-1)?.qid?.value;
      if (!lastQid || !/^Q\d+$/.test(lastQid)) {
        failures.push({
          entityType: "park",
          reason: `missing or invalid index cursor qid at end of country ${country.qid} page ${countryPage}`,
          source: "ingest",
        });
        break;
      }
      parkCursorQid = lastQid;

      if (indexRowsRaw.length < args.pageSize) {
        break;
      }
    }

    if (args.maxParkPages && globalParkPageIndex >= args.maxParkPages) {
      break;
    }
  }

  if (countries.length === 0) {
    console.warn("[parks/destinations] no countries loaded; skipping park/destination ingestion.");
  }

  let rawAttractionCount = 0;
  let ingestedAttractionCount = 0;

  if (!args.skipAttractions) {
    console.log(
      `[ingest] phase 2: attractions per park (${parkQids.length} parks, concurrency=${args.attractionConcurrency})`,
    );
    let nextParkIndex = 0;
    let processedParks = 0;

    const worker = async () => {
      while (true) {
        const currentIndex = nextParkIndex;
        nextParkIndex += 1;
        if (currentIndex >= parkQids.length) {
          return;
        }

        const parkQid = parkQids[currentIndex];
        const parkEntityId = parentQidToEntityId.get(parkQid);
        if (!parkEntityId) {
          failures.push({
            entityType: "attraction",
            qid: parkQid,
            reason: "park entity id missing for attraction phase",
            source: "ingest",
          });
          continue;
        }

        let page = 0;
        let cursorQid: string | undefined;
        while (true) {
          page += 1;
          if (args.maxAttractionPages && page > args.maxAttractionPages) {
            break;
          }

          let rows: SparqlBinding[] = [];
          try {
            rows = await runSparqlQuery(
              attractionsForParentQuery(parkQid, args.pageSize, cursorQid),
            );
          } catch (error) {
            failures.push({
              entityType: "attraction",
              qid: parkQid,
              reason: `attractions query failed for park ${parkQid} page ${page} (cursor=${cursorQid ?? "start"}): ${getErrorReason(error)}`,
              source: "query",
            });
            break;
          }

          rawAttractionCount += rows.length;
          if (rows.length === 0) {
            break;
          }

          const missingAttractionLabelQids = rows
            .map((row) => row.attractionQid?.value)
            .filter((qid): qid is string => Boolean(qid && /^Q\d+$/.test(qid)))
            .filter((qid) => {
              const rowLabel = rows.find((row) => row.attractionQid?.value === qid)?.attractionLabel
                ?.value;
              return !(rowLabel ?? "").trim();
            })
            .filter((qid, index, all) => all.indexOf(qid) === index);
          if (missingAttractionLabelQids.length > 0) {
            const fallbackLabels = await fetchAnyLanguageLabelsForQids(
              missingAttractionLabelQids,
              failures,
              "attraction",
            );
            for (const [qid, label] of fallbackLabels.entries()) {
              labelCache.set(qid, label);
            }
          }

          for (const row of rows) {
            const attractionQid = row.attractionQid?.value;
            const attractionLabel =
              row.attractionLabel?.value ??
              (attractionQid ? labelCache.get(attractionQid) : undefined) ??
              attractionQid ??
              "";
            const attractionDescription = row.attractionDescription?.value;
            const isCoaster = row.isCoaster?.value === "true";

            if (!attractionQid || !/^Q\d+$/.test(attractionQid)) {
              failures.push({
                entityType: "attraction",
                qid: parkQid,
                reason: "missing/invalid attraction qid",
                source: "ingest",
              });
              continue;
            }
            if (seenAttractionQids.has(attractionQid)) {
              continue;
            }
            seenAttractionQids.add(attractionQid);

            const attractionId = toEntityId(attractionQid);
            const slug = `${toKebabCase(attractionLabel || attractionQid)}-${attractionQid.toLowerCase()}`;

            try {
              await upsertCollectionRecord(attractionState, {
                draft: true,
                id: attractionId,
                slug,
                wikidataId: attractionQid,
                parkId: parkEntityId,
                name: attractionLabel || attractionQid,
                type: isCoaster ? "rollerCoaster" : "other",
                status: "operating",
                description: attractionDescription,
                ...(isCoaster ? { coaster: {} } : {}),
              });
              ingestedAttractionCount += 1;
            } catch (error) {
              failures.push({
                entityType: "attraction",
                qid: attractionQid,
                label: attractionLabel,
                reason: `write failed: ${getErrorReason(error)}`,
                source: "ingest",
              });
            }
          }

          const lastAttractionQid = rows.at(-1)?.attractionQid?.value;
          if (!lastAttractionQid || !/^Q\d+$/.test(lastAttractionQid)) {
            failures.push({
              entityType: "attraction",
              qid: parkQid,
              reason: "missing/invalid attraction cursor qid",
              source: "ingest",
            });
            break;
          }
          cursorQid = lastAttractionQid;

          if (rows.length < args.pageSize) {
            break;
          }
        }

        processedParks += 1;
        if (processedParks % 10 === 0 || processedParks === parkQids.length) {
          console.log(
            `[attractions] processed parks ${processedParks}/${parkQids.length} (attractions ingested=${ingestedAttractionCount}, raw rows=${rawAttractionCount})`,
          );
        }
      }
    };

    await Promise.all(Array.from({ length: args.attractionConcurrency }, () => worker()));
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
      destinationsIngested: ingestedDestinationCount,
      attractionsIngested: ingestedAttractionCount,
      rawParkDestinationRows: rawEntityCount,
      rawAttractionRows: rawAttractionCount,
      failures: failures.length,
    },
    failures,
  };
  await writeFile(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`, "utf8");

  console.log("[ingest] completed");
  console.log(
    `[summary] parks=${ingestedParkCount}, destinations=${ingestedDestinationCount}, attractions=${ingestedAttractionCount}, failures=${failures.length}`,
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
