import { createHash } from "node:crypto";
import { placeForEvent } from "./history-place";
import type { HistorySubject } from "./recent-updates";

// Stable for a calendar day, including when a CDN cache misses.
function dailyNumber(seed: string) {
  return createHash("sha256").update(seed).digest().readUInt32BE();
}

function dailyPick<T>(entries: readonly T[], seed: string): T | undefined {
  if (!entries.length) return undefined;
  return entries[dailyNumber(seed) % entries.length];
}

export function randomDiscovery<T extends { primaryImageId?: string }>(
  entries: readonly T[],
  images: ReadonlyMap<string, unknown>,
  random: () => number = Math.random,
) {
  const illustrated = entries.filter((entry) => entry.primaryImageId && images.has(entry.primaryImageId));
  // Occasionally draw from everyone so records awaiting a photo can still appear.
  const pool = illustrated.length && random() < 0.8 ? illustrated : entries;
  if (!pool.length) return undefined;
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
}

export function historyAnniversary(
  subjects: readonly HistorySubject[],
  today: string,
  images: ReadonlyMap<string, unknown>,
) {
  const matches = subjects.flatMap((subject) => {
    if (!subject.href) return [];
    return subject.history.flatMap((event) => {
      const date = event.date;
      if (!date || date >= today || date.slice(4) !== today.slice(4)) return [];
      const source = event.sources?.find((source) => source.url);
      if (!source) return [];
      const place = placeForEvent(subject, event);
      // A relocated ride's current photo may show a different park.
      const imageId = [
        ...(event.imageIds ?? []),
        ...(place.imageIds ?? []),
        place.atCurrentPark === false ? undefined : subject.imageId,
      ].find((id) => id && images.has(id));
      return [{ subject, event, date, source, place, imageId }];
    });
  });
  const illustrated = matches.filter(({ imageId }) => imageId);
  const pool = illustrated.length ? illustrated : matches;
  const milestones = pool.filter(({ event }) => event.changes?.some(({ path }) =>
    ["status", "parkId", "name", "ownership"].includes(path),
  ));
  return dailyPick(milestones.length ? milestones : pool, today);
}
