import type { Attraction } from "../content/schemas";

export const sortAttractionsByName = (left: Attraction, right: Attraction) =>
  left.name.localeCompare(right.name, "en");

export const rideStatusSections = [
  {
    id: "removed-rides",
    title: "Removed or defunct attractions",
    statuses: ["removed", "defunct"],
  },
  { id: "sbno-rides", title: "Standing but not operating", statuses: ["sbno"] },
  {
    id: "future-rides",
    title: "Announced and under construction",
    statuses: ["planned", "underConstruction"],
  },
] as const;

export function splitRidesByStatus<T extends { data: Attraction }>(rides: T[]) {
  const current = rides.filter(
    ({ data }) => data.status === "operating" || data.status === "seasonal",
  );
  const sections = rideStatusSections.map((section) => ({
    ...section,
    rides: rides.filter(({ data }) => section.statuses.includes(data.status as never)),
  }));

  return { current, sections };
}
