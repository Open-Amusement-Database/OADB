import type { APIRoute } from "astro";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import countries from "world-countries";
import { getPublishedCollection } from "../../../lib/data";

export async function getStaticPaths() {
  const parks = await getPublishedCollection("parks");
  const codes = new Set(parks.map(({ data }) => data.address.countryCode));
  return countries
    .filter((country) => codes.has(country.cca2))
    .map((country) => ({
      params: { countryCode: country.cca2.toLowerCase() },
      props: { alpha3: country.cca3.toLowerCase() },
    }));
}

export const GET: APIRoute = async ({ props }) => {
  const packagePath = createRequire(import.meta.url).resolve("world-countries/package.json");
  const outline = await readFile(
    join(dirname(packagePath), "data", `${props.alpha3}.geo.json`),
    "utf8",
  );
  return new Response(JSON.stringify(JSON.parse(outline)), {
    headers: { "Content-Type": "application/geo+json" },
  });
};
