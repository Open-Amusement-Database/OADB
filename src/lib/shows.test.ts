import { describe, expect, it } from "vitest";
import type { Show, ShowRun } from "../content/schemas";
import { groupShows, showDateRange, showSection, showsAtVenue } from "./shows";

const today = "2026-11-15";
const run = (dates: Partial<ShowRun> = {}): ShowRun => ({
  label: "Season",
  status: "confirmed",
  sources: [{ name: "Programme" }],
  ...dates,
});
type Timing = Pick<Show, "status" | "seasonal" | "runs">;

describe("show date ranges", () => {
  it("retains the available date precision for a regular show", () => {
    expect(showDateRange({ runs: [run({ startDate: "2002-03-28", endDate: "2019-11-03" })] })).toBe(
      "28 March 2002 – 3 November 2019",
    );
    expect(showDateRange({ runs: [run({ startDate: "2019-12-06" })] })).toBe(
      "6 December 2019 – present",
    );
    expect(showDateRange({ runs: [run({ startDate: "2002", endDate: "2019-11" })] })).toBe(
      "2002 – November 2019",
    );
  });

  it("summarizes multiple seasonal runs by year regardless of their stored order", () => {
    expect(
      showDateRange({
        seasonal: true,
        runs: [
          run({ startDate: "2024-11", endDate: "2025-01" }),
          run({ startDate: "2022-11", endDate: "2023-01" }),
        ],
      }),
    ).toBe("Seasonally from 2022 to 2025");
  });

  it("uses present for the latest open run rather than an earlier season's end", () => {
    expect(
      showDateRange({
        seasonal: true,
        runs: [run({ startDate: "2025-11" }), run({ startDate: "2022-11", endDate: "2023-01" })],
      }),
    ).toBe("Seasonally from 2022 to present");
    expect(
      showDateRange({
        seasonal: true,
        runs: [run({ startDate: "2022-11" }), run({ startDate: "2024-11", endDate: "2025-01" })],
      }),
    ).toBe("Seasonally from 2022 to 2025");
  });

  it("keeps announced dates qualified and never invents a missing start", () => {
    expect(
      showDateRange({
        seasonal: true,
        runs: [
          run({ startDate: "2025", endDate: "2026" }),
          run({ startDate: "2026-11", endDate: "2027-01", status: "announced" }),
        ],
      }),
    ).toBe("Seasonally from 2025 to 2027 (includes announced runs)");
    expect(showDateRange({ runs: [run({ endDate: "2019" })] })).toBe("Start unknown – 2019");
    expect(showDateRange({})).toBe("Start unknown – present");
  });
});

