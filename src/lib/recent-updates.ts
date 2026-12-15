import type { HistoryEvent } from "../content/schemas";
import type { EventPlace } from "./history-place";

export type HistorySubject = {
  name: string;
  href?: string;
  imageId?: string;
  fallbackSrc?: string;
  history: HistoryEvent[];
  /** Installations of a relocated ride, so an event can name the park it happened at. */
  places?: EventPlace[];
};

function dateStart(date: string) {
  return `${date}-01-01`.slice(0, 10);
}

/** History dates describe real developments, not when someone edited a record. */
export function recentHistoryUpdates(subjects: readonly HistorySubject[], today: string) {
  return subjects
    .flatMap((subject) => subject.history.flatMap((event) => {
      const dates = event.date
        ? [event.date]
        : (event.dateCandidates ?? []).map((candidate) => candidate.date).sort();
      // Do not present a future opening/closure as something that already happened.
      // A dated announcement of a future change remains eligible.
      if (!dates.length || dates.some((date) => dateStart(date) > today)) return [];
      return [{ subject, event, sortDate: dateStart(dates[0]) }];
    }))
    .sort((a, b) => b.sortDate.localeCompare(a.sortDate) || a.subject.name.localeCompare(b.subject.name))
    .slice(0, 6);
}
