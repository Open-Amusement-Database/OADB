import { describe, expect, it } from "vitest";
import { newsPath, visibleNews, recentUpdates, type HistorySubject } from "./recent-updates";
import { historyEventTitle } from "./history-display";

describe("recent history updates", () => {
  it("keeps all eligible events in date order across subjects, including organizations", () => {
    const parks: HistorySubject[] = Array.from({ length: 11 }, (_, i) => ({
      name: `Park ${i}`,
      href: `/parks/park-${i}`,
      history: [{ date: i === 10 ? "2026-12-15" : "2026-12-14", title: "Opened" }],
    }));
    const merlin = {
      name: "Merlin Entertainments",
      href: "/organizations/merlin-entertainments",
      history: [{ date: "2026-12-11", title: "Acquisition agreed" }],
    };
    const subjects = [...parks, merlin];
    const before = structuredClone(subjects);
    const updates = recentUpdates(subjects, "2026-12-15");
    expect(updates).toHaveLength(12);
    expect(updates[0].subject.href).toBe("/parks/park-10");
    expect(updates.at(-1)?.subject).toBe(merlin);
    expect(subjects).toEqual(before);
  });

  it("includes announcements of future changes but excludes future events", () => {
    const updates = recentUpdates([{
      name: "Ride",
      history: [
        { date: "2027-01-04", title: "Closed" },
        { date: "2026-10-26", title: "Refurbishment closure announced", changes: [
          { path: "plannedClosureDate", newValue: "2027-01-04" },
        ] },
      ],
    }], "2026-11-18");
    expect(updates).toHaveLength(1);
    expect("event" in updates[0] && historyEventTitle(updates[0].event)).toBe("Refurbishment closure announced");
  });

  it("preserves partial dates and disputed alternatives without inventing precision", () => {
    const disputed = {
      title: "Opened",
      dateCandidates: [
        { date: "2026-10-08", sources: [{ name: "Source A" }] },
        { date: "2026-09-20", sources: [{ name: "Source B" }] },
      ],
    };
    const updates = recentUpdates([{
      name: "Ride",
      history: [
        { date: "2026", title: "Rebuilt" },
        { date: "2026-11", title: "Announced" },
        disputed,
        { date: "2026-11-16", title: "Renamed" },
      ],
    }], "2026-11-18");
    expect(updates.map((row) => "event" in row && row.event.title)).toEqual(["Renamed", "Announced", "Opened", "Rebuilt"]);
    expect("event" in updates[2] && updates[2].event).toEqual(disputed);
    expect("event" in updates[1] && updates[1].event.date).toBe("2026-11");
  });

  it("omits uncertain events with a future candidate and handles empty histories", () => {
    expect(recentUpdates([{
      name: "Ride",
      history: [{ title: "Opened", dateCandidates: [
        { date: "2026-11-10", sources: [{ name: "Source A" }] },
        { date: "2026-12-10", sources: [{ name: "Source B" }] },
      ] }],
    }, { name: "Park", history: [] }], "2026-11-18")).toEqual([]);
    expect(recentUpdates([], "2026-11-18")).toEqual([]);
  });
});

it("mixes published news with history before limiting the feed without changing the timeline", () => {
  const subject = { name: "Ride", history: [{ date: "2026-12-22", title: "Opened" }] };
  const item = {
    id: "seats", date: "2026-12-23", subject: { attractionId: "ride" }, draft: false,
    description: "Seats photographed.", sources: [{ name: "Report", url: "https://example.org" }],
  };
  const today = "2026-12-24";
  const items = visibleNews([
    { ...item, date: "2026-12" }, { ...item, draft: true }, item, { ...item, date: "2027" },
  ], today);
  expect(items.map(({ date }) => date)).toEqual(["2026-12-23", "2026-12"]);
  const path = newsPath(item);
  expect(path).toBe("/news/attractions/ride");
  expect(newsPath({ ...item, subject: { parkId: "ride" } })).toBe("/news/parks/ride");
  const rows = recentUpdates([subject], today, [{ subject, items, path }]);
  expect(rows.map((row) => row.sortDate)).toEqual(["2026-12-23", "2026-12-22", "2026-12-01"]);
  expect(subject.history).toEqual([{ date: "2026-12-22", title: "Opened" }]);
});
