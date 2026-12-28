import type { Attraction, HistoryEvent } from "../content/schemas";

function parkChange(event: HistoryEvent) {
  return event.changes?.find((change) => change?.path === "parkId");
}

/** Studio and repository validation also see raw records before schema validation. */
export function attractionWasAtPark(data: Record<string, unknown>, parkId: unknown) {
  if (typeof parkId !== "string") return false;
  if (data.parkId === parkId) return true;
  return Array.isArray(data.history) && data.history.some((event) => {
    const move = Array.isArray(event?.changes) ? parkChange(event) : undefined;
    return move?.oldValue === parkId || move?.newValue === parkId;
  });
}

function eventDate(event: HistoryEvent) {
  return event.date ?? event.dateCandidates?.map((candidate) => candidate.date).sort()[0] ?? "";
}

function chronologicalEvents<T extends HistoryEvent>(history: T[]) {
  return [...history].sort((left, right) => eventDate(left).localeCompare(eventDate(right)));
}

/** A standalone ride can retain its former parks when the final move explicitly leaves them. */
export function endsOutsideParks(history: HistoryEvent[]) {
  const moves = chronologicalEvents(history).map(parkChange).filter((move) => move !== undefined);
  const last = moves.at(-1);
  return !!last && typeof last.oldValue === "string" && last.newValue === null &&
    moves.slice(0, -1).every((move) => typeof move.newValue === "string");
}

/** Installations merge return visits, so use the actual moves to identify neighbouring parks. */
export function relocationGroups(ride: Attraction, parkId: string) {
  const stops: string[] = [];
  for (const event of chronologicalEvents(ride.history)) {
    const move = parkChange(event);
    if (!move || (typeof move.newValue === "string" && move.newValue === stops.at(-1))) continue;
    if (typeof move.oldValue === "string" && move.oldValue !== stops.at(-1)) stops.push(move.oldValue);
    if (typeof move.newValue === "string" && move.newValue !== stops.at(-1)) stops.push(move.newValue);
  }
  // The current location can be known without a dated arrival.
  if (ride.parkId && stops.at(-1) !== ride.parkId) stops.push(ride.parkId);

  const from = new Set<string>();
  const to = new Set<string>();
  for (const [index, stop] of stops.entries()) {
    if (stop !== parkId) continue;
    if (index > 0) from.add(stops[index - 1]);
    if (index + 1 < stops.length) to.add(stops[index + 1]);
  }
  const others = new Set(stops.filter((id) => id !== parkId && !from.has(id) && !to.has(id)));
  return [
    { label: "Relocated from", parkIds: from },
    { label: "Relocated to", parkIds: to },
    { label: "Other locations", parkIds: others },
  ].filter(({ parkIds }) => parkIds.size);
}

// Event images illustrate an installation. Today's gallery, location and specifications may
// describe a different park or even a rebuild. Only copy historical details recorded for this site.
const installationFields = new Set([
  "seasonal",
  "name",
  "slug",
  "enclosingParkRegionId",
  "description",
  "environment",
  "rideModel",
  "manufacturerIds",
  "companiesInvolved",
  "location",
  "capacity",
  "vehicles",
  "trajectory",
  "heightRestrictionCm",
]);

function applyRecordedFields(
  installation: Attraction,
  event: HistoryEvent,
  side: "newValue" | "oldValue",
) {
  for (const change of event.changes ?? []) {
    if (installationFields.has(change.path) && change[side] !== undefined) {
      // withHistoryValidation has checked these values against the corresponding attraction fields.
      Object.assign(installation, { [change.path]: change[side] ?? undefined });
    }
  }
}

export type Installation = Attraction & { parkId: string };

function hasOtherPark(ride: Attraction) {
  return ride.history.some((event) => {
    const move = parkChange(event);
    return (
      move &&
      [move.oldValue, move.newValue].some((id) => typeof id === "string" && id !== ride.parkId)
    );
  });
}

/** An independent page follows the physical ride through name changes and return visits. */
export function ridePage(ride: Attraction) {
  if (!ride.travelling && !ride.standaloneAddress &&
      ((ride.attractionType && ride.attractionType !== "ride") || !hasOtherPark(ride))) return;
  return {
    href: `/rides/${ride.id}`,
    name: ride.travelling?.name ?? ride.name,
    kind: ride.travelling ? "Travelling ride" : ride.standaloneAddress ? "Standalone ride" : "Relocated ride",
  };
}

/** Project a single physical ride into the inventory of each park where it was installed. */
export function attractionInstallations(ride: Attraction): Installation[] {
  if (!hasOtherPark(ride)) {
    if (!ride.parkId) return [];
    return [{ ...ride, parkId: ride.parkId, history: ride.history.filter((event) => !event.outsidePark) }];
  }

  const events = chronologicalEvents(ride.history);
  const firstMove = events.map(parkChange).find((move) => move !== undefined)!;
  const initialPark = firstMove.oldValue ?? firstMove.newValue ?? ride.parkId;
  if (typeof initialPark !== "string") return [];
  const installations = new Map<string, Installation>();

  function atPark(parkId: string, name: string) {
    let installation = installations.get(parkId);
    if (!installation) {
      installation = {
        id: ride.id,
        draft: ride.draft,
        parkId,
        slug: ride.slug,
        name,
        status: "removed",
        attractionType:
          ride.attractionType ?? (typeof ride.rideModel === "object" ? "ride" : undefined),
        sources: ride.sources,
        history: [],
      };
      installations.set(parkId, installation);
    }
    return installation;
  }

  let installation = atPark(initialPark, ride.name);
  for (const event of events) {
    if (event.outsidePark) continue;
    const move = parkChange(event);
    if (typeof move?.oldValue === "string" && move.oldValue !== installation.parkId) {
      installation = atPark(move.oldValue, ride.name);
    }
    const nextPark = move?.newValue;
    if (nextPark === null && ride.standaloneAddress) {
      // The move and subsequent events belong to the standalone ride.
      applyRecordedFields(installation, event, "oldValue");
      break;
    }
    if (typeof nextPark === "string" && nextPark !== installation.parkId) {
      applyRecordedFields(installation, event, "oldValue");
      installation = atPark(nextPark, installation.name);
    }
    applyRecordedFields(installation, event, "newValue");
    installation.history.push(event);
    if (event.imageIds?.length) {
      installation.imageIds = [...new Set([...(installation.imageIds ?? []), ...event.imageIds])];
    }
  }
  if (ride.parkId) {
    const current = installations.get(ride.parkId);
    installations.set(ride.parkId, { ...ride, parkId: ride.parkId, history: current?.history ?? [] });
  }
  const result = [...installations.values()];
  if (ride.eventAppearances?.length) {
    for (const installation of result) {
      installation.eventAppearances = ride.eventAppearances.filter(
        (run) => (run.parkId ?? ride.parkId) === installation.parkId,
      );
    }
  }
  // The conversion created the successor at its first park. Later moves keep its ID.
  if (ride.convertedFromAttractionId && result[0].parkId !== ride.parkId) {
    result[0].convertedFromAttractionId = ride.convertedFromAttractionId;
    if (ride.parkId) delete installations.get(ride.parkId)!.convertedFromAttractionId;
  }
  return result;
}
