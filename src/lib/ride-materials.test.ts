import { expect, it } from "vitest";
import { rideModelsSchema } from "../content/schemas";
import { rideMaterials } from "./attractions";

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
