import type { FieldPark, FieldAttraction } from "../studio/field-catalog";

export interface ContributionCatalog {
  parks: FieldPark[];
  attractions: FieldAttraction[];
  organizations: { id: string; name: string; path: string }[];
}

export async function loadCatalog(origin = location.origin): Promise<ContributionCatalog> {
  const response = await fetch(new URL("/contribution-data.json", origin));
  if (!response.ok) throw new Error("Could not load parks and attractions. Reload to try again.");
  return response.json();
}
