import { describe, expect, it } from "vitest";
import { newsItemsSchema } from "../content/schemas";
import { collections, newsSubjects } from "./core/collections";
import { validateRepository } from "./core/repository";

const item = {
  id: "seats",
  date: "2026-12-23",
  subject: { attractionId: "ride" },
  description: "Alternate seats photographed backstage.",
  sources: [{ name: "Report", url: "https://example.org/seats" }],
};

describe("news items", () => {
  it("accepts exactly one supported subject and never embeds history", () => {
    for (const [collection, key] of newsSubjects) {
      expect(newsItemsSchema.parse({ ...item, subject: { [key]: "subject" } }).draft).toBe(false);
      expect(collections.newsItems.relationships).toContainEqual({ path: `subject.${key}`, collection });
    }
    for (const subject of [{}, { parkId: "park", attractionId: "ride" }, { otherId: "other" }])
      expect(newsItemsSchema.safeParse({ ...item, subject }).success).toBe(false);
    expect(newsItemsSchema.safeParse({ ...item, history: [] }).success).toBe(false);
  });

  it("requires a real date, a description and linked evidence", () => {
    expect(newsItemsSchema.parse({ ...item, date: "2026-12" }).date).toBe("2026-12");
    for (const change of [
      { date: "2026-02-29" }, { description: " " }, { sources: [] },
      { sources: [{ name: "Report" }] }, { sources: [{ name: "Report", url: "data:,test" }] },
    ]) expect(newsItemsSchema.safeParse({ ...item, ...change }).success).toBe(false);
  });

  it("checks subject and image IDs through the registry", () => {
    const data = { ...item, imageId: "photo", sources: [{ ...item.sources[0], imageId: "proof" }] };
    const issues = validateRepository([{ collection: "newsItems", data, path: "seats.json" }]);
    expect(issues.map(({ field }) => field)).toEqual(["subject.attractionId", "imageId", "sources.*.imageId"]);
  });
});
