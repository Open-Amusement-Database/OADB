import { describe, expect, it } from "vitest";
import { discoveryBatchSize, discoveryPool, randomDiscovery } from "./discovery-pool";
import { historyAnniversary } from "./home-discoveries";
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
    const { entries, illustrated } = discoveryPool([missing, photo], images);
    expect(entries).toEqual([photo, missing]);
    expect(illustrated).toBe(1);
    expect(randomDiscovery(2, illustrated, scripted(0.79, 0.99))).toEqual({ batch: 0, offset: 0 });
    expect(randomDiscovery(2, illustrated, scripted(0.8, 0.99))).toEqual({ batch: 0, offset: 1 });
    expect(randomDiscovery(2, illustrated, scripted(0.9, 0))).toEqual({ batch: 0, offset: 0 });
    expect(randomDiscovery(1, 0, scripted(0.9))).toEqual({ batch: 0, offset: 0 });
    expect(randomDiscovery(0, 0)).toBeUndefined();
  });

  it("draws by index across file boundaries, including a partial final batch", () => {
    const total = discoveryBatchSize + 1;
    for (let index = 0; index < total; index++) {
      const pick = randomDiscovery(total, 0, () => (index + 0.5) / total)!;
      expect(pick.batch * discoveryBatchSize + pick.offset).toBe(index);
      expect(pick.offset).toBeLessThan(discoveryBatchSize);
    }
  });
});
