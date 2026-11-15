import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";

import { createOpenStreetMapLocationClient } from "./openstreetmap";

type JsonRecord = Record<string, unknown>;

type Park = JsonRecord & {
  name: string;
  draft?: boolean;
  address: {
    locality?: string;
    countryCode: string;
    full?: string;
  };
  geo?: {
    lat: number;
    lng: number;
  };
  sources?: Array<{
    name: string;
    url?: string;
    description?: string;
  }>;
};

export function parseOptions(args: string[]) {
  const { values, positionals } = parseArgs({
    args: args.filter((arg) => arg !== "--"),
    allowPositionals: true,
    options: {
      apply: { type: "boolean", default: false },
      all: { type: "boolean", default: false },
      help: { type: "boolean", default: false },
      "nominatim-url": { type: "string" },
    },
  });
  if (values.help) return { help: true as const };
  if (values.all ? positionals.length > 0 : positionals.length === 0)
    throw new Error("Select park file stems, or use --all with --nominatim-url.");
  if (positionals.some((name) => !/^[a-z0-9][a-z0-9-]*$/.test(name)))
    throw new Error("Park targets must be file stems without paths or extensions.");
  const endpoint = values["nominatim-url"];
  if (endpoint) {
    const url = new URL(endpoint);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    )
      throw new Error("Use an HTTP(S) Nominatim endpoint without credentials, query, or fragment.");
  }
  if (
    values.all &&
    (!endpoint ||
      new URL(endpoint).hostname.toLowerCase().replace(/\.$/, "") === "nominatim.openstreetmap.org")
  )
    throw new Error(
      "--all requires an explicit alternative Nominatim endpoint suitable for batch use.",
    );
  return {
    help: false as const,
    apply: values.apply,
    all: values.all,
    endpoint,
    targets: [...new Set(positionals)],
  };
}

function isPublishedPark(value: unknown): value is Park {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const park = value as Partial<Park>;
  return (
    park.draft === false &&
    typeof park.name === "string" &&
    !!park.address &&
    typeof park.address.countryCode === "string"
  );
}

function mergeOpenStreetMapSource(park: Park, sourceUrl: string) {
  const sources = park.sources ?? [];
  const retainedSources = sources.filter(
    (source) =>
      !(
        source.name === "OpenStreetMap contributors" &&
        source.description?.toLocaleLowerCase().includes("administrative hierarchy")
      ),
  );
  return [
    ...retainedSources,
    {
      name: "OpenStreetMap contributors",
      url: sourceUrl,
      description:
        "Administrative hierarchy from OpenStreetMap, using English boundary labels; OpenStreetMap data is licensed under ODbL.",
    },
  ];
}

async function main() {
  const options = parseOptions(process.argv.slice(2));
  if (options.help) {
    console.log(
      "Usage: pnpm location:parks -- <park-file-stem> [...] [--apply] [--nominatim-url=URL]\n       pnpm location:parks -- --all --nominatim-url=URL [--apply]\nPreview is the default: network/cache access occurs, but park files are not written.\nUse only one process for this service/cache, and check provider usage terms before a run.",
    );
    return;
  }
  const parksDirectory = path.join(process.cwd(), "src/content/parks");
  const available = (await readdir(parksDirectory))
    .filter((fileName) => fileName.endsWith(".json"))
    .sort();
  const fileNames = options.all ? available : options.targets.map((name) => `${name}.json`);
  for (const name of fileNames) {
    if (!available.includes(name)) throw new Error(`Unknown park: ${name}`);
  }
  const client = createOpenStreetMapLocationClient({ baseUrl: options.endpoint });

  let changed = 0;
  let unchanged = 0;
  const retained: string[] = [];
  const unresolved: string[] = [];

  for (const fileName of fileNames) {
    const filePath = path.join(parksDirectory, fileName);
    const original = await readFile(filePath, "utf8");
    const park: unknown = JSON.parse(original);
    if (!isPublishedPark(park)) continue;

    const location = await client.findAdministrativeHierarchy({
      name: park.name,
      address: park.address,
      geo: park.geo,
    });
    if (!location || location.administrativeHierarchy.length === 0) {
      if (Array.isArray(park.administrativeHierarchy) && park.administrativeHierarchy.length > 0) {
        retained.push(fileName);
      } else {
        unresolved.push(fileName);
      }
      continue;
    }

    const updated: Park = {
      ...park,
      administrativeHierarchy: location.administrativeHierarchy,
      sources: mergeOpenStreetMapSource(park, location.sourceUrl),
    };
    delete updated.administrativeRegionLevel1;

    const serialized = `${JSON.stringify(updated, null, 2)}\n`;
    if (serialized === original) {
      unchanged += 1;
      continue;
    }

    changed += 1;
    if (options.apply) await writeFile(filePath, serialized, "utf8");
  }

  console.log(
    JSON.stringify(
      {
        mode: options.apply ? "apply" : "dry-run",
        changed,
        unchanged,
        retained,
        unresolved,
      },
      null,
      2,
    ),
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
