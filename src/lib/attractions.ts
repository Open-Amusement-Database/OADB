import type { Attraction, AttractionType, RideModel, TrajectoryMetric, VehicleRestraintType } from "../content/schemas";
import { eventListingIds } from "./events";

export const attractionTypeLabels = {
  ride: "Ride",
  activity: "Play / activity",
  exhibit: "Exhibit",
  theater: "Theater",
  movieTheater: "Movie theater",
} satisfies Record<AttractionType, string>;

export const vehicleRestraintLabels = {
  lapBar: "Lap bar",
  overTheShoulder: "Over-the-shoulder",
  vest: "Vest",
  seatbelt: "Seatbelt",
  tBar: "T-bar",
  none: "None",
  other: "Other",
} satisfies Record<VehicleRestraintType, string>;

export function preferredMetric(trajectory: Attraction["trajectory"], key: TrajectoryMetric) {
  const reported = trajectory?.metricCandidates?.[key];
  if (reported) return reported[0].value;
  return key === "lengthM" || key === "trackGaugeMm" ? trajectory?.[key] : trajectory?.metrics?.[key];
}

export const defaultAttractionType = "ride";

export function attractionListType({ attractionType, rideModel }: Attraction) {
  return attractionType ?? (typeof rideModel === "object" ? "ride" : "unclassified");
}

export const sortAttractionsByName = (left: Attraction, right: Attraction) =>
  left.name.localeCompare(right.name, "en");

export function featuredAttractionsForPark<T extends { data: Attraction }>(
  attractions: T[],
  featuredIds?: string[],
) {
  const selected = (featuredIds ?? [])
    .map((id) => attractions.find(({ data }) => data.id === id))
    .filter((entry) => entry !== undefined);
  if (selected.length) return selected;

  return [...attractions].sort(({ data: a }, { data: b }) =>
    Number(b.status === "operating") - Number(a.status === "operating") ||
    Number(Boolean(eventListingIds(a)?.length)) - Number(Boolean(eventListingIds(b)?.length)) ||
    Number(Boolean(b.primaryImageId)) - Number(Boolean(a.primaryImageId)) ||
    sortAttractionsByName(a, b),
  ).slice(0, 6);
}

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
  const current = rides.filter(({ data }) => data.status === "operating");
  const sections = rideStatusSections.map((section) => ({
    ...section,
    rides: rides.filter(({ data }) => section.statuses.includes(data.status as never)),
  }));

  return { current, sections };
}

export function rideModelLabel({ name, modelCode }: Pick<RideModel, "name" | "modelCode">) {
  if (!modelCode || name.toLowerCase().includes(modelCode.toLowerCase())) return name;
  return `${name} (${modelCode})`;
}

/** Walk from the current model to its oldest recorded ancestor. */
export function* rideModelLineage(
  model: RideModel | undefined,
  models: ReadonlyMap<string, { data: RideModel }>,
) {
  const visited = new Set<string>();
  while (model && !visited.has(model.id)) {
    visited.add(model.id);
    yield model;
    model = model.parentRideModelId ? models.get(model.parentRideModelId)?.data : undefined;
  }
}

/** A family specification applies to its variants unless a more specific record supplies a value. */
export function rideMaterials(
  model: RideModel | undefined,
  models: ReadonlyMap<string, { data: RideModel }>,
  trajectory?: Attraction["trajectory"],
) {
  let trackMaterial = trajectory?.trackMaterial;
  let supportMaterial = trajectory?.supportMaterial;
  for (const member of rideModelLineage(model, models)) {
    trackMaterial ??= member.trackMaterial;
    supportMaterial ??= member.supportMaterial;
    if (trackMaterial && supportMaterial) break;
  }
  return { trackMaterial, supportMaterial };
}
