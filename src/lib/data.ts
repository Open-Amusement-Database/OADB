import { getCollection, type CollectionEntry, type CollectionKey } from "astro:content";

import { imageAttribution } from "./image-attribution";
import { isNoDerivatives } from "./photo-license";
import { attractionInstallations } from "./attraction-installations";

export type OrganizationEntry = CollectionEntry<"organizations">;
export type LicenseEntry = CollectionEntry<"licenses">;
export type ImageEntry = CollectionEntry<"images">;
export type DestinationEntry = CollectionEntry<"destinations">;
export type DistrictEntry = CollectionEntry<"districts">;
export type RestaurantEntry = CollectionEntry<"restaurants">;
export type ShopEntry = CollectionEntry<"shops">;
export type ParkEntry = CollectionEntry<"parks">;
export type RideModelEntry = CollectionEntry<"rideModels">;
export type AttractionEntry = CollectionEntry<"attractions">;
export type ShowEntry = CollectionEntry<"shows">;
export type TaxonomyEntry = CollectionEntry<"taxonomy">;

export function filterPublishedEntries<T extends { data: object }>(entries: T[]) {
  return entries.filter((entry) => !("draft" in entry.data) || entry.data.draft !== true);
}

export async function getPublishedCollection<C extends CollectionKey>(collection: C) {
  const entries = await getCollection(collection);
  return filterPublishedEntries(entries);
}

export async function getAllData() {
  const [
    organizations,
    licenses,
    images,
    destinations,
    districts,
    restaurants,
    shops,
    parks,
    rideModels,
    attractions,
    taxonomy,
  ] = await Promise.all([
    getPublishedCollection("organizations"),
    getPublishedCollection("licenses"),
    getPublishedCollection("images"),
    getPublishedCollection("destinations"),
    getPublishedCollection("districts"),
    getPublishedCollection("restaurants"),
    getPublishedCollection("shops"),
    getPublishedCollection("parks"),
    getPublishedCollection("rideModels"),
    getPublishedCollection("attractions"),
    getPublishedCollection("taxonomy"),
  ]);

  return {
    organizations,
    licenses,
    images,
    destinations,
    districts,
    restaurants,
    shops,
    parks,
    rideModels,
    attractions,
    taxonomy,
  };
}

export function imagePathToPublicUrl(repositoryPath: string) {
  return repositoryPath.startsWith("/")
    ? repositoryPath
    : `/${repositoryPath.replace(/^public\//, "")}`;
}

export const fallbackImages = {
  parks: "/fallbacks/park.svg",
  attractions: "/fallbacks/roller-coaster.svg",
};

export type PhotoDisplay = { url: string; fit: "contain" | "cover" };

export function photoDisplay(image: Pick<ImageEntry["data"], "path" | "licenseId">): PhotoDisplay {
  return {
    url: imagePathToPublicUrl(image.path),
    fit: isNoDerivatives(image.licenseId) ? "contain" : "cover",
  };
}

export async function getSubjectPhotos(subject: { primaryImageId?: string; imageIds?: string[] }) {
  if (!subject.primaryImageId && !subject.imageIds?.length) return [];
  const [images, licenses] = await Promise.all([
    getPublishedCollection("images"),
    getPublishedCollection("licenses"),
  ]);
  const imageById = byId(images);
  const licenseById = byId(licenses);
  const selected = [...new Set([subject.primaryImageId, ...(subject.imageIds ?? [])])]
    .flatMap((id) => {
      const image = id ? imageById.get(id)?.data : undefined;
      return image ? [image] : [];
    });
  const contributors = selected.some((image) => image.contributorId) ? await getCollection("contributors") : [];
  const contributorById = new Map(contributors.map((entry) => [entry.data.id, entry.data]));
  return selected.map((image) => {
    const license = licenseById.get(image.licenseId)?.data;
    return {
      ...photoDisplay(image),
      caption: image.description,
      attribution: {
        ...imageAttribution(image, contributorById),
        licenseName: license?.name ?? image.licenseId,
        licenseUrl: license?.canonicalUrl,
      },
    };
  });
}

export function byId<T extends { data: { id: string } }>(entries: T[]) {
  return new Map(entries.map((entry) => [entry.data.id, entry]));
}

export function bySlug<T extends { data: { slug: string } }>(entries: T[]) {
  return new Map(entries.map((entry) => [entry.data.slug, entry]));
}

export function rideModelPath(manufacturerSlug: string, modelSlug: string) {
  return `/organizations/${manufacturerSlug}/ride-models/${modelSlug}`;
}

export async function getEventPages() {
  const [events, parks, destinations] = await Promise.all([
    getPublishedCollection("events"), getPublishedCollection("parks"), getPublishedCollection("destinations"),
  ]);
  const parkById = byId(parks);
  const resortById = byId(destinations.filter(({ data }) => data.kind === "resort"));

  return events.flatMap((event) => {
    const participants = event.data.parkIds.flatMap((id) => {
      const park = parkById.get(id);
      return park ? [park] : [];
    });
    const firstPark = participants[0];
    if (!firstPark) return [];

    const destinationId = firstPark.data.destinationId;
    const resort = participants.length > 1 && destinationId &&
      participants.every(({ data }) => data.destinationId === destinationId)
      ? resortById.get(destinationId) : undefined;
    const parent = resort ? `resorts/${resort.data.slug}` : `parks/${firstPark.data.slug}`;
    return [{ event, parks: participants, resort, parent, href: `/${parent}/events/${event.data.slug}` }];
  });
}

export async function getParkById(id: string) {
  const parks = await getPublishedCollection("parks");
  return parks.find((park) => park.data.id === id);
}

export async function getParkBySlug(slug: string) {
  const parks = await getPublishedCollection("parks");
  return parks.find((park) => park.data.slug === slug);
}

export async function listAttractionInstallations() {
  const rides = await getPublishedCollection("attractions");
  return rides.flatMap((ride) =>
    attractionInstallations(ride.data).map((data) => ({ ...ride, data })),
  );
}

export async function getParkAttractionPaths() {
  const [parks, installations] = await Promise.all([
    getPublishedCollection("parks"),
    listAttractionInstallations(),
  ]);
  const byPark = new Map<string, AttractionEntry[]>();
  for (const installation of installations) {
    const parkId = installation.data.parkId;
    const entries = byPark.get(parkId) ?? [];
    entries.push(installation);
    byPark.set(parkId, entries);
  }
  return parks.map((park) => ({
    params: { slug: park.data.slug },
    props: { park, parkAttractions: byPark.get(park.data.id) ?? [] },
  }));
}

export async function getParkListingPaths() {
  const [paths, eventPages] = await Promise.all([getParkAttractionPaths(), getEventPages()]);
  return paths.map(({ params, props }) => ({
    params,
    props: { ...props, eventsForPark: eventPages.filter(({ event }) => event.data.parkIds.includes(props.park.data.id)) },
  }));
}

export async function listAttractionsForPark(parkId: string) {
  return (await listAttractionInstallations()).filter(({ data }) => data.parkId === parkId);
}

export async function getTaxonomyLabelMap() {
  const taxonomy = await getPublishedCollection("taxonomy");
  const map = new Map<string, string>();
  for (const entry of taxonomy) {
    map.set(
      entry.data.id,
      entry.data.name.en ?? Object.values(entry.data.name)[0] ?? entry.data.id,
    );
  }
  return map;
}
