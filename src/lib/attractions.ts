import type { Attraction, AttractionType, RideModel, VehicleRestraintType } from "../content/schemas";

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

export const defaultAttractionType = "ride";

export function attractionListType({ attractionType, rideModel }: Attraction) {
  return attractionType ?? (typeof rideModel === "object" ? "ride" : "unclassified");
}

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

/** A family specification applies to its variants unless a more specific record supplies a value. */
export function rideMaterials(
  model: RideModel | undefined,
  models: ReadonlyMap<string, { data: RideModel }>,
  trajectory?: Attraction["trajectory"],
) {
  let trackMaterial = trajectory?.trackMaterial;
  let supportMaterial = trajectory?.supportMaterial;
  const visited = new Set<string>();
  while (model && !visited.has(model.id) && (!trackMaterial || !supportMaterial)) {
    visited.add(model.id);
    trackMaterial ??= model.trackMaterial;
    supportMaterial ??= model.supportMaterial;
    model = model.parentRideModelId ? models.get(model.parentRideModelId)?.data : undefined;
  }
  return { trackMaterial, supportMaterial };
}
