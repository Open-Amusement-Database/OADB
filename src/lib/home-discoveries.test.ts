import { describe, expect, it } from "vitest";
import { historyAnniversary, randomDiscovery } from "./home-discoveries";
import type { HistorySubject } from "./recent-updates";

const sources = [{ name: "Park archive", url: "https://example.org/archive" }];
const opened = { date: "2000-02-29", title: "Grand opening", sources,
  changes: [{ path: "status", newValue: "operating" }] };
const park: HistorySubject = { name: "Park", href: "/parks/park", history: [opened] };

describe("home discoveries", () => {
  it("only celebrates sourced, exact anniversaries of past events with public links", () => {
    const ineligible = [
      { ...opened, date: "2000-02" }, { ...opened, date: "2000-02-28" },
      { ...opened, date: "2024-02-29" }, { ...opened, date: "2028-02-29" },
      { ...opened, date: undefined, dateCandidates: [{ date: opened.date, sources }] },
      { ...opened, sources: [] },
    ];
    expect(historyAnniversary([{ ...park, history: ineligible }, { ...park, href: undefined }], "2024-02-29"))
      .toBeUndefined();
    expect(historyAnniversary([park], "2024-02-29")?.event).toEqual(opened);
  });

  it("prefers milestones and falls back to another event on a quiet date", () => {
    const parade = { date: opened.date, title: "Parade debut", sources };
    expect(historyAnniversary([{ ...park, history: [parade, opened] }], "2024-02-29")?.event).toEqual(opened);
    expect(historyAnniversary([{ ...park, history: [parade] }], "2024-02-29")?.event).toEqual(parade);
  });

  it("favors available primary images while other entries remain discoverable", () => {
    const photo = { primaryImageId: "photo" };
    const missing = { primaryImageId: "unpublished" };
    const images = new Map([["photo", {}]]);
    const pick = (seed: string) => randomDiscovery([missing, photo], images, seed);
    const picks = Array.from({ length: 100 }, (_, i) => pick(String(i)));
    expect(picks.filter((entry) => entry === photo).length).toBeGreaterThan(75);
    expect(picks).toContain(missing);
    expect(pick("0")).toBe(picks[0]);
    expect(randomDiscovery([missing], images, "day")).toBe(missing);
    expect(randomDiscovery([], images, "day")).toBeUndefined();
  });
});
