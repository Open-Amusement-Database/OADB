import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";
import {
  attractionsSchema,
  contributorsSchema,
  destinationsSchema,
  districtsSchema,
  eventsSchema,
  imagesSchema,
  licensesSchema,
  newsItemsSchema,
  organizationsSchema,
  parksSchema,
  parkRegionsSchema,
  rideModelsSchema,
  restaurantsSchema,
  shopsSchema,
  showsSchema,
  taxonomySchema,
} from "./content/schemas";

function jsonEntries(collection: string) {
  return glob({
    base: `./src/content/${collection}`,
    pattern: "**/*.json",
    // Studio uses the collection entry ID to open its original JSON file.
    generateId: ({ entry }) => entry.slice(0, -".json".length),
  });
}

export const collections = {
  contributors: defineCollection({ loader: jsonEntries("contributors"), schema: contributorsSchema }),
  newsItems: defineCollection({ loader: jsonEntries("newsItems"), schema: newsItemsSchema }),
  organizations: defineCollection({ loader: jsonEntries("organizations"), schema: organizationsSchema }),
  licenses: defineCollection({ loader: jsonEntries("licenses"), schema: licensesSchema }),
  images: defineCollection({ loader: jsonEntries("images"), schema: imagesSchema }),
  destinations: defineCollection({ loader: jsonEntries("destinations"), schema: destinationsSchema }),
  districts: defineCollection({ loader: jsonEntries("districts"), schema: districtsSchema }),
  restaurants: defineCollection({ loader: jsonEntries("restaurants"), schema: restaurantsSchema }),
  shops: defineCollection({ loader: jsonEntries("shops"), schema: shopsSchema }),
  parkRegions: defineCollection({ loader: jsonEntries("parkRegions"), schema: parkRegionsSchema }),
  parks: defineCollection({ loader: jsonEntries("parks"), schema: parksSchema }),
  rideModels: defineCollection({ loader: jsonEntries("rideModels"), schema: rideModelsSchema }),
  attractions: defineCollection({ loader: jsonEntries("attractions"), schema: attractionsSchema }),
  shows: defineCollection({ loader: jsonEntries("shows"), schema: showsSchema }),
  events: defineCollection({ loader: jsonEntries("events"), schema: eventsSchema }),
  taxonomy: defineCollection({ loader: jsonEntries("taxonomy"), schema: taxonomySchema }),
};
