import type { EventRun } from "../content/schemas";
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

// Require definite overlap at the recorded precision. A single known endpoint
// establishes participation at that date, not an indefinitely recurring booking.
export function appearanceMatchesEdition(appearance: RunDates, edition: RunDates) {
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
  kind: "Show" | "Attraction" | "Area";
  description?: string;
  runs: EventRun[];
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
