import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { buildFieldCatalog } from "../../studio/field-catalog";

export const prerender = true;

export const GET: APIRoute = async () => {
  const [parks, attractions, restaurants, shops, licenses] = await Promise.all([
    getCollection("parks"),
    getCollection("attractions"),
    getCollection("restaurants"),
    getCollection("shops"),
    getCollection("licenses"),
  ]);
  return new Response(
    JSON.stringify(buildFieldCatalog({ parks, attractions, restaurants, shops, licenses })),
    { headers: { "Content-Type": "application/json" } },
  );
};
