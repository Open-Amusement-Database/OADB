import { defineCollection } from "astro:content";
import {
  attractionsSchema,
  contributorsSchema,
  destinationsSchema,
  districtsSchema,
  eventsSchema,
  imagesSchema,
  licensesSchema,
  organizationsSchema,
  parksSchema,
  parkRegionsSchema,
  rideModelsSchema,
  restaurantsSchema,
  shopsSchema,
  showsSchema,
  taxonomySchema,
} from "./schemas";

export * from "./schemas";

export const collections = {
  contributors: defineCollection({ type: "data", schema: contributorsSchema }),
  organizations: defineCollection({ type: "data", schema: organizationsSchema }),
  licenses: defineCollection({ type: "data", schema: licensesSchema }),
  images: defineCollection({ type: "data", schema: imagesSchema }),
  destinations: defineCollection({ type: "data", schema: destinationsSchema }),
  districts: defineCollection({ type: "data", schema: districtsSchema }),
  restaurants: defineCollection({ type: "data", schema: restaurantsSchema }),
  shops: defineCollection({ type: "data", schema: shopsSchema }),
  parkRegions: defineCollection({ type: "data", schema: parkRegionsSchema }),
  parks: defineCollection({ type: "data", schema: parksSchema }),
  rideModels: defineCollection({ type: "data", schema: rideModelsSchema }),
  attractions: defineCollection({ type: "data", schema: attractionsSchema }),
  shows: defineCollection({ type: "data", schema: showsSchema }),
  events: defineCollection({ type: "data", schema: eventsSchema }),
  taxonomy: defineCollection({ type: "data", schema: taxonomySchema }),
};
