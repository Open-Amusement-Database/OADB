import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { containsPoint } from "../../src/lib/country-map";
import { createOpenStreetMapLocationClient } from "./openstreetmap";

type Geo = { lat: number; lng: number };

export async function parkBoundary(way: string, geo?: Geo, fetcher = fetch) {
  if (!/^[1-9]\d*$/.test(way)) throw new Error("Provide a numeric OSM way ID.");
  const query = `[out:json][timeout:25];way(${way})->.park;.park out geom;
    .park map_to_area->.area;
    (nwr(area.area)[attraction];nwr(area.area)[tourism=attraction];nwr(area.area)[water_slide];);
    out center tags;`;
  const source = "https://overpass-api.de/api/interpreter?" + new URLSearchParams({ data: query });
  const response = await fetcher(source, {
    headers: { "User-Agent": "OADB-Research/1.0 (https://oadb.fyi)" },
    signal: AbortSignal.timeout(35_000),
  });
  if (!response.ok) throw new Error(`Overpass returned HTTP ${response.status}`);
  const { elements, remark } = await response.json();
  if (remark) throw new Error(remark);
  const [boundary, ...attractions] = elements;
  const ring = boundary?.geometry?.map(({ lat, lon }: { lat: number; lon: number }) => [lon, lat]);
  if (
    boundary?.type !== "way" ||
    String(boundary.id) !== way ||
    !ring ||
    ring.length < 4 ||
    ring[0][0] !== ring.at(-1)[0] ||
    ring[0][1] !== ring.at(-1)[1]
  )
    throw new Error("Expected a single closed park way.");
  return {
    source,
    feature: `https://www.openstreetmap.org/way/${way}`,
    tags: boundary.tags,
    inside: geo && containsPoint([ring], [geo.lng, geo.lat]),
    attractions,
  };
}

async function main() {
  const { values } = parseArgs({
    args: process.argv.slice(2).filter((arg) => arg !== "--"),
    options: {
      name: { type: "string" },
      lat: { type: "string" },
      lng: { type: "string" },
      way: { type: "string" },
      "nominatim-url": { type: "string" },
      help: { type: "boolean" },
    },
  });
  if (values.help) {
    console.log(
      "Use --name 'park, town, country' or --lat N --lng N for a single cached Nominatim lookup. For recurring or concurrent work use --nominatim-url with an approved alternative. Use --way ID [--lat N --lng N] for an Overpass boundary and attraction lookup.",
    );
    return;
  }
  let geo: Geo | undefined;
  if (values.lat !== undefined || values.lng !== undefined) {
    const lat = Number(values.lat);
    const lng = Number(values.lng);
    if (
      !values.lat?.trim() ||
      !values.lng?.trim() ||
      !(Math.abs(lat) <= 90 && Math.abs(lng) <= 180)
    )
      throw new Error("Provide valid latitude and longitude.");
    geo = { lat, lng };
  }
  if (values.way) return parkBoundary(values.way, geo);
  if (!geo && !values.name) throw new Error("Use --name, --lat and --lng, or --way. See --help.");
  const client = createOpenStreetMapLocationClient({ baseUrl: values["nominatim-url"] });
  return (await client.findAdministrativeHierarchy({ name: values.name ?? "", geo })) ?? null;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main()
    .then((result) => {
      if (result !== undefined) console.log(JSON.stringify(result));
    })
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
