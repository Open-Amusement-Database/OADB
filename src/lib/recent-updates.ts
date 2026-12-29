import { newsSubjects } from "../studio/core/collections";
import type { HistoryEvent, Image, NewsItem } from "../content/schemas";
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

export type NewsCollection = (typeof newsSubjects)[number][0];

export type NewsPage = {
  subject: HistorySubject;
  path: string;
  items: (NewsItem & { image?: Image; imageSubject?: string })[];
};

export function newsPath(item: NewsItem) {
  // The schema guarantees exactly one subject. IDs are unique within a collection.
  const [collection, field] = newsSubjects.find(([, key]) => item.subject[key])!;
  return `/news/${collection}/${item.subject[field]}`;
}

export function visibleNews(items: NewsItem[], today: string) {
  return items.filter((item) => !item.draft && item.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
}

function dateStart(date: string) {
  return `${date}-01-01`.slice(0, 10);
}

/** History dates describe real developments, not when someone edited a record. */
export function recentUpdates(
  subjects: readonly HistorySubject[],
  today: string,
  newsPages: NewsPage[] = [],
) {
  const events = subjects
    .flatMap((subject) => subject.history.flatMap((event) => {
      const dates = event.date
        ? [event.date]
        : (event.dateCandidates ?? []).map((candidate) => candidate.date).sort();
      // Do not present a future opening/closure as something that already happened.
      // A dated announcement of a future change remains eligible.
      if (!dates.length || dates.some((date) => dateStart(date) > today)) return [];
      return [{ subject, event, sortDate: dateStart(dates[0]) }];
    }));
  const reports = newsPages.flatMap(({ subject, path, items }) =>
    items.map((item) => ({ subject, item, path, sortDate: dateStart(item.date) })),
  );
  return [...events, ...reports]
    .sort((a, b) => b.sortDate.localeCompare(a.sortDate) || a.subject.name.localeCompare(b.subject.name));
}
