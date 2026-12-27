import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { formatHistoryChange, historicalNames, historyEventTitle } from "./history-display";
import { getOperationLabel } from "./entity-display";
import type { HistoryEvent } from "../content/schemas";

describe("human-readable field changes", () => {
  it("distinguishes a cancelled project from an operating park closing", () => {
    const change = { path: "status", oldValue: "planned", newValue: "cancelled" };
    expect(formatHistoryChange(change)).toBe("Project cancelled.");
    expect(getOperationLabel([{ date: "2019", changes: [change] }], "cancelled")).toBe("Cancelled");
  });

  it("renders closure announcements, rescheduling and clearing without claiming actual closure", () => {
    const announcement = {
      date: "2026-11-17",
      changes: [{ path: "plannedClosureDate", newValue: "2027-01-03" }],
    };
    expect(formatHistoryChange(announcement.changes[0])).toBe(
      "Closure planned for January 3, 2027.",
    );
    expect(formatHistoryChange({ path: "plannedClosureDate", newValue: "2027" })).toBe(
      "Closure planned for 2027.",
    );
    expect(
      formatHistoryChange({
        path: "plannedClosureDate",
        oldValue: "2027-01-03",
        newValue: "2027-02",
      }),
    ).toBe("Planned closure updated from January 3, 2027 to February 2027.");
    expect(
      formatHistoryChange({ path: "plannedClosureDate", oldValue: "2027-01-03", newValue: null }),
    ).toBe("Closure plan cleared.");
    expect(historyEventTitle(announcement)).toBe("Closure plan updated");
    expect(getOperationLabel([announcement], "operating")).toBe("Operating");
  });

  it("renders the migrated Dodonpa rebuild with names, directions and units", () => {
    const ride = JSON.parse(
      readFileSync("src/content/attractions/do-dodonpa-q30930493.json", "utf8"),
    );
    const event = ride.history.find(
      (event: HistoryEvent) =>
        event.date === "2017-07-15" && event.changes?.some((change) => change.path === "name"),
    );
    expect(historyEventTitle(event)).toBe("Rebuilt and renamed");
    expect(
      event.changes.map((change: Parameters<typeof formatHistoryChange>[0]) =>
        formatHistoryChange(change),
      ),
    ).toEqual([
      "Renamed from “Dodonpa” to “Do-Dodonpa”.",
      "Track length increased from 1,189 m to 1,244 m.",
      "Height decreased from 52 m to 49 m.",
      "Maximum speed increased from 172 km/h to 180 km/h.",
      "Number of inversions increased from 0 to 1.",
    ]);
    expect(getOperationLabel(ride.history, "removed")).toBe("Operated 2001–2024");
  });
  it("resolves ownership names and supports unknown previous owners", () => {
    const names = new Map([
      ["old", "Previous owner"],
      ["new", "New owner"],
    ]);
    expect(
      formatHistoryChange(
        {
          path: "ownership",
          oldValue: [{ organizationId: "old" }],
          newValue: [{ organizationId: "new" }],
        },
        names,
      ),
    ).toBe("Ownership passed from Previous owner to New owner.");
    expect(
      formatHistoryChange({ path: "ownership", newValue: [{ organizationId: "new" }] }, names),
    ).toBe("Acquired by New owner.");
  });
  it("handles reopening, false, empty lists and nested objects without raw JSON", () => {
    expect(formatHistoryChange({ path: "status", oldValue: "sbno", newValue: "operating" })).toBe(
      "Reopened.",
    );
    expect(formatHistoryChange({ path: "seasonal", oldValue: true, newValue: false })).toBe(
      "Seasonal changed from yes to no.",
    );
    expect(formatHistoryChange({ path: "tags", newValue: [] })).toBe("Tags: none.");
    expect(formatHistoryChange({ path: "location", newValue: { lat: 51, lng: 5 } })).toBe(
      "Location: Latitude: 51°; Longitude: 5°.",
    );
    expect(formatHistoryChange({ path: "location", newValue: null })).toBe(
      "Location was no longer recorded.",
    );
  });
  it("derives titles and search aliases from changes without event types", () => {
    const event = {
      date: "2000",
      changes: [{ path: "name", oldValue: "Former name", newValue: "Current name" }],
    };
    expect(historyEventTitle(event)).toBe("Renamed");
    expect(historicalNames([event, event], "Current name")).toEqual(["Former name"]);
    expect(historyEventTitle({ date: "2000", description: "A ceremony took place." })).toBe(
      "Historical event",
    );
  });
  it("keeps the first opening and distinguishes later demolition from closure", () => {
    const history = [
      { date: "1988", changes: [{ path: "status", newValue: "operating" }] },
      { date: "2021", changes: [{ path: "status", newValue: "sbno" }] },
      { date: "2022", changes: [{ path: "status", oldValue: "sbno", newValue: "operating" }] },
      { date: "2024", changes: [{ path: "status", newValue: "defunct" }] },
      { date: "2026", changes: [{ path: "status", newValue: "removed" }] },
    ];
    expect(getOperationLabel(history, "operating")).toBe("Operating since 1988");
    expect(getOperationLabel(history, "operating", true)).toBe("Seasonal operation since 1988");
    expect(getOperationLabel([], "operating", true)).toBe("Seasonal operation");
    expect(getOperationLabel(history, "removed")).toBe("Operated 1988–2024");
  });
  it("formats structured vehicle replacements and vehicle count changes", () => {
    const names = new Map([
      ["kumbak", "KumbaK"],
      ["vekoma", "Vekoma"],
    ]);
    expect(
      formatHistoryChange(
        {
          path: "vehicles",
          oldValue: { manufacturerIds: ["kumbak"], count: 2 },
          newValue: {
            manufacturerIds: ["vekoma"],
            model: "MK-1212",
            count: 2,
            restraintType: "overTheShoulder",
          },
        },
        names,
      ),
    ).toBe(
      "Vehicles changed from Manufacturer: KumbaK; Count: 2 to Manufacturer: Vekoma; Model: MK-1212; Count: 2; Restraint type: over-the-shoulder.",
    );
    expect(formatHistoryChange({ path: "vehicles.count", oldValue: 2, newValue: 3 })).toBe(
      "Vehicle count increased from 2 to 3.",
    );
  });
});
