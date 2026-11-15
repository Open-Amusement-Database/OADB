import type { Show } from "../content/schemas";

type ShowTiming = Pick<Show, "status" | "seasonal" | "runs">;

export function showsAtVenue<T extends { data: Pick<Show, "venueId" | "status" | "runs"> }>(
  shows: T[],
  venueId: string,
): T[] {
  return shows.flatMap((show) => {
    const isDefaultVenue = show.data.venueId === venueId;
    const runs = show.data.runs?.filter((run) =>
      run.venueId ? run.venueId === venueId : !run.enclosingParkRegionId && isDefaultVenue,
    );
    if (!isDefaultVenue && !runs?.length) return [];
    return [
      {
        ...show,
        data: {
          ...show.data,
          runs,
          // Being active elsewhere does not establish an ongoing run at an old venue.
          status: !isDefaultVenue && show.data.status === "active" ? undefined : show.data.status,
        },
      },
    ];
  });
}

function formatShowDate(date: string) {
  if (date.length === 4) return date;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    ...(date.length === 10 ? { day: "numeric" as const } : {}),
  }).format(new Date(`${date.length === 7 ? `${date}-01` : date}T00:00:00Z`));
}

export function showDateRange(show: Pick<Show, "seasonal" | "runs">) {
  const runs = show.runs ?? [];
  const starts = runs.flatMap((run) => (run.startDate ? [run.startDate] : [])).sort();
  const start = starts[0];
  const latestRun = [...runs].sort((a, b) =>
    (b.startDate ?? b.endDate ?? "").localeCompare(a.startDate ?? a.endDate ?? ""),
  )[0];
  // An open latest engagement takes precedence over earlier completed seasons.
  const end = latestRun?.endDate
    ? runs
        .flatMap((run) => (run.endDate ? [run.endDate] : []))
        .sort()
        .at(-1)
    : undefined;
  const range = show.seasonal
    ? `Seasonally from ${start?.slice(0, 4) ?? "unknown"} to ${end?.slice(0, 4) ?? "present"}`
    : `${start ? formatShowDate(start) : "Start unknown"} – ${end ? formatShowDate(end) : "present"}`;
  return runs.some((run) => run.status === "announced")
    ? `${range} (includes announced runs)`
    : range;
}

function dateBounds(date: string) {
  const [year, month, day] = date.split("-");
  if (!month) return { first: `${year}-01-01`, last: `${year}-12-31` };
  if (day) return { first: date, last: date };
  const lastDay = new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate();
  return { first: `${date}-01`, last: `${date}-${lastDay}` };
}

export function showSection(show: ShowTiming, today: string) {
  if (show.status === "retired") return "past";

  const runs = (show.runs ?? []).map((run) => ({
    ...run,
    start: run.startDate ? dateBounds(run.startDate) : undefined,
    end: run.endDate ? dateBounds(run.endDate) : undefined,
  }));

  // Require a confirmed start and dates precise enough to cover today.
  // An active, non-seasonal production can have an ongoing, open-ended run.
  if (
    runs.some(
      (run) =>
        run.status === "confirmed" &&
        run.start &&
        run.start.last <= today &&
        (run.end ? run.end.first >= today : show.status === "active" && !show.seasonal),
    )
  )
    return "current";

  if (runs.some((run) => run.start && run.start.first > today)) return "upcoming";

  if (
    runs.length &&
    runs.every((run) => run.status === "confirmed" && run.end && run.end.last < today)
  )
    return "past";

  // Unknown dates and elapsed announcements never establish actual performances.
  if (!runs.length && show.status === "active" && !show.seasonal) return "current";
  if (show.status === "planned" && runs.every((run) => !run.start && !run.end)) return "upcoming";
  return "unknown";
}

const sections = [
  { id: "current", title: "Current shows" },
  { id: "upcoming", title: "Upcoming shows" },
  { id: "past", title: "Past shows" },
  { id: "unknown", title: "Timing unconfirmed" },
] as const;

export function groupShows<T extends { data: ShowTiming & { name: string } }>(
  shows: T[],
  today: string,
) {
  const grouped = sections.map((section) => ({ ...section, shows: [] as T[] }));
  for (const show of shows) {
    const section = grouped.find((group) => group.id === showSection(show.data, today))!;
    section.shows.push(show);
  }
  for (const section of grouped)
    section.shows.sort((a, b) => a.data.name.localeCompare(b.data.name, "en"));
  return grouped.filter((section) => section.shows.length);
}
