import type { Attraction, HistoryEvent } from "../content/schemas";
import { attractionInstallations } from "./attraction-installations";

export type EventPlace = {
  events: HistoryEvent[];
  entityName: string;
  entityHref?: string;
  parkName: string;
  parkHref?: string;
  /** False when this event belongs to a former installation, so the ride's current photo may show another park. */
  atCurrentPark: boolean;
  /** Photos recorded on events at this installation, including ones taken on another date there. */
  imageIds: string[];
  relocation?: {
    event: HistoryEvent;
    destinationName: string;
    destinationHref?: string;
  };
};

type PlacePark = { name: string; slug: string; draft?: boolean };

const departureStatuses = new Set(["removed", "closed", "defunct"]);
const resumedStatuses = new Set(["operating", "sbno", "underConstruction", "planned"]);

function eventDate(event: HistoryEvent) {
  return event.date ?? event.dateCandidates?.map((candidate) => candidate.date).sort()[0] ?? "";
}

function statusValue(event: HistoryEvent) {
  const change = event.changes?.find((item) => item.path === "status");
  return typeof change?.newValue === "string" ? change.newValue : undefined;
}

function nextParkId(event: HistoryEvent) {
  const change = event.changes?.find((item) => item.path === "parkId");
  return typeof change?.newValue === "string" ? change.newValue : undefined;
}

/** Park a closure moved to, when a later event records the relocation. */
export function relocationDestinationId(
  history: Readonly<Attraction["history"]>,
  event: HistoryEvent,
  parkId: string,
) {
  if (!departureStatuses.has(statusValue(event) ?? "")) return;
  const ordered = [...history].sort((left, right) => eventDate(left).localeCompare(eventDate(right)));
  const start = ordered.indexOf(event);
  if (start < 0) return;
  for (const later of ordered.slice(start + 1)) {
    if (later.outsidePark) return;
    const destination = nextParkId(later);
    if (destination && destination !== parkId) return destination;
    // Reopened at the same park, so this closure was not the move.
    if (resumedStatuses.has(statusValue(later) ?? "")) return;
  }
}

function installationHref(slug: string, park: PlacePark | undefined) {
  if (!park || park.draft === true) return;
  return `/parks/${park.slug}/${slug}`;
}

/** Where each historical event happened, including former parks that are not the ride's current home. */
export function eventPlaces(
  ride: Attraction,
  parks: ReadonlyMap<string, PlacePark>,
): EventPlace[] {
  if (!ride.parkId) return [];
  const installations = attractionInstallations(ride);
  const current = installations.find((installation) => installation.parkId === ride.parkId);
  const currentHref = installationHref(current?.slug ?? ride.slug, parks.get(ride.parkId));
  return installations.flatMap((installation) => {
    const park = parks.get(installation.parkId);
    if (!park) return [];
    let relocation: EventPlace["relocation"];
    for (const event of installation.history) {
      const destinationId = relocationDestinationId(ride.history, event, installation.parkId);
      const destination = destinationId ? parks.get(destinationId) : undefined;
      if (!destination) continue;
      relocation = {
        event,
        destinationName: destination.name,
        destinationHref: destination.draft === true ? undefined : `/parks/${destination.slug}`,
      };
    }
    return [{
      events: installation.history,
      entityName: installation.name,
      entityHref: installationHref(installation.slug, park) ?? currentHref,
      parkName: park.name,
      parkHref: park.draft === true ? undefined : `/parks/${park.slug}`,
      atCurrentPark: installation.parkId === ride.parkId,
      imageIds: [...new Set(installation.history.flatMap((event) => event.imageIds ?? []))],
      relocation,
    }];
  });
}

export function placeForEvent(
  subject: { name: string; href?: string; places?: readonly EventPlace[] },
  event: HistoryEvent,
) {
  const place = subject.places?.find((candidate) => candidate.events.includes(event));
  if (!place) return { entityName: subject.name, entityHref: subject.href };
  return {
    entityName: place.entityName,
    entityHref: place.entityHref ?? subject.href,
    parkName: place.parkName,
    parkHref: place.parkHref,
    atCurrentPark: place.atCurrentPark,
    imageIds: place.imageIds,
    relocation: place.relocation?.event === event
      ? {
          destinationName: place.relocation.destinationName,
          destinationHref: place.relocation.destinationHref,
        }
      : undefined,
  };
}

/** Text before the destination name, when a closure should say where the ride went. */
export function relocationLead(detail: string | undefined, destinationName: string) {
  const trimmed = detail?.trim().replace(/\.$/, "") ?? "";
  if (!trimmed) return "Closed to be relocated to";
  if (trimmed.toLowerCase().includes(destinationName.toLowerCase())) return;
  if (/(?:relocated|for relocation)$/i.test(trimmed)) return `${trimmed} to`;
  if (/^(?:removed|closed|permanently closed)$/i.test(trimmed)) return "Closed to be relocated to";
  return `${trimmed}. Relocated to`;
}
