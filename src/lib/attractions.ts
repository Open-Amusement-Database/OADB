import type { Attraction } from "../content/schemas";

const nonRideTypes = new Set<Attraction["type"]>(["show", "walkthrough"]);

export const isRide = (attraction: Attraction) => !nonRideTypes.has(attraction.type);

export const sortAttractionsByName = (left: Attraction, right: Attraction) =>
  left.name.localeCompare(right.name, "en");