describe("show grouping", () => {
  it.each<[string, Timing, string]>([
    [
      "ongoing Fabula-style run",
      { status: "active", runs: [run({ startDate: "2019-12-06" })] },
      "current",
    ],
    [
      "retired production",
      { status: "retired", runs: [run({ startDate: "2002", endDate: "2019" })] },
      "past",
    ],
    ["explicit active production without dates", { status: "active" }, "current"],
    ["new production without dates", { status: "planned" }, "upcoming"],
    [
      "announced but undated season",
      { status: "planned", runs: [run({ status: "announced" })] },
      "upcoming",
    ],
    [
      "returning seasonal production",
      {
        status: "active",
        seasonal: true,
        runs: [
          run({ startDate: "2025-11", endDate: "2026-01" }),
          run({ startDate: "2026-11-16", endDate: "2027-01", status: "announced" }),
        ],
      },
      "upcoming",
    ],
    [
      "season between engagements",
      {
        status: "active",
        seasonal: true,
        runs: [run({ startDate: "2025-11", endDate: "2026-01" })],
      },
      "past",
    ],
    ["seasonal label alone", { status: "active", seasonal: true }, "unknown"],
    [
      "old seasonal run without an end",
      { status: "active", seasonal: true, runs: [run({ startDate: "2000" })] },
      "unknown",
    ],
    ["unclassified production", {}, "unknown"],
    [
      "old open run with no current-status evidence",
      { runs: [run({ startDate: "2000" })] },
      "unknown",
    ],
    [
      "elapsed announcement",
      {
        status: "planned",
        runs: [run({ startDate: "2000", endDate: "2001", status: "announced" })],
      },
      "unknown",
    ],
    [
      "announcement scheduled for today",
      { runs: [run({ startDate: today, endDate: "2027-01-03", status: "announced" })] },
      "unknown",
    ],
    [
      "retired status overrides stale future bookings",
      { status: "retired", runs: [run({ startDate: "2027" })] },
      "past",
    ],
    ["partial start this year", { runs: [run({ startDate: "2026", endDate: "2027" })] }, "unknown"],
    [
      "partial end this month",
      { runs: [run({ startDate: "2026-01", endDate: "2026-11" })] },
      "unknown",
    ],
    ["future month", { runs: [run({ startDate: "2026-12" })] }, "upcoming"],
    [
      "bounded confirmed run",
      { seasonal: true, runs: [run({ startDate: "2026-10", endDate: "2026-12" })] },
      "current",
    ],
    [
      "opening day is included",
      { runs: [run({ startDate: today, endDate: "2026-11-20" })] },
      "current",
    ],
    [
      "final day is included",
      { runs: [run({ startDate: "2026-11-01", endDate: today })] },
      "current",
    ],
    [
      "current run takes priority over a future return",
      { runs: [run({ startDate: "2026-11-01", endDate: today }), run({ startDate: "2027" })] },
      "current",
    ],
  ])("classifies %s", (_name, show, expected) => {
    expect(showSection(show, today)).toBe(expected);
  });

  it("respects the last possible day of a partial end date, including leap years", () => {
    const show = { runs: [run({ startDate: "2023", endDate: "2024-02" })] };
    expect(showSection(show, "2024-02-29")).toBe("unknown");
    expect(showSection(show, "2024-03-01")).toBe("past");
  });

  it("groups each production once, omits empty groups and sorts without changing source data", () => {
    const shows = [
      { data: { name: "Zulu", status: "active" as const } },
      { data: { name: "Past", status: "retired" as const } },
      { data: { name: "Alpha", status: "active" as const } },
      { data: { name: "Unknown" } },
    ];
    const original = structuredClone(shows);
    const groups = groupShows(shows, today);
    expect(groups.map((group) => [group.id, group.shows.map((show) => show.data.name)])).toEqual([
      ["current", ["Alpha", "Zulu"]],
      ["past", ["Past"]],
      ["unknown", ["Unknown"]],
    ]);
    expect(shows).toEqual(original);
    expect(groupShows([], today)).toEqual([]);
  });
});

describe("venue-specific show lists", () => {
  it("scopes dates and timing to each venue, with run locations overriding the default", () => {
    const shows = [
      {
        data: {
          name: "Moving show",
          status: "active" as const,
          venueId: "new",
          runs: [
            run({ venueId: "old", startDate: "2020", endDate: "2021" }),
            run({ startDate: "2025" }),
            run({ enclosingParkRegionId: "square", startDate: "2027", endDate: "2027" }),
          ],
        },
      },
    ];
    const original = structuredClone(shows);
    const old = showsAtVenue(shows, "old");
    const current = showsAtVenue(shows, "new");
    expect(old[0].data.runs).toHaveLength(1);
    expect(showSection(old[0].data, today)).toBe("past");
    expect(showDateRange(old[0].data)).toBe("2020 – 2021");
    expect(current[0].data.runs).toHaveLength(1);
    expect(showSection(current[0].data, today)).toBe("current");
    expect(showsAtVenue(shows, "unrelated")).toEqual([]);
    expect(shows).toEqual(original);
  });

  it("supports run-only venues without claiming an undated historical engagement is current", () => {
    const shows = [
      {
        data: {
          name: "Moving show",
          status: "active" as const,
          runs: [
            run({ venueId: "old", startDate: "2000" }),
            run({ venueId: "next", startDate: "2027", status: "announced" }),
          ],
        },
      },
    ];
    expect(showSection(showsAtVenue(shows, "old")[0].data, today)).toBe("unknown");
    expect(showSection(showsAtVenue(shows, "next")[0].data, today)).toBe("upcoming");
    const legacy = [{ data: { name: "Resident", venueId: "venue", status: "active" as const } }];
    expect(showSection(showsAtVenue(legacy, "venue")[0].data, today)).toBe("current");
  });
});
