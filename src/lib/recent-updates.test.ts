import { describe, expect, it } from "vitest";
import { recentHistoryUpdates, type HistorySubject } from "./recent-updates";
import { historyEventTitle } from "./history-display";

describe("recent history updates", () => {
  it("combines entities newest first, retains links, and limits the feed to six", () => {
    const subjects: HistorySubject[] = Array.from({ length: 8 }, (_, i) => ({
      name: `Park ${i}`,
      href: `/parks/park-${i}`,
      history: [{ date: `2026-11-${String(i + 1).padStart(2, "0")}`, title: "Opened" }],
    }));
    const before = structuredClone(subjects);
    const updates = recentHistoryUpdates(subjects, "2026-11-18");
    expect(updates).toHaveLength(6);
    expect(updates.map(({ subject }) => subject.name)).toEqual([
      "Park 7", "Park 6", "Park 5", "Park 4", "Park 3", "Park 2",
    ]);
    expect(updates[0].subject.href).toBe("/parks/park-7");
    expect(subjects).toEqual(before);
  });

  it("keeps the newest organization announcement visible for seven days on a busy feed", () => {
    const parks = Array.from({ length: 7 }, (_, i) => ({
      name: `Park ${i}`,
      history: [{ date: "2026-12-14", title: "Opened" }],
    }));
    const merlin = {
      name: "Merlin Entertainments",
      isOrganization: true,
      href: "/organizations/merlin-entertainments",
      history: [
        { date: "2026-12-10", title: "Earlier news" },
        { date: "2026-12-11", title: "Acquisition agreed" },
        { date: "2027", title: "Future event" },
      ],
    };
    const subjects = [...parks, merlin];
    const updates = recentHistoryUpdates(subjects, "2026-12-17");
    expect(updates.map(({ subject }) => subject)).toEqual([...parks.slice(0, 5), merlin]);
    expect(updates.at(-1)?.event.title).toBe("Acquisition agreed");
    expect(recentHistoryUpdates(subjects, "2026-12-18").map(({ subject }) => subject))
      .toEqual(parks.slice(0, 6));
    expect(recentHistoryUpdates(subjects, "2026-12-11").map(({ event }) => event.title))
      .toEqual(["Acquisition agreed", "Earlier news"]);
  });

  it("includes announcements of future changes but excludes future events", () => {
    const updates = recentHistoryUpdates([{
      name: "Ride",
      history: [
        { date: "2027-01-04", title: "Closed" },
        { date: "2026-10-26", title: "Refurbishment closure announced", changes: [
          { path: "plannedClosureDate", newValue: "2027-01-04" },
        ] },
      ],
    }], "2026-11-18");
    expect(updates).toHaveLength(1);
    expect(historyEventTitle(updates[0].event)).toBe("Refurbishment closure announced");
  });

  it("preserves partial dates and disputed alternatives without inventing precision", () => {
    const disputed = {
      title: "Opened",
      dateCandidates: [
        { date: "2026-10-08", sources: [{ name: "Source A" }] },
        { date: "2026-09-20", sources: [{ name: "Source B" }] },
      ],
    };
    const updates = recentHistoryUpdates([{
      name: "Ride",
      history: [
        { date: "2026", title: "Rebuilt" },
        { date: "2026-11", title: "Announced" },
        disputed,
        { date: "2026-11-16", title: "Renamed" },
      ],
    }], "2026-11-18");
    expect(updates.map(({ event }) => event.title)).toEqual(["Renamed", "Announced", "Opened", "Rebuilt"]);
    expect(updates[2].event).toEqual(disputed);
    expect(updates[1].event.date).toBe("2026-11");
  });

  it("omits uncertain events with a future candidate and handles empty histories", () => {
    expect(recentHistoryUpdates([{
      name: "Ride",
      history: [{ title: "Opened", dateCandidates: [
        { date: "2026-11-10", sources: [{ name: "Source A" }] },
        { date: "2026-12-10", sources: [{ name: "Source B" }] },
      ] }],
    }, { name: "Park", history: [] }], "2026-11-18")).toEqual([]);
    expect(recentHistoryUpdates([], "2026-11-18")).toEqual([]);
  });
});
