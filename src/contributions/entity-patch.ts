import { attractionsSchema, parksSchema } from "../content/schemas";
import { ContributionError } from "./github";
import { fieldPatch, type FieldPatch } from "./patch";

export const entitySchemas = { parks: parksSchema, attractions: attractionsSchema };

// Use the same update at preview and publication. Only the server determines the
// original value at preview. At publication compare it with the latest Git file.
export function setField(
  record: Record<string, unknown>,
  path: FieldPatch["path"],
  value: FieldPatch["value"],
  expected?: FieldPatch["from"],
) {
  const keys = path.slice(1).split("/");
  const key = keys.pop()!;
  let parent = record;
  for (const part of keys) {
    parent[part] ??= {};
    parent = parent[part] as Record<string, unknown>;
  }
  const from = parent[key] ?? null;
  if (expected !== undefined && JSON.stringify(from) !== JSON.stringify(expected))
    throw new ContributionError("The record changed. Review your suggestion again.", 409);
  const patch = fieldPatch.parse({ path, from, value });
  parent[key] = value;
  return patch;
}

export function checkEntity(
  collection: keyof typeof entitySchemas,
  record: Record<string, unknown>,
) {
  const height = record.heightRestrictionCm as
    | { min?: number; minUnaccompanied?: number; max?: number }
    | undefined;
  if (
    height &&
    ((height.min ?? 0) > (height.minUnaccompanied ?? height.max ?? Infinity) ||
      (height.minUnaccompanied ?? height.min ?? 0) > (height.max ?? Infinity))
  )
    throw new ContributionError("The minimum conflicts with another height restriction.", 409);
  if (!entitySchemas[collection].safeParse(record).success)
    throw new ContributionError(
      "This edit conflicts with the record’s existing data. Please check the suggested changes.",
      409,
    );
}
