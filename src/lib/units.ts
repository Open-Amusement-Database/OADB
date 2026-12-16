export type Units = { distance: "m" | "ft"; speed: "km/h" | "mph" };
export const metric: Units = { distance: "m", speed: "km/h" };

export function displayUnits(): Units {
  const { distance, speed } = document.documentElement.dataset;
  return { distance: distance === "ft" ? "ft" : "m", speed: speed === "mph" ? "mph" : "km/h" };
}

// Number of stored units per display unit.
const conversions = {
  m: { unit: "ft", factor: 0.3048 },
  cm: { unit: "in", factor: 2.54 },
  mm: { unit: "in", factor: 25.4 },
  km: { unit: "mi", factor: 1.609344 },
  "km/h": { unit: "mph", factor: 1.609344 },
};
export type MeasurementUnit = keyof typeof conversions;

export function conversion(unit: MeasurementUnit, units: Units) {
  const convert = unit === "km/h" ? units.speed === "mph" : units.distance === "ft";
  return convert ? conversions[unit] : { unit, factor: 1 };
}

export function displayNumber(value: number, factor: number) {
  return factor === 1 ? value : Number((value / factor).toFixed(1));
}

export function measurementText(value: number, unit: MeasurementUnit, units: Units) {
  const display = conversion(unit, units);
  const number =
    unit === "km"
      ? (value / display.factor).toFixed(1)
      : displayNumber(value, display.factor).toLocaleString("en");
  return number + " " + display.unit;
}

// Static pages also work before hydration and with scripts disabled. Keep only distinct variants.
export function unitText(format: (units: Units) => string) {
  const text = format(metric);
  // Most history events have no measurements. Skip formatting those three more times.
  if (!/\d (?:m|cm|mm|km|km\/h)\b/.test(text)) return text;
  const feet = format({ ...metric, distance: "ft" });
  const mph = format({ ...metric, speed: "mph" });
  if (text === feet && text === mph) return text;
  return {
    text,
    feet: feet !== text ? feet : undefined,
    mph: mph !== text ? mph : undefined,
    both: feet !== text && mph !== text ? format({ distance: "ft", speed: "mph" }) : undefined,
  };
}
