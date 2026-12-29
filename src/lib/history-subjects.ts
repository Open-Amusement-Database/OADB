import { ridePage } from "./attraction-installations";
import { getCollection } from "astro:content";
import { fallbackImages, getEventPages, getPublishedCollection, photoDisplay, rideModelPath } from "./data";
import { unitText } from "./units";
import { formatHistoryChange, historyEventTitle } from "./history-display";
import { eventPlaces, placeForEvent } from "./history-place";
import { newsPath, recentUpdates, visibleNews, type HistorySubject, type NewsPage } from "./recent-updates";
import { collectionNames, collections, entryTitle, type CollectionName } from "../studio/core/collections";
import type { Attraction, Destination, NewsItem, HistoryEvent, Image as ImageRecord, License, Organization, Park } from "../content/schemas";

export async function getCurrentNews() {
  const entries = await getCollection("newsItems");
  return visibleNews(entries.map(({ data }) => data), new Date().toISOString().slice(0, 10));
}

export async function getHistorySubjects(news: NewsItem[] = []) {
  const bySubject = Map.groupBy(news, newsPath);
  const newsPages: NewsPage[] = [];
  // Include embedded water parks, stations, and show/event runs.
  const [records, parkEntries] = await Promise.all([
    Promise.all(
      collectionNames.filter((name) => name !== "contributors" && name !== "newsItems").map(async (collection) =>
        (await getPublishedCollection(collection)).map(({ data }) => ({ collection, data })),
      ),
    ).then((groups) => groups.flat()),
    // Former parks can still be unpublished. Their names are needed for events that happened there.
    getCollection("parks"),
  ]);
  const parks = new Map(records.filter(({ collection }) => collection === "parks")
    .map(({ data }) => [data.id, data as Park]));
  const allParks = new Map(parkEntries.map(({ data }) => [data.id, data]));
  const eventPages = new Map((await getEventPages()).map((page) => [page.event.data.id, page]));
  const destinations = new Map(records.filter(({ collection }) => collection === "destinations")
    .map(({ data }) => [data.id, data as Destination]));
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

  function venuePhoto(collection: CollectionName, id: string, park?: Park) {
    const event = collection === "events" ? eventPages.get(id) : undefined;
    const hostPark = collection === "parks" ? parks.get(id) : park;
    const hosts = event?.parks.map(({ data }) => data) ?? (hostPark ? [hostPark] : []);
    // A multi-park event can belong to a resort. Otherwise prefer the actual host.
    const venues = [event?.resort?.data, ...hosts];
    if (collection === "destinations") {
      for (const member of parks.values()) {
        if (member.destinationId === id) venues.push(member);
      }
    }
    for (const host of hosts) {
      if (host.destinationId) venues.push(destinations.get(host.destinationId));
    }
    for (const venue of venues) {
      if (!venue) continue;
      const id = subjectImageId(venue);
      if (id) return { image: images.get(id), imageSubject: venue.name };
    }
  }

  function addSubject(data: Record<string, unknown>, name: string, href?: string, fallbackImageId?: string) {
    if (data.draft === true) return;
    const imageId = subjectImageId(data) ?? fallbackImageId;
    let subject: HistorySubject | undefined;
    if (Array.isArray(data.history)) {
      subject = { name, href, imageId, history: data.history as HistoryEvent[] };
      subjects.push(subject);
    }
    for (const key of ["waterparks", "stations", "runs"]) {
      const children = data[key];
      if (!Array.isArray(children)) continue;
      for (const child of children) {
        addSubject(child, typeof child.name === "string" ? `${child.name} · ${name}` : name, href, imageId);
      }
    }
    return subject;
  }

  for (const { collection, data } of records) {
    const park = "parkId" in data && typeof data.parkId === "string" ? parks.get(data.parkId) : undefined;
    const page = collection === "attractions" ? ridePage(data as Attraction) : undefined;
    if ("parkId" in data && data.parkId && !park && !page) continue;
    let href: string | undefined;
    // Astro can expose a deprecated slug getter even on images, which have no slug.
    if (collection !== "images" && "slug" in data) {
      if (collection === "parks") href = `/parks/${data.slug}`;
      else if (collection === "parkRegions" && park) href = `/parks/${park.slug}/regions/${data.slug}`;
      else if (collection === "destinations" && "kind" in data && data.kind === "resort") href = `/resorts/${data.slug}`;
      else if (collection === "organizations") href = `/organizations/${data.slug}`;
      else if (collection === "events") href = eventPages.get(data.id)?.href;
      else if (collection === "rideModels" && "manufacturerId" in data) {
        const manufacturerSlug = organizationSlugs.get(data.manufacturerId);
        if (manufacturerSlug) href = rideModelPath(manufacturerSlug, data.slug);
      } else if (collection === "attractions" && park) href = `/parks/${park.slug}/${data.slug}`;
      else if (collection === "shows" && park) href = `/parks/${park.slug}/shows/${data.slug}`;
    }
    const name = "name" in data && typeof data.name === "object"
      ? data.name.en ?? Object.values(data.name)[0]
      : entryTitle(collections[collection], data);
    const subject = addSubject(data, page?.name ?? (park ? `${name} · ${park.name}` : name), page?.href ?? href, park && !page ? subjectImageId(park) : undefined);
    if (subject?.href && bySubject.size) {
      const path = `/news/${collection}/${data.id}`;
      const items = bySubject.get(path);
      if (items) {
        // A ride with its own page may have moved between parks.
        const own = subjectImageId(data);
        const archive = own
          ? { image: images.get(own), imageSubject: subject.name }
          : venuePhoto(collection, data.id, page ? undefined : park);
        const fallbackSrc = collection === "attractions" || collection === "rideModels"
          ? fallbackImages.attractions : fallbackImages.parks;
        newsPages.push({
          path,
          subject: { ...subject, fallbackSrc },
          items: items.map((item) => {
            const image = images.get(item.imageId ?? "");
            return image ? { ...item, image } : { ...item, ...archive };
          }),
        });
      }
    }
    if (subject && (collection === "parks" || collection === "attractions")) {
      subject.fallbackSrc = fallbackImages[collection];
    }
    if (subject && collection === "attractions") {
      const places = eventPlaces(data as Attraction, allParks);
      if (places.length) subject.places = places;
    }
  }
  return { subjects, names, images, licenses, newsPages };
}

