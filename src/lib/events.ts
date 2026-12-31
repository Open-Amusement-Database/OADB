import type { Attraction, EventRun, ParkEvent, ParkRegion } from "../content/schemas";
import { formatHistoryDate } from "./history-display";

type RunDates = Pick<EventRun, "startDate" | "endDate">;

export function newestEventRuns<T extends RunDates>(runs: readonly T[]) {
  return [...runs].sort((a, b) =>
    (b.startDate ?? b.endDate ?? "").localeCompare(a.startDate ?? a.endDate ?? ""),
  );
}

export function eventDateRange(run: RunDates) {
  if (!run.startDate && !run.endDate) return "Dates not recorded";
  return `${run.startDate ? formatHistoryDate(run.startDate) : "Start date unknown"} – ${run.endDate ? formatHistoryDate(run.endDate) : "End date unknown"}`;
}

function dateBounds(date: string) {
  const [year, month, day] = date.split("-");
  if (!month) return { first: `${year}-01-01`, last: `${year}-12-31` };
  if (day) return { first: date, last: date };
  const lastDay = new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate();
  return { first: `${date}-01`, last: `${date}-${lastDay}` };
}

type EventTiming = Pick<ParkEvent, "runs" | "recurrence" | "finalEditionYear">;

function olderThanTwoYears(date: string, today: string) {
  return dateBounds(date).last < `${Number(today.slice(0, 4)) - 2}${today.slice(4)}`;
}

// Keep recurring events visible between seasons. A past listing doesn't imply cancellation.
export function isPastEvent(event: EventTiming, today: string) {
  const { runs = [], finalEditionYear } = event;
  if (finalEditionYear !== undefined && finalEditionYear !== Number(today.slice(0, 4))) {
    return finalEditionYear < Number(today.slice(0, 4));
  }
  return runs.length > 0 && runs.every(({ startDate, endDate }) => {
    if (endDate && (event.recurrence === "oneOff" || finalEditionYear !== undefined)) {
      return dateBounds(endDate).last < today;
    }
    const last = endDate ?? startDate;
    return !!last && olderThanTwoYears(last, today);
  });
}

export function eventEditionSummary(
  event: EventTiming,
  today = new Date().toISOString().slice(0, 10),
) {
  const runs = event.runs ?? [];
  if (!runs.length) return "No editions recorded";
  if (event.recurrence === "oneOff" && runs.length === 1) {
    const run = runs[0];
    return run.status === "confirmed" && (!run.startDate || dateBounds(run.startDate).first <= today)
      ? "Occurred once" : "One-off event announced";
  }

  const count = `${runs.length} recorded ${event.recurrence === "annual" ? "annual " : ""}${runs.length === 1 ? "edition" : "editions"}`;
  if (event.recurrence !== "annual") return count;
  // Missing historical dates must not turn the earliest dated record into a debut.
  if (runs.some((run) => !run.startDate)) return event.finalEditionYear
    ? `${count} · final edition ${event.finalEditionYear}` : count;
  const firstYear = runs.map((run) => run.startDate!.slice(0, 4)).sort()[0];
  const latestDate = runs.map((run) => run.endDate ?? run.startDate!).sort().at(-1)!;
  const ended = event.finalEditionYear !== undefined || olderThanTwoYears(latestDate, today);
  return ended
    ? `${count} between ${firstYear} and ${event.finalEditionYear ?? latestDate.slice(0, 4)}`
    : `${count} since ${firstYear}`;
}

// Without an explicit edition, require definite overlap at the recorded precision. A single known endpoint
// establishes participation at that date, not an indefinitely recurring booking.
export function appearanceMatchesEdition(
  appearance: RunDates & { eventRunId?: string },
  edition: RunDates & { id?: string },
) {
  if (appearance.eventRunId) return appearance.eventRunId === edition.id;
  const appearanceStart = appearance.startDate ?? appearance.endDate;
  const appearanceEnd = appearance.endDate ?? appearance.startDate;
  if (!appearanceStart || !appearanceEnd || !edition.startDate || !edition.endDate) return false;
  return dateBounds(appearanceStart).last <= dateBounds(edition.endDate).first &&
    dateBounds(edition.startDate).last <= dateBounds(appearanceEnd).first;
}

export type EventParticipant = {
  name: string;
  href?: string;
  parkName: string;
  kind: "Show" | "Attraction" | "Area" | "Overlay";
  description?: string;
  runs: (EventRun & { eventRunId?: string })[];
};

export function editionParticipants(participants: EventParticipant[], edition: EventRun) {
  return participants.flatMap((participant) => {
    const runs = participant.runs.filter((run) => appearanceMatchesEdition(run, edition));
    return runs.length ? [{ ...participant, runs }] : [];
  });
}

export function unassignedParticipants(participants: EventParticipant[], editions: EventRun[]) {
  return participants.flatMap((participant) => {
    const runs = participant.runs.filter((run) =>
      !editions.some((edition) => appearanceMatchesEdition(run, edition)),
    );
    return !participant.runs.length || runs.length ? [{ ...participant, runs }] : [];
  });
}

export type ParkEventLink = {
  event: { data: Pick<ParkEvent, "id" | "name" | "runs" | "recurrence" | "finalEditionYear" | "description"> };
  href: string;
};

export function eventsByLatestEdition(events: ParkEventLink[]) {
  return events.map(({ event: { data: event }, href }) => ({
    event, href, latest: newestEventRuns(event.runs ?? [])[0],
  })).sort((a, b) =>
    (b.latest?.startDate ?? b.latest?.endDate ?? "").localeCompare(a.latest?.startDate ?? a.latest?.endDate ?? "") ||
    a.event.name.localeCompare(b.event.name, "en"),
  );
}

// Permanent rides and areas can host an event. Some historical event attractions
// have an explicit event link but no seasonal flag.
export function eventListingIds({
  seasonal, status, eventIds, eventAppearances,
}: Pick<Attraction | ParkRegion, "seasonal" | "status" | "eventIds" | "eventAppearances">) {
  const former = status === "removed" || status === "defunct" || status === "former";
  if (!seasonal && !(former && eventIds?.length)) return;
  if (!eventAppearances?.length) return eventIds;
  return [...(eventIds ?? []), ...eventAppearances.map((run) => run.eventId)];
}

// Group only entries fully accounted for by public events. A production can return for
// many editions or appear at several events, but counts once in the park total.
export function groupEventItems<T>(
  items: T[],
  events: ParkEventLink[],
  eventIds: (item: T) => (string | undefined)[] | undefined,
) {
  const groups = new Map(eventsByLatestEdition(events).map(({ event, href }) => [
    event.id, { id: event.id, name: event.name, href, items: [] as T[] },
  ]));
  const regular = items.filter((item) => {
    const ids = eventIds(item);
    if (!ids?.length) return true;
    const matches = Array.from(new Set(ids), (id) => id ? groups.get(id) : undefined);
    if (matches.some((group) => !group)) return true;
    for (const group of matches) group!.items.push(item);
    return false;
  });
  const byEvent = [...groups.values()].filter((group) => group.items.length);
  return { regular, byEvent, count: items.length - regular.length };
}
