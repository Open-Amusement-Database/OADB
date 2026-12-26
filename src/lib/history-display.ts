import type { HistoryChange, HistoryEvent } from "../content/schemas";
import { measurementText, metric, type Units } from "./units";
import type { JsonValue } from "../content/history";

const statusText: Record<string, string> = {
  operating: "operating",
  sbno: "standing but not operating",
  defunct: "permanently closed",
  removed: "removed",
  closed: "closed",
  planned: "planned",
  cancelled: "cancelled",
  underConstruction: "under construction",
  active: "active",
  retired: "retired",
  current: "current",
  former: "former",
};
const restraintText: Record<string, string> = {
  lapBar: "lap bar",
  overTheShoulder: "over-the-shoulder",
  vest: "vest",
  seatbelt: "seatbelt",
  tBar: "T-bar",
  none: "none",
  other: "other",
};
const labels: Record<string, string> = {
  name: "Name",
  plannedClosureDate: "Planned closure",
  ownership: "Ownership",
  operation: "Operator",
  location: "Location",
  geo: "Location",
  lengthM: "Track length",
  heightM: "Height",
  dropM: "Drop",
  maxSpeedKmh: "Maximum speed",
  inversionsCount: "Number of inversions",
  maxGForce: "Maximum G-force",
  steepestDropDeg: "Steepest drop",
  seatsPerVehicle: "Seats per vehicle",
  trainsOrVehicles: "Number of trains or vehicles",
  ridersPerHour: "Hourly capacity",
  manufacturerIds: "Manufacturer",
  parkId: "Park",
  rideModelId: "Ride model",
  organizationId: "Organization",
  lat: "Latitude",
  lng: "Longitude",
  imageIds: "Images",
  primaryImageId: "Primary image",
  vehicles: "Vehicles",
  carsPerTrain: "Cars per train",
  restraintType: "Restraint type",
};
export function historyFieldLabel(path: string) {
  if (path === "vehicles.manufacturerIds") return "Vehicle manufacturer";
  if (path === "vehicles.model") return "Vehicle model";
  if (path === "vehicles.count") return "Vehicle count";
  const key =
    path
      .split(".")
      .filter((part) => !/^\d+$/.test(part))
      .at(-1) ?? path;
  return (
    labels[key] ??
    key
      .replace(/Ids?$/, "")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/^./, (letter) => letter.toUpperCase())
  );
}
export function formatHistoryDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  if (!month) return String(year);
  return new Intl.DateTimeFormat("en", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    ...(day ? { day: "numeric" as const } : {}),
  }).format(new Date(Date.UTC(year!, month - 1, day ?? 1)));
}
function valueText(value: JsonValue, path: string, names: Map<string, string>, units: Units): string {
  if (value === null) return "absent";
  if (typeof value === "boolean") return value ? "yes" : "no";
  if (typeof value === "number") {
    if (path.endsWith("Kmh")) return measurementText(value, "km/h", units);
    if (path.endsWith("trackGaugeMm")) return measurementText(value, "mm", units);
    if (path.startsWith("heightRestrictionCm.")) return measurementText(value, "cm", units);
    if (/(?:lengthM|heightM|dropM)$/.test(path)) return measurementText(value, "m", units);
    const unit = /(?:Deg|\.lat|\.lng)$/.test(path) ? "°" : "";
    return `${value.toLocaleString("en")}${unit}`;
  }
  if (typeof value === "string") {
    if (path.endsWith("restraintType")) return restraintText[value] ?? value;
    return names.get(value) ?? statusText[value] ?? value;
  }
  if (Array.isArray(value))
    return value.length ? value.map((item) => valueText(item, path, names, units)).join(", ") : "none";
  if (typeof value.organizationId === "string") {
    const stake = typeof value.stakePercent === "number" ? ` (${value.stakePercent}%)` : "";
    return `${names.get(value.organizationId) ?? value.organizationId}${stake}`;
  }
  return Object.entries(value)
    .map(
      ([key, child]) => `${historyFieldLabel(key)}: ${valueText(child, `${path}.${key}`, names, units)}`,
    )
    .join("; ");
}
export function formatHistoryChange(
  change: HistoryChange,
  names = new Map<string, string>(),
  units: Units = metric,
): string {
  const { path, oldValue, newValue } = change;
  const label = historyFieldLabel(path);
  const before = oldValue === undefined ? undefined : valueText(oldValue, path, names, units);
  const after = newValue === undefined ? undefined : valueText(newValue, path, names, units);
  if (path === "plannedClosureDate") {
    if (newValue === null) return "Closure plan cleared.";
    if (typeof newValue === "string")
      return typeof oldValue === "string"
        ? `Planned closure updated from ${formatHistoryDate(oldValue)} to ${formatHistoryDate(newValue)}.`
        : `Closure planned for ${formatHistoryDate(newValue)}.`;
    if (typeof oldValue === "string")
      return `Previously planned closure: ${formatHistoryDate(oldValue)}.`;
  }
  if (path === "name" && typeof newValue === "string")
    return typeof oldValue === "string"
      ? `Renamed from “${oldValue}” to “${newValue}”.`
      : `Renamed to “${newValue}”.`;
  if (path === "status" && typeof newValue === "string") {
    const actions: Record<string, string> = {
      operating: ["sbno", "closed", "defunct"].includes(String(oldValue))
        ? "Reopened"
        : "Opened to the public",
      sbno: "Operation suspended",
      defunct: "Permanently closed",
      removed: "Removed",
      closed: "Closed",
      planned: "Plans announced",
      cancelled: "Project cancelled",
      underConstruction: "Construction began",
      active: "Became active",
      retired: "Retired",
      former: "Became a former area",
      current: "Became a current area",
    };
    return actions[newValue]
      ? `${actions[newValue]}.`
      : `Status changed${before ? ` from ${before}` : ""} to ${after}.`;
  }
  if (path === "ownership" && after)
    return before ? `Ownership passed from ${before} to ${after}.` : `Acquired by ${after}.`;
  if (newValue === null) return `${label} was no longer recorded.`;
  if (oldValue === null && after) return `${label} set to ${after}.`;
  if (typeof oldValue === "number" && typeof newValue === "number")
    return `${label} ${newValue > oldValue ? "increased" : "decreased"} from ${before} to ${after}.`;
  if (before && after) return `${label} changed from ${before} to ${after}.`;
  return after !== undefined
    ? `${label}: ${after}.`
    : `Previously recorded ${label.toLowerCase()}: ${before}.`;
}
export function historyEventTitle(event: HistoryEvent): string {
  if (event.title) return event.title;
  const paths = event.changes?.map((change) => change.path) ?? [];
  if (paths.length === 1 && paths[0] === "plannedClosureDate") return "Closure plan updated";
  if (paths.length === 1 && paths[0] === "name") return "Renamed";
  if (paths.length === 1 && paths[0] === "ownership") return "Ownership changed";
  if (paths.length === 1 && paths[0] === "status")
    return formatHistoryChange(event.changes![0]).replace(/\.$/, "");
  return paths.length ? "Updated" : "Historical event";
}
export function historicalNames(history: HistoryEvent[], currentName: string): string[] {
  return [
    ...new Set(
      history
        .flatMap(
          (event) =>
            event.changes
              ?.filter((change) => change.path === "name")
              .flatMap((change) => [change.oldValue, change.newValue]) ?? [],
        )
        .filter((value): value is string => typeof value === "string" && value !== currentName),
    ),
  ];
}