// Resolve names and photos once so each static page only needs its own rows.
export async function getRecentUpdates(limit?: number) {
  const { subjects, names, images, newsPages } = await getHistorySubjects(await getCurrentNews());
  const events = recentUpdates(subjects, new Date().toISOString().slice(0, 10), newsPages);
  const updates = events.slice(0, limit).map((row) => {
    const { subject } = row;
    if ("item" in row) {
      const { item } = row;
      return {
        name: subject.name,
        href: subject.href,
        photo: item.image ? photoDisplay(item.image) : undefined,
        fallbackSrc: subject.fallbackSrc,
        date: item.date,
        title: item.title,
        detail: item.description,
        source: item.sources[0].url,
        newsHref: `${row.path}#${item.id}`,
      };
    }
    const { event } = row;
    const place = placeForEvent(subject, event);
    const image = place.atCurrentPark !== false && subject.imageId
      ? images.get(subject.imageId)
      : undefined;
    const title = historyEventTitle(event);
    const detail = event.description ?? unitText((units) => (event.changes ?? [])
      .map((change) => formatHistoryChange(change, names, units))
      .filter((fact) => fact.replace(/\.$/, "") !== title)
      .join(" "));
    const source = (event.sources ?? event.dateCandidates?.flatMap((candidate) => candidate.sources))
      ?.find((source) => source.url);
    return {
      name: place.parkName ? `${place.entityName} · ${place.parkName}` : place.entityName,
      href: place.entityHref,
      photo: image ? photoDisplay(image) : undefined,
      fallbackSrc: subject.fallbackSrc,
      date: event.date,
      alternatives: event.dateCandidates?.map(({ date }) => date),
      title,
      detail,
      source: source?.url,
    };
  });
  return { updates, hasMore: events.length > updates.length };
}

export type RecentUpdate = Awaited<ReturnType<typeof getRecentUpdates>>["updates"][number];
