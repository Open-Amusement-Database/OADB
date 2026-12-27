import type { APIRoute, GetStaticPaths } from "astro";
import { getPublishedCollection } from "./data";
import { buildApiImages, primaryApiImage, type ApiImage } from "./api-images";

type ImageRefs = { primaryImageId?: string; imageIds?: string[] };
type Collection = "parks" | "attractions" | "shows" | "organizations" | "rideModels";

// Internal editorial fields stay out of the public records.
const omitted = new Set(["draft", "openQuestions"]);

export function publicRecord(data: object, images: ApiImage[] = []) {
  const record = Object.fromEntries(Object.entries(data).filter(([key]) => !omitted.has(key)));
  // `imageIds` stay as stored; `images` adds the licensing details and URLs.
  return images.length ? { ...record, images } : record;
}

/** Static JSON route for every published record of a collection, at `<route>/{id}.json`. */
export function recordRoutes(collection: Collection) {
  const getStaticPaths: GetStaticPaths = async () => {
    const entries = await getPublishedCollection(collection);
    // A standalone ride has its own public page without a parent park.
    const parkIds =
      collection === "attractions" || collection === "shows"
        ? new Set((await getPublishedCollection("parks")).map(({ data }) => data.id))
        : undefined;
    const [imageEntries, licenses, contributors] = await Promise.all([
      getPublishedCollection("images"),
      getPublishedCollection("licenses"),
      getPublishedCollection("contributors"),
    ]);
    const apiImages = buildApiImages(
      imageEntries,
      licenses,
      new Map(contributors.map(({ data }) => [data.id, data])),
    );
    // The featured image comes first, then the rest in their stored order.
    const imagesFor = (data: ImageRefs) => {
      const primary = primaryApiImage(data, apiImages);
      const rest = (data.imageIds ?? []).flatMap((id) => apiImages.get(id) ?? []);
      return primary ? [primary, ...rest.filter(({ id }) => id !== primary.id)] : [];
    };
    return entries
      .filter(({ data }) => !parkIds || ("standaloneAddress" in data && data.standaloneAddress) ||
        ("parkId" in data && data.parkId && parkIds.has(data.parkId)))
      .map(({ data }) => ({
        params: { id: data.id },
        props: { data, images: imagesFor(data as ImageRefs) },
      }));
  };
  const GET: APIRoute = ({ props }) =>
    new Response(JSON.stringify({ data: publicRecord(props.data, props.images) }), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
      },
    });
  return { prerender: true, getStaticPaths, GET };
}
