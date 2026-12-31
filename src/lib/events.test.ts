import { describe, expect, it } from "vitest";
import type { EventRun } from "../content/schemas";
import { appearanceMatchesEdition, editionParticipants, eventDateRange, eventEditionSummary, eventListingIds, groupEventItems, isPastEvent, newestEventRuns, unassignedParticipants, type EventParticipant } from "./events";

const edition: EventRun = {
  label: "2026–2027", startDate: "2026-11-28", endDate: "2027-01-17",
  status: "announced", sources: [{ name: "Programme" }],
};

describe("event edition summaries", () => {
  const today = "2026-11-24";
  const run = (startDate?: string, endDate?: string): EventRun => ({
    label: "Edition", status: "confirmed", sources: [{ name: "Programme" }], startDate, endDate,
  });

  it("keeps off-season and undated events visible while separating past programmes", () => {
    expect(isPastEvent({ recurrence: "annual", runs: [run("2026-07", "2026-08")] }, today)).toBe(false);
    expect(isPastEvent({ recurrence: "oneOff", runs: [run("2026-07", "2026-08")] }, today)).toBe(true);
    expect(isPastEvent({ recurrence: "oneOff", runs: [run("2026-07", "2026-11")] }, today)).toBe(false);
    expect(isPastEvent({ runs: [run("2024-11-23")] }, today)).toBe(true);
    expect(isPastEvent({ runs: [run("2024-11")] }, today)).toBe(false);
    expect(isPastEvent({ runs: [run("2000"), run()] }, today)).toBe(false);
    expect(isPastEvent({}, today)).toBe(false);
    expect(isPastEvent({ finalEditionYear: 2025 }, today)).toBe(true);
    expect(isPastEvent({ finalEditionYear: 2026, runs: [run("2026-01", "2026-03")] }, today)).toBe(true);
    expect(isPastEvent({ finalEditionYear: 2027, runs: [edition] }, today)).toBe(false);
  });

  it("counts recorded annual editions across gaps without inventing missing editions", () => {
    expect(eventEditionSummary({ recurrence: "annual", runs: [run("2019"), run("2022"), run("2026")] }, today))
      .toBe("3 recorded annual editions since 2019");
    expect(eventEditionSummary({ recurrence: "annual", runs: [run("2026")] }, today))
      .toBe("1 recorded annual edition since 2026");
  });

  it.each([
    ["2024-11-23", "between 2019 and 2024"],
    ["2024-11-24", "since 2019"],
    ["2024-11", "since 2019"],
    ["2024", "since 2019"],
  ])("uses a two-year cutoff at supported precision for %s", (endDate, expected) => {
    expect(eventEditionSummary({ recurrence: "annual", runs: [run("2019"), run("2024-01", endDate)] }, today))
      .toBe(`2 recorded annual editions ${expected}`);
  });

  it("honours a known final edition even when it is recent", () => {
    expect(eventEditionSummary({ recurrence: "annual", finalEditionYear: 2026,
      runs: [run("2023"), run("2026-08")] }, today))
      .toBe("2 recorded annual editions between 2023 and 2026");
  });

  it("keeps a cross-year ongoing or announced season open", () => {
    expect(eventEditionSummary({ recurrence: "annual", runs: [run("2019"), run("2024-11-01", "2025-01-10")] }, today))
      .toBe("2 recorded annual editions since 2019");
    expect(eventEditionSummary({ recurrence: "annual", runs: [run("2022"), edition] }, today))
      .toBe("2 recorded annual editions since 2022");
  });

  it("does not infer recurrence or occurrence from a single record", () => {
    expect(eventEditionSummary({ runs: [run("2022")] }, today)).toBe("1 recorded edition");
    expect(eventEditionSummary({ recurrence: "oneOff", runs: [run("2022")] }, today)).toBe("Occurred once");
    expect(eventEditionSummary({ recurrence: "oneOff", runs: [edition] }, today)).toBe("One-off event announced");
    expect(eventEditionSummary({ recurrence: "oneOff", runs: [{ ...edition, startDate: "2020" }] }, today))
      .toBe("One-off event announced");
    expect(eventEditionSummary({ runs: [run("2020"), run("2026")] }, today)).toBe("2 recorded editions");
  });

  it("does not infer a debut year from incomplete dates or parse years from labels", () => {
    const runs = [{ ...run(), label: "Historical span 2000–2010" }, run("2026")];
    expect(eventEditionSummary({ recurrence: "annual", runs }, today)).toBe("2 recorded annual editions");
    expect(eventEditionSummary({ recurrence: "annual", finalEditionYear: 2026, runs }, today))
      .toBe("2 recorded annual editions · final edition 2026");
    expect(eventEditionSummary({}, today)).toBe("No editions recorded");
  });
});

describe("event editions", () => {
  it("uses an explicit edition even without dates and never falls back to another one", () => {
    const linked = { ...edition, eventRunId: "winter-2025" };
    expect(appearanceMatchesEdition({ eventRunId: "winter-2025" }, { id: "winter-2025" })).toBe(true);
    expect(appearanceMatchesEdition(linked, { ...edition, id: "winter-2026" })).toBe(false);
    expect(appearanceMatchesEdition(linked, edition)).toBe(false);
    const overlay: EventParticipant = { name: "Lights", parkName: "Park", kind: "Overlay", runs: [linked] };
    expect(unassignedParticipants([overlay], [edition])).toEqual([overlay]);
    expect(editionParticipants([overlay], { ...edition, id: "winter-2025" })).toEqual([overlay]);
    expect(unassignedParticipants([overlay], [{ ...edition, id: "winter-2025" }])).toEqual([]);
  });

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

it("groups only event-exclusive shows, once per public event and once in the total", () => {
  const events = ["summer", "winter"].map((id) => ({
    event: { data: { id, name: id } }, href: `/events/${id}`,
  }));
  const items = [
    { name: "Seasonal" },
    { name: "Mixed", runs: [{ eventId: "summer" }, {}] },
    { name: "Unpublished", runs: [{ eventId: "draft" }] },
    { name: "Returning", runs: [{ eventId: "winter" }, { eventId: "summer" }, { eventId: "winter" }] },
  ];
  const result = groupEventItems(items, events, (item) => item.runs?.map((run) => run.eventId));
  expect(result.regular).toEqual(items.slice(0, 3));
  expect(result.count).toBe(1);
  expect(result.byEvent.map(({ href, items }) => [href, items])).toEqual([
    ["/events/summer", [items[3]]], ["/events/winter", [items[3]]],
  ]);
});

it("distinguishes seasonal and former event entries from permanent hosts and unrelated seasonal rides", () => {
  const eventIds = ["winter"];
  const eventAppearances = [{ ...edition, eventId: "summer" }];
  expect(eventListingIds({ seasonal: true, eventIds, eventAppearances })).toEqual(["winter", "summer"]);
  expect(eventListingIds({ seasonal: true, eventAppearances })).toEqual(["summer"]);
  expect(eventListingIds({ status: "removed", eventIds })).toEqual(["winter"]);
  expect(eventListingIds({ status: "current", eventIds })).toBeUndefined();
  expect(eventListingIds({ status: "operating", eventAppearances })).toBeUndefined();
  expect(eventListingIds({ seasonal: true })).toBeUndefined();
});
