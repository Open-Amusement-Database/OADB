import { expect, it } from "vitest";
import { rideModelsSchema } from "../content/schemas";
import { rideMaterials, rideModelLineage } from "./attractions";

it("includes every model in a multi-level lineage and stops at a repeated model", () => {
  const root = rideModelsSchema.parse({ id: "root", slug: "root", name: "Root", manufacturerId: "maker" });
  const family = { ...root, id: "family", parentRideModelId: root.id };
  const variant = { ...root, id: "variant", parentRideModelId: family.id };
  const models = new Map([root, family, variant].map((data) => [data.id, { data }]));
  expect([...rideModelLineage(variant, models)]).toEqual([variant, family, root]);

  const cyclicRoot = { ...root, parentRideModelId: family.id };
  models.set(root.id, { data: cyclicRoot });
  expect([...rideModelLineage(variant, models)]).toEqual([variant, family, cyclicRoot]);
});

it("resolves each material from the installation, variant, then family", () => {
  const family = rideModelsSchema.parse({
    id: "family",
    slug: "family",
    name: "Family",
    manufacturerId: "maker",
    trackMaterial: "steel",
    supportMaterial: "steel",
  });
  const variant = {
    ...family,
    id: "variant",
    parentRideModelId: family.id,
    trackMaterial: undefined,
    supportMaterial: "wood" as const,
  };
  const models = new Map([[family.id, { data: family }]]);

  expect(rideMaterials(variant, models)).toEqual({
    trackMaterial: "steel",
    supportMaterial: "wood",
  });
  expect(rideMaterials(variant, models, { trackMaterial: "mixed" })).toEqual({
    trackMaterial: "mixed",
    supportMaterial: "wood",
  });
  expect(rideMaterials(undefined, models, { supportMaterial: "unknown" })).toEqual({
    trackMaterial: undefined,
    supportMaterial: "unknown",
  });
});
