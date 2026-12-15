import type { APIRoute } from "astro";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import countries from "world-countries";
import { countryOverviewBounds, type CountryOutline } from "../../../lib/country-map";
import { getPublishedCollection } from "../../../lib/data";

export async function getStaticPaths() {
  const parks = await getPublishedCollection("parks");
  const byCountry = Map.groupBy(parks, ({ data }) => data.address.countryCode);
  return countries
    .filter((country) => byCountry.has(country.cca2))
    .map((country) => ({
      params: { countryCode: country.cca2.toLowerCase() },
      props: {
        alpha3: country.cca3.toLowerCase(),
        points: byCountry.get(country.cca2)!.flatMap(({ data: { geo } }) => geo ? [[geo.lng, geo.lat]] : []),
      },
    }));
}

export const GET: APIRoute = async ({ props }) => {
  const packagePath = createRequire(import.meta.url).resolve("world-countries/package.json");
  const raw = await readFile(
    join(dirname(packagePath), "data", `${props.alpha3}.geo.json`),
    "utf8",
  );
  const outline: CountryOutline = JSON.parse(raw);
  outline.overviewBounds = countryOverviewBounds(outline, props.points);
  return new Response(JSON.stringify(outline), {
    headers: { "Content-Type": "application/geo+json" },
  });
};
