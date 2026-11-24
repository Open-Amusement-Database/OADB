import { describe, expect, it } from "vitest";
import type { EventRun } from "../content/schemas";
import { appearanceMatchesEdition, editionParticipants, eventDateRange, newestEventRuns, unassignedParticipants, type EventParticipant } from "./events";

const edition: EventRun = {
  label: "2026–2027", startDate: "2026-11-28", endDate: "2027-01-17",
  status: "announced", sources: [{ name: "Programme" }],
};

describe("event editions", () => {
  it("finds the latest dated edition without mutating source order or treating missing dates as present", () => {
    const runs = [{ ...edition, startDate: undefined, endDate: undefined },
      { ...edition, startDate: "2024-11", endDate: "2025-01" }, edition];
    expect(newestEventRuns(runs)[0]).toBe(edition);
    expect(runs[0].startDate).toBeUndefined();
    expect(eventDateRange(runs[0])).toBe("Dates not recorded");
    expect(eventDateRange({ startDate: "2026-11" })).toBe("November 2026 – End date unknown");
    expect(eventDateRange({ startDate: "2026", endDate: "2027" })).toBe("2026 – 2027");
  });

  it.each([
    [{ startDate: "2026-12-01", endDate: "2027-01-01" }, true],
    [{ startDate: "2026-01", endDate: "2026-02" }, false],
    [{ startDate: "2027-01-17" }, true],
    [{ endDate: "2026-11-28" }, true],
    [{ startDate: "2026-12" }, true],
    [{ startDate: "2026" }, false],
    [{ startDate: "2022-11-28" }, false],
    [{}, false],
  ])("uses only definite date overlap for %j", (appearance, expected) => {
    expect(appearanceMatchesEdition(appearance, edition)).toBe(expected);
  });

  it("keeps an undated edition and a possibly overlapping partial date unresolved", () => {
    expect(appearanceMatchesEdition(edition, { startDate: "2026" })).toBe(false);
    expect(appearanceMatchesEdition({ startDate: "2027-01" }, edition)).toBe(false);
    expect(appearanceMatchesEdition({ startDate: "2024-02" }, { startDate: "2024-02-01", endDate: "2024-02-29" })).toBe(true);
  });

  it("keeps unmatched appearances visible without duplicating an entire production in every edition", () => {
    const undated = { ...edition, label: "Historical performance", startDate: undefined, endDate: undefined };
    const participants: EventParticipant[] = [
      { name: "Returning show", parkName: "Park", kind: "Show", runs: [undated, edition] },
      { name: "Winter ride", parkName: "Park", kind: "Attraction", runs: [] },
      { name: "Area", parkName: "Park", kind: "Area", runs: [edition] },
    ];
    const original = structuredClone(participants);
    const matched = editionParticipants(participants, edition);
    expect(matched.map((p) => [p.name, p.runs.length])).toEqual([["Returning show", 1], ["Area", 1]]);
    expect(matched[0].runs[0].status).toBe("announced");
    const unmatched = unassignedParticipants(participants, [edition]);
    expect(unmatched.map((p) => p.name)).toEqual(["Returning show", "Winter ride"]);
    expect(unmatched[0].runs).toEqual([undated]);
    expect(participants).toEqual(original);
  });
});
