import { getEventPages, getPublishedCollection, rideModelPath } from "./data";
import type { HistorySubject } from "./recent-updates";
import { collectionNames, collections, entryTitle } from "../studio/core/collections";
import type { HistoryEvent, Image as ImageRecord, License, Organization, Park } from "../content/schemas";

export async function getHistorySubjects() {
  // Contributors have no history. All other collections participate, including
  // embedded water parks, stations, and show/event runs.
  const records = (await Promise.all(
    collectionNames.filter((name) => name !== "contributors").map(async (collection) =>
      (await getPublishedCollection(collection)).map(({ data }) => ({ collection, data })),
    ),
  )).flat();
  const parks = new Map(records.filter(({ collection }) => collection === "parks")
    .map(({ data }) => [data.id, data as Park]));
  const eventLinks = new Map((await getEventPages()).map(({ event, href }) => [event.data.id, href]));
  const organizationSlugs = new Map(records.filter(({ collection }) => collection === "organizations")
    .map(({ data }) => [data.id, (data as Organization).slug]));
  const names = new Map(records.map(({ collection, data }) => [data.id, entryTitle(collections[collection], data)]));
  const subjects: HistorySubject[] = [];
  const licenses = new Map(records.filter(({ collection }) => collection === "licenses")
    .map(({ data }) => [data.id, data as License]));
  const images = new Map(records.filter(({ collection }) => collection === "images")
    .map(({ data }) => [data.id, data as ImageRecord] as const)
    .filter(([, image]) => licenses.has(image.licenseId)));

  function subjectImageId(data: Record<string, unknown>) {
    const candidates = [data.primaryImageId, ...(Array.isArray(data.imageIds) ? data.imageIds : [])];
    return candidates.find((id): id is string => typeof id === "string" && images.has(id));
  }

  function addSubject(data: Record<string, unknown>, name: string, href?: string, fallbackImageId?: string) {
    if (data.draft === true) return;
    const imageId = subjectImageId(data) ?? fallbackImageId;
    if (Array.isArray(data.history)) subjects.push({ name, href, imageId, history: data.history as HistoryEvent[] });
    for (const key of ["waterparks", "stations", "runs"]) {
      const children = data[key];
      if (!Array.isArray(children)) continue;
      for (const child of children) {
        addSubject(child, typeof child.name === "string" ? `${child.name} · ${name}` : name, href, imageId);
      }
    }
  }

  for (const { collection, data } of records) {
    const park = "parkId" in data && typeof data.parkId === "string" ? parks.get(data.parkId) : undefined;
    if ("parkId" in data && data.parkId && !park) continue;
    let href: string | undefined;
    if ("slug" in data && typeof data.slug === "string") {
      if (collection === "parks") href = `/parks/${data.slug}`;
      else if (collection === "organizations") href = `/organizations/${data.slug}`;
      else if (collection === "events") href = eventLinks.get(data.id);
      else if (collection === "rideModels" && "manufacturerId" in data) {
        const manufacturerSlug = organizationSlugs.get(data.manufacturerId);
        if (manufacturerSlug) href = rideModelPath(manufacturerSlug, data.slug);
      } else if (collection === "attractions" && park) href = `/parks/${park.slug}/${data.slug}`;
      else if (collection === "shows" && park) href = `/parks/${park.slug}/shows/${data.slug}`;
    }
    const name = "name" in data && typeof data.name === "object"
      ? data.name.en ?? Object.values(data.name)[0]
      : entryTitle(collections[collection], data);
    addSubject(data, park ? `${name} · ${park.name}` : name, href, park ? subjectImageId(park) : undefined);
  }
  return { subjects, names, images, licenses };
}
