import type { APIRoute } from "astro";
import { getPublishedCollection } from "../lib/data";
import { buildFieldSubjects } from "../studio/field-catalog";
import type { ContributionCatalog } from "../contributions/catalog";

export const prerender = true;

export const GET: APIRoute = async () => {
  const [parks, attractions, organizations] = await Promise.all([
    getPublishedCollection("parks"),
    getPublishedCollection("attractions"),
    getPublishedCollection("organizations"),
  ]);
  const parkIds = new Set(parks.map((p) => p.data.id));
  const catalog: ContributionCatalog = {
    ...buildFieldSubjects({
      parks,
      attractions: attractions.filter((a) => a.data.parkId && parkIds.has(a.data.parkId)),
    }),
    organizations: organizations.map(({ id, data }) => ({
      id: data.id,
      name: data.name,
      path: "src/content/organizations/" + id + ".json",
    })),
  };
  return Response.json(catalog);
};
