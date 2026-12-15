import { z } from "astro/zod";

// Only these leaf fields can be set. No client-supplied file paths, array indexes,
// removals, identity changes or arbitrary subtrees. Parent objects keep their siblings.
const common = ["/status", "/seasonal", "/wikipedia"] as const;
const parks = [
  "/localName",
  "/website",
  "/timezone",
  "/areaHectares",
  "/featuredAttractionIds",
  "/address/streetAddress",
  "/address/postalCode",
  "/address/locality",
  "/address/region",
  "/address/full",
] as const;
const attractions = [
  "/description",
  "/environment",
  "/attractionType",
  "/plannedClosureDate",
  "/heightRestrictionCm/max",
  "/heightRestrictionCm/minUnaccompanied",
  "/capacity/simultaneousRiders",
  "/capacity/trainsOrVehicles",
  "/capacity/seatsPerVehicle",
  "/capacity/ridersPerCycle",
  "/capacity/cycleTimeSeconds",
  "/capacity/ridersPerHour",
  "/capacity/ridersPerHourMethod",
  "/trajectory/lengthM",
  "/trajectory/trackGaugeMm",
  "/trajectory/metrics/heightM",
  "/trajectory/metrics/dropM",
  "/trajectory/metrics/maxSpeedKmh",
  "/trajectory/metrics/steepestDropDeg",
  "/trajectory/metrics/inversionsCount",
  "/trajectory/metrics/maxGForce",
] as const;

export const fieldPaths = {
  parks: [...common, ...parks],
  attractions: [...common, ...attractions],
} as const;
export const editablePath = z.enum([...common, ...parks, ...attractions]);
const ids = z
  .array(
    z
      .string()
      .max(250)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  )
  .max(20);
const scalar = z.union([z.string().max(5000), z.number(), z.boolean()]);
export const fieldPatch = z
  .strictObject({
    path: editablePath,
    from: z.union([scalar, ids]).nullable(),
    value: z.union([scalar, ids]),
  })
  .superRefine(({ path, from, value }, ctx) => {
    const featured = path === "/featuredAttractionIds";
    if (
      Array.isArray(value) !== featured ||
      (from !== null && Array.isArray(from) !== featured) ||
      (Array.isArray(value) && (!value.length || new Set(value).size !== value.length)) ||
      (typeof value === "string" && !value.trim()) ||
      JSON.stringify(from) === JSON.stringify(value)
    )
      ctx.addIssue({ code: "custom", message: "Invalid or unchanged field value." });
    if (
      (path === "/website" || path === "/wikipedia") &&
      (typeof value !== "string" || !/^https?:\/\//i.test(value))
    )
      ctx.addIssue({ code: "custom", message: "Use an HTTP or HTTPS address." });
  });
export type FieldPatch = z.infer<typeof fieldPatch>;

export function patchLabel(path: FieldPatch["path"]) {
  if (path === "/featuredAttractionIds") return "Featured attractions";
  return path.slice(1).replaceAll("/", " › ");
}

export function describePatch(patch: FieldPatch, name: (id: string) => string | undefined) {
  const show = (value: FieldPatch["from"]) =>
    Array.isArray(value)
      ? value.map((id) => name(id) ?? id).join(", ") || "automatic selection"
      : (value ?? (patch.path === "/featuredAttractionIds" ? "automatic selection" : "unrecorded"));
  return patchLabel(patch.path) + ": " + show(patch.from) + " → " + show(patch.value);
}
