import { attractionTypeLabels } from "./attractions";

const shared = {
  country: "Country",
  country_code: "Country code",
  region: "Region",
  city: "City",
  status: "Status",
  opened: "Opening year",
  closed: "Closing year",
  seasonal: "Seasonal",
  has_photo: "Has photo",
};
export const fields = {
  parks: {
    name: "Park",
    ...shared,
    attraction_count: "Attractions",
    ride_count: "Rides",
    area_ha: "Area (ha)",
    has_water_park: "Has water park",
    latitude: "Latitude",
    longitude: "Longitude",
  },
  attractions: {
    name: "Attraction",
    park: "Park",
    ...shared,
    type: "Type",
    manufacturer: "Manufacturer",
    model: "Ride model",
    environment: "Environment",
    track_material: "Track material",
    height_m: "Height (m)",
    drop_m: "Drop (m)",
    speed_kmh: "Speed (km/h)",
    length_m: "Length (m)",
    inversions: "Inversions",
    min_height_cm: "Minimum rider height (cm)",
    riders_per_hour: "Riders per hour",
  },
};
export type Table = keyof typeof fields;
export type Filter = { field: string; operator: string; value: string };
export const pageSize = 50;
export const flags = ["seasonal", "has_photo", "has_water_park"];
export const numeric = [
  "opened",
  "closed",
  "attraction_count",
  "ride_count",
  "area_ha",
  "latitude",
  "longitude",
  "height_m",
  "drop_m",
  "speed_kmh",
  "length_m",
  "inversions",
  "min_height_cm",
  "riders_per_hour",
];
export const labels: Record<string, string> = {
  ...attractionTypeLabels,
  unclassified: "Unclassified",
  operating: "Operating",
  closed: "Closed",
  planned: "Planned",
  defunct: "Defunct",
  removed: "Removed",
  sbno: "Standing but not operating",
  underConstruction: "Under construction",
  indoor: "Indoor",
  outdoor: "Outdoor",
  mixed: "Mixed",
  steel: "Steel",
  wood: "Wood",
  unknown: "Unknown",
};
export const defaults = {
  parks: {
    columns: ["name", "country", "city", "status", "opened", "attraction_count"],
    sort: "attraction_count",
  },
  attractions: { columns: ["name", "park", "country", "type", "status", "opened"], sort: "opened" },
};
export const initialFilter = { field: "status", operator: "=", value: "operating" };

export function buildQuery(
  table: Table,
  filters: Filter[],
  sort: string,
  descending: boolean,
  matchAny = false,
) {
  const columns = new Set([...defaults[table].columns, ...filters.map((f) => f.field), sort]);
  for (const column of columns) {
    if (!Object.hasOwn(fields[table], column)) throw new Error("Choose a valid field.");
  }
  const conditions = filters.map(({ field, operator, value }) => {
    if (operator === "IS NULL" || operator === "IS NOT NULL") return field + " " + operator;
    if (!value.trim()) throw new Error("Enter a value for each filter or remove unused filters.");
    const literal = "'" + value.trim().replaceAll("'", "''") + "'";
    if (operator === "contains") return "instr(lower(" + field + "), lower(" + literal + ")) > 0";
    if (!["=", "!=", "<", ">", "<=", ">="].includes(operator))
      throw new Error("Choose a valid comparison.");
    const number = numeric.includes(field) || flags.includes(field);
    if (number && !Number.isFinite(Number(value))) throw new Error("Enter a valid number.");
    return [field, operator, number ? Number(value) : literal].join(" ");
  });
  return [
    "SELECT " + [...columns, "url", "COUNT(*) OVER () AS total_matches"].join(", "),
    "FROM " + table,
    conditions.length && "WHERE " + conditions.join(matchAny ? "\n   OR " : "\n  AND "),
    "ORDER BY " + sort + (descending ? " DESC" : " ASC") + " NULLS LAST, name, url",
  ]
    .filter(Boolean)
    .join("\n");
}
