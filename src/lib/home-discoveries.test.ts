import { describe, expect, it } from "vitest";
import { historyAnniversary, randomDiscovery } from "./home-discoveries";
import type { HistorySubject } from "./recent-updates";

const sources = [{ name: "Park archive", url: "https://example.org/archive" }];
const opened = { date: "2000-02-29", title: "Grand opening", sources,
  changes: [{ path: "status", newValue: "operating" }] };
const park: HistorySubject = { name: "Park", href: "/parks/park", history: [opened] };

describe("home discoveries", () => {
  const images = new Map([["photo", {}], ["installation", {}]]);

  it("only celebrates sourced, exact anniversaries of past events with public links", () => {
    const ineligible = [
      { ...opened, date: "2000-02" }, { ...opened, date: "2000-02-28" },
      { ...opened, date: "2024-02-29" }, { ...opened, date: "2028-02-29" },
      { ...opened, date: undefined, dateCandidates: [{ date: opened.date, sources }] },
      { ...opened, sources: [] },
    ];
    expect(historyAnniversary([{ ...park, history: ineligible }, { ...park, href: undefined }], "2024-02-29", images))
      .toBeUndefined();
    expect(historyAnniversary([park], "2024-02-29", images)?.event).toEqual(opened);
  });

  it("prefers milestones and falls back to another event on a quiet date", () => {
    const parade = { date: opened.date, title: "Parade debut", sources };
    expect(historyAnniversary([{ ...park, history: [parade, opened] }], "2024-02-29", images)?.event).toEqual(opened);
    expect(historyAnniversary([{ ...park, history: [parade] }], "2024-02-29", images)?.event).toEqual(parade);
  });

  it("prefers illustrated anniversaries, then milestones among them", () => {
    const parade = { date: opened.date, title: "Parade debut", sources, imageIds: ["photo"] };
    const missing = { ...park, history: [{ ...opened, imageIds: ["draft"] }], fallbackSrc: "/fallbacks/park.svg" };
    const illustrated = { ...park, history: [parade] };
    const milestone = { ...park, imageId: "photo" };
    for (const pair of [[missing, illustrated], [illustrated, missing]]) {
      expect(historyAnniversary(pair, "2024-02-29", images)?.event).toBe(parade);
      expect(historyAnniversary([...pair, milestone], "2024-02-29", images)?.event).toBe(opened);
    }
  });

  it("only uses photos from the relevant installation for a relocated ride", () => {
    const place = {
      events: [opened], entityName: "Ride", parkName: "Former park", atCurrentPark: false, imageIds: [],
    };
    const ride = { ...park, imageId: "photo", places: [place] };
    expect(historyAnniversary([ride], "2024-02-29", images)).toMatchObject({ event: opened, imageId: undefined });
    const former = { ...ride, places: [{ ...place, imageIds: ["installation"] }] };
    expect(historyAnniversary([former], "2024-02-29", images)?.imageId).toBe("installation");
  });

  it("favors available primary images while other entries remain discoverable", () => {
    const photo = { primaryImageId: "photo" };
    const missing = { primaryImageId: "unpublished" };
    const scripted = (...values: number[]) => {
      let index = 0;
      return () => values[index++];
    };
    expect(randomDiscovery([missing, photo], images, scripted(0.5, 0))).toBe(photo);
    expect(randomDiscovery([missing, photo], images, scripted(0.9, 0.6))).toBe(photo);
    expect(randomDiscovery([missing, photo], images, scripted(0.9, 0.4))).toBe(missing);
    expect(randomDiscovery([missing], images, scripted(0.9, 0))).toBe(missing);
    expect(randomDiscovery([], images, scripted(0.5))).toBeUndefined();

    let state = 1;
    const random = () => {
      state = Math.imul(state, 1664525) + 1013904223 >>> 0;
      return state / 4294967296;
    };
    const picks = Array.from({ length: 200 }, () => randomDiscovery([missing, photo], images, random));
    expect(picks.filter((entry) => entry === photo).length).toBeGreaterThan(140);
    expect(picks).toContain(missing);
  });
});
