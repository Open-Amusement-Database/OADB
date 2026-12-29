import { expect, it, vi } from "vitest";
import { getCurrentNews, getHistorySubjects, getRecentUpdates } from "./history-subjects";

vi.mock("astro:content", () => ({
  getCollection(key: string) {
    const park = { id: "park", name: "Alton Towers", destinationId: "resort", imageIds: ["draft", "park-photo"] };
    const event = { id: "christmas", name: "Christmas", parkIds: ["park"] };
    const report = { date: "2020-12-01", subject: { eventId: event.id }, sources: [{ url: "https://example.org" }] };
    const records: Record<string, object[]> = {
      parks: [
        park, { id: "other", name: "Other", destinationId: "resort" },
        { id: "west", name: "West Park", destinationId: "coast", imageIds: ["west-photo"] },
        { id: "east", name: "East Park", destinationId: "coast" },
      ],
      destinations: [
        { id: "resort", kind: "resort", name: "Resort" },
        { id: "coast", kind: "resort", name: "Coast", primaryImageId: "coast-photo" },
      ],
      events: [
        event, { ...event, id: "own", primaryImageId: "own-photo" },
        { id: "festival", name: "Festival", parkIds: ["west", "east"] },
      ],
      licenses: [{ id: "public" }],
      images: [
        ...["park-photo", "own-photo", "report-photo", "west-photo", "coast-photo"]
          .map((id) => ({ id, path: "/" + id, licenseId: "public" })),
        { id: "unlicensed", path: "/hidden", licenseId: "unpublished" },
        { id: "draft", path: "/draft", licenseId: "public", draft: true },
      ],
      newsItems: [
        { ...report, id: "explicit", imageId: "report-photo" },
        { ...report, id: "venue", imageId: "unlicensed" },
        { ...report, id: "event", subject: { eventId: "own" } },
        { ...report, id: "member", subject: { destinationId: "resort" } },
        { ...report, id: "shared", subject: { eventId: "festival" } },
        { ...report, id: "parent", subject: { parkId: "east" } },
        { ...report, id: "missing", subject: { parkId: "other" } },
      ],
    };
    return (records[key] ?? []).map((record) => ({ data: { slug: "example", history: [], ...record } }));
  },
}));

it("uses the same licensed news photos on detail pages and in the feed without changing history", async () => {
  const { newsPages, subjects } = await getHistorySubjects(await getCurrentNews());
  const reports = newsPages.flatMap((page) => page.items);
  expect(Object.fromEntries(reports.map((item) => [item.id, item.image?.id]))).toEqual({
    explicit: "report-photo", event: "own-photo", venue: "park-photo", member: "park-photo",
    shared: "coast-photo", parent: "coast-photo", missing: undefined,
  });
  expect(reports.find((item) => item.id === "venue")?.imageSubject).toBe("Alton Towers");
  expect(reports.find((item) => item.id === "explicit")?.imageSubject).toBeUndefined();
  expect(subjects.find((subject) => subject.name === "Christmas")?.imageId).toBeUndefined();
  const { updates } = await getRecentUpdates();
  for (const report of reports) {
    const row = updates.find((update) => update.newsHref?.endsWith("#" + report.id));
    expect(row?.photo?.url ?? row?.fallbackSrc).toBe(report.image?.path ?? "/fallbacks/park.svg");
  }
});
