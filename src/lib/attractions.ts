import type { Attraction } from "../content/schemas";

export const sortAttractionsByName = (left: Attraction, right: Attraction) =>
  left.name.localeCompare(right.name, "en");
