import type { z } from "astro/zod";
import { rideModelLabel } from "../../lib/attractions";
import {
  attractionsSchema,
  contributorsSchema,
  destinationsSchema,
  districtsSchema,
  eventsSchema,
  imagesSchema,
  licensesSchema,
  newsItemsSchema,
  type NewsItem,
  organizationsSchema,
  parksSchema,
  parkRegionsSchema,
  rideModelsSchema,
  restaurantsSchema,
  shopsSchema,
  showsSchema,
  taxonomySchema,
  trajectoryMetricKeys,
} from "../../content/schemas";

export const collectionNames = [
  "licenses",
  "images",
  "contributors",
  "organizations",
  "destinations",
  "districts",
  "restaurants",
  "shops",
  "parks",
  "parkRegions",
  "rideModels",
  "attractions",
  "shows",
  "events",
  "newsItems",
  "taxonomy",
] as const;

export type CollectionName = (typeof collectionNames)[number];

export interface RelationshipDefinition {
  path: string;
  collection: CollectionName;
  multiple?: boolean;
  taxonomyKind?: string;
}

export interface PresentationTab {
  name: string;
  /** Top-level field names assigned to this tab. Unlisted fields use the first tab. */
  fields?: string[];
}

export interface CollectionDefinition {
  name: CollectionName;
  label: string;
  singularLabel: string;
  folder: `src/content/${CollectionName}`;
  schema: z.ZodType;
  titleFields: string[];
  searchFields: string[];
  filenameField: "id" | "slug";
  relationships: RelationshipDefinition[];
  presentation?: { sections: string[]; modalArrays?: string[]; tabs?: PresentationTab[] };
}

const define = (
  name: CollectionName,
  label: string,
  singularLabel: string,
  schema: z.ZodType,
  options: Omit<CollectionDefinition, "name" | "label" | "singularLabel" | "folder" | "schema">,
): CollectionDefinition => ({
  name,
  label,
  singularLabel,
  folder: `src/content/${name}`,
  schema,
  ...options,
  relationships: [
    ...options.relationships,
    ...(name === "contributors" || name === "newsItems"
      ? []
      : [
          { path: "history.*.imageIds.*", collection: "images" as const, multiple: true },
          { path: "history.*.sources.*.imageId", collection: "images" as const },
          {
            path: "history.*.dateCandidates.*.sources.*.imageId",
            collection: "images" as const,
          },
        ]),
  ],
});

export const newsSubjects = [
  ["attractions", "attractionId"],
  ["parks", "parkId"],
  ["parkRegions", "parkRegionId"],
  ["destinations", "destinationId"],
  ["organizations", "organizationId"],
  ["rideModels", "rideModelId"],
  ["shows", "showId"],
  ["events", "eventId"],
] as const satisfies readonly [CollectionName, keyof NewsItem["subject"]][];

export const collections: Record<CollectionName, CollectionDefinition> = {
  contributors: define("contributors", "Contributors", "Contributor", contributorsSchema, {
    filenameField: "id",
    titleFields: ["name", "id"],
    searchFields: ["name", "url", "id"],
    relationships: [],
  }),
  licenses: define("licenses", "Licenses", "License", licensesSchema, {
    // License version is optional; unversioned licenses use their canonical URL.
    filenameField: "slug",
    titleFields: ["name", "shortName", "spdxId", "id"],
    searchFields: ["name", "shortName", "spdxId", "slug", "id", "canonicalUrl"],
    relationships: [{ path: "sources.*.imageId", collection: "images" }],
    presentation: { sections: ["Identity", "Terms", "Sources", "History"] },
  }),
  images: define("images", "Images", "Image", imagesSchema, {
    filenameField: "id",
    titleFields: ["description", "attribution", "path", "id"],
    searchFields: ["id", "path", "contributorId", "attribution", "description"],
    relationships: [
      { path: "contributorId", collection: "contributors" },
      { path: "licenseId", collection: "licenses" },
      { path: "sources.*.imageId", collection: "images" },
    ],
    presentation: {
      sections: ["Image", "Rights", "Sources"],
      tabs: [
        { name: "Image", fields: ["id", "draft", "path", "description", "suitableHeroImage"] },
        { name: "Rights", fields: ["contributorId", "attribution", "attributionUrl", "licenseId"] },
        { name: "Sources", fields: ["sources", "history"] },
      ],
    },
  }),
  organizations: define("organizations", "Organizations", "Organization", organizationsSchema, {
    filenameField: "slug",
    titleFields: ["name", "id"],
    searchFields: ["name", "slug", "id", "abbreviation", "website", "wikipedia"],
    relationships: [
      { path: "parentOrganizationId", collection: "organizations" },
      ...ownershipRelationships(),
      ...imageRelationships(),
    ],
    presentation: { sections: ["Identity", "Organization", "Links", "Images", "History"] },
  }),
  destinations: define("destinations", "Destinations", "Destination", destinationsSchema, {
    filenameField: "slug",
    titleFields: ["name", "id"],
    searchFields: ["name", "slug", "id"],
    relationships: [
      ...commonPlaceRelationships(),
      ...waterparkRelationships(),
      { path: "accommodations.*.imageIds.*", collection: "images", multiple: true },
      { path: "accommodations.*.primaryImageId", collection: "images" },
    ],
    presentation: {
      sections: ["Identity", "Location", "Relationships", "Content"],
      modalArrays: ["accommodations", "waterparks"],
    },
  }),
  districts: define("districts", "Districts", "District", districtsSchema, {
    filenameField: "slug",
    titleFields: ["name", "id"],
    searchFields: ["name", "slug", "id"],
    relationships: [{ path: "destinationId", collection: "destinations" }, ...imageRelationships()],
    presentation: { sections: ["Identity", "Destination", "Images"] },
  }),
  restaurants: define("restaurants", "Restaurants", "Restaurant", restaurantsSchema, {
    filenameField: "slug",
    titleFields: ["name", "id"],
    searchFields: ["name", "slug", "id"],
    relationships: [
      { path: "parkId", collection: "parks" },
      { path: "enclosingParkRegionId", collection: "parkRegions" },
      { path: "districtId", collection: "districts" },
      { path: "destinationId", collection: "destinations" },
      ...imageRelationships(),
    ],
    presentation: { sections: ["Identity", "Location", "Images"] },
  }),
  shops: define("shops", "Shops", "Shop", shopsSchema, {
    filenameField: "slug",
    titleFields: ["name", "id"],
    searchFields: ["name", "slug", "id"],
    relationships: [
      { path: "parkId", collection: "parks" },
      { path: "enclosingParkRegionId", collection: "parkRegions" },
      { path: "districtId", collection: "districts" },
      { path: "destinationId", collection: "destinations" },
      ...imageRelationships(),
    ],
    presentation: { sections: ["Identity", "Location", "Images"] },
  }),
  parks: define("parks", "Parks", "Park", parksSchema, {
    filenameField: "slug",
    titleFields: ["name", "id"],
    searchFields: ["name", "localName", "slug", "id", "status", "countryCode", "website", "wikipedia"],
    relationships: [
      { path: "destinationId", collection: "destinations" },
      { path: "featuredAttractionIds.*", collection: "attractions", multiple: true },
      ...commonPlaceRelationships(),
      ...waterparkRelationships(),
    ],
    presentation: {
      sections: ["Identity", "Location and accuracy", "Links", "Organizations", "Images", "History"],
      modalArrays: ["waterparks"],
      tabs: [
        { name: "Main details" },
        { name: "Water parks", fields: ["waterparks"] },
        { name: "Open questions", fields: ["openQuestions"] },
        { name: "History", fields: ["history"] },
        { name: "Images", fields: ["__newImages", "imageIds", "primaryImageId"] },
      ],
    },
  }),
  parkRegions: define("parkRegions", "Park regions", "Park region", parkRegionsSchema, {
    filenameField: "slug",
    titleFields: ["name", "id"],
    searchFields: [
      "name",
      "aliases",
      "slug",
      "id",
      "wikidataId",
      "parkId",
      "status",
      "description",
    ],
    relationships: [
      { path: "parkId", collection: "parks" },
      { path: "enclosingParkRegionId", collection: "parkRegions" },
      { path: "eventIds.*", collection: "events", multiple: true },
      { path: "eventAppearances.*.eventId", collection: "events" },
      { path: "eventAppearances.*.sources.*.imageId", collection: "images" },
      ...commonPlaceRelationships(),
    ],
    presentation: { sections: ["Identity", "Location", "Content", "Images", "History"] },
  }),
  rideModels: define("rideModels", "Ride models", "Ride model", rideModelsSchema, {
    filenameField: "slug",
    titleFields: ["name", "id"],
    searchFields: ["name", "modelCode", "slug", "id"],
    relationships: [
      { path: "manufacturerId", collection: "organizations" },
      { path: "parentRideModelId", collection: "rideModels" },
    ],
    presentation: { sections: ["Identity", "Manufacturer", "Materials", "Hierarchy", "Sources", "History"] },
  }),
  attractions: define("attractions", "Attractions", "Attraction", attractionsSchema, {
    filenameField: "slug",
    titleFields: ["name", "id"],
    searchFields: ["name", "slug", "id", "wikipedia", "overlays", "travelling", "standaloneAddress"],
    relationships: [
      { path: "parkId", collection: "parks" },
      { path: "convertedFromAttractionId", collection: "attractions" },
      { path: "enclosingParkRegionId", collection: "parkRegions" },
      { path: "eventIds.*", collection: "events", multiple: true },
      { path: "travelling.sources.*.imageId", collection: "images" },
      { path: "operation.*.sources.*.imageId", collection: "images" },
      { path: "eventAppearances.*.parkId", collection: "parks" },
      { path: "eventAppearances.*.eventId", collection: "events" },
      { path: "eventAppearances.*.sources.*.imageId", collection: "images" },
      { path: "overlays.*.imageIds.*", collection: "images", multiple: true },
      { path: "overlays.*.sources.*.imageId", collection: "images" },
      { path: "overlays.*.runs.*.eventId", collection: "events" },
      { path: "overlays.*.runs.*.imageIds.*", collection: "images", multiple: true },
      { path: "overlays.*.runs.*.sources.*.imageId", collection: "images" },
      { path: "manufacturerIds.*", collection: "organizations", multiple: true },
      { path: "companiesInvolved.*.orgId", collection: "organizations", multiple: true },
      { path: "vehicles.manufacturerIds.*", collection: "organizations", multiple: true },
      { path: "rideModel.rideModelId", collection: "rideModels" },
      { path: "stations.*.imageIds.*", collection: "images", multiple: true },
      { path: "stations.*.primaryImageId", collection: "images" },
      { path: "stations.*.sources.*.imageId", collection: "images" },
      { path: "stations.*.history.*.dateCandidates.*.sources.*.imageId", collection: "images" },
      { path: "stations.*.history.*.imageIds.*", collection: "images", multiple: true },
      { path: "stations.*.history.*.sources.*.imageId", collection: "images" },
      ...trajectoryMetricKeys.map((key) => ({
        path: `trajectory.metricCandidates.${key}.*.sources.*.imageId`,
        collection: "images" as const,
      })),
      {
        path: "trajectory.elements.*.elementId",
        collection: "taxonomy",
        taxonomyKind: "trajectoryElement",
      },
      ...commonPlaceRelationships(),
    ],
    presentation: {
      sections: [
        "Identity",
        "Park",
        "Ride model",
        "Courses",
        "Stations",
        "Environment",
        "Links",
        "Vehicles",
        "Trajectory",
        "Organizations",
        "Images",
        "History",
      ],
      tabs: [
        { name: "Main details" },
        { name: "Access & capacity", fields: ["heightRestrictionCm", "capacity", "vehicles"] },
        { name: "Travelling & ownership", fields: ["travelling", "ownership", "operation"] },
        { name: "Events", fields: ["overlays", "eventIds", "eventAppearances"] },
        {
          name: "Locations",
          fields: ["__locationsMap", "standaloneAddress", "location", "entranceLocation", "exitLocation"],
        },
        { name: "Stations", fields: ["stations"] },
        { name: "Open questions", fields: ["openQuestions"] },
        { name: "History", fields: ["plannedClosureDate", "history"] },
        { name: "Images", fields: ["__newImages", "imageIds", "primaryImageId"] },
      ],
    },
  }),
  shows: define("shows", "Shows", "Show", showsSchema, {
    filenameField: "slug",
    titleFields: ["name", "id"],
    searchFields: ["name", "slug", "id", "parkId", "showFormat", "presentationMode", "description"],
    relationships: [
      { path: "parkId", collection: "parks" },
      { path: "venueId", collection: "attractions" },
      { path: "enclosingParkRegionId", collection: "parkRegions" },
      { path: "runs.*.eventId", collection: "events" },
      { path: "runs.*.venueId", collection: "attractions" },
      { path: "runs.*.enclosingParkRegionId", collection: "parkRegions" },
      { path: "runs.*.sources.*.imageId", collection: "images" },
      ...commonPlaceRelationships(),
    ],
    presentation: {
      sections: ["Identity", "Park", "Venue", "Runs", "Images", "History"],
      tabs: [
        { name: "Main details" },
        { name: "Runs", fields: ["runs"] },
        { name: "History", fields: ["history"] },
        { name: "Images", fields: ["__newImages", "imageIds", "primaryImageId"] },
      ],
    },
  }),
  events: define("events", "Events", "Event", eventsSchema, {
    filenameField: "slug",
    titleFields: ["name", "id"],
    searchFields: ["name", "slug", "id", "parkIds", "themes", "recurrence", "description"],
    relationships: [
      { path: "parkIds.*", collection: "parks", multiple: true },
      { path: "runs.*.sources.*.imageId", collection: "images" },
      ...commonPlaceRelationships(),
    ],
    presentation: {
      sections: ["Identity", "Parks", "Programme", "Runs", "Images", "History"],
      tabs: [
        { name: "Main details" },
        { name: "Runs", fields: ["recurrence", "finalEditionYear", "runs"] },
        { name: "History", fields: ["history"] },
        { name: "Images", fields: ["__newImages", "imageIds", "primaryImageId"] },
      ],
    },
  }),
  newsItems: define("newsItems", "News items", "News item", newsItemsSchema, {
    filenameField: "id",
    titleFields: ["title", "description", "id"],
    searchFields: ["title", "description", "date", "id"],
    relationships: [
      ...newsSubjects.map(([collection, key]) => ({ path: `subject.${key}`, collection })),
      { path: "imageId", collection: "images" },
      { path: "sources.*.imageId", collection: "images" },
    ],
  }),
  taxonomy: define("taxonomy", "Taxonomy", "Taxonomy entry", taxonomySchema, {
    filenameField: "slug",
    titleFields: ["name", "kind", "id"],
    searchFields: ["name", "slug", "id", "kind"],
    relationships: [],
    presentation: { sections: ["Taxonomy"] },
  }),
};

function imageRelationships(): RelationshipDefinition[] {
  return [
    { path: "imageIds.*", collection: "images", multiple: true },
    { path: "primaryImageId", collection: "images" },
    { path: "sources.*.imageId", collection: "images" },
  ];
}

function ownershipRelationships(): RelationshipDefinition[] {
  return [
    { path: "ownership.*.organizationId", collection: "organizations", multiple: true },
    { path: "ownership.*.sources.*.imageId", collection: "images" },
  ];
}

function commonPlaceRelationships(): RelationshipDefinition[] {
  return [
    ...imageRelationships(),
    ...ownershipRelationships(),
    { path: "operation.*.organizationId", collection: "organizations", multiple: true },
  ];
}

function waterparkRelationships(): RelationshipDefinition[] {
  return [
    ...imageRelationships(),
    { path: "history.*.imageIds.*", collection: "images" as const, multiple: true },
    { path: "history.*.dateCandidates.*.sources.*.imageId", collection: "images" as const },
    { path: "history.*.sources.*.imageId", collection: "images" as const },
  ].map((relation) => ({ ...relation, path: `waterparks.*.${relation.path}` }));
}

export function entryTitle(definition: CollectionDefinition, value: Record<string, unknown>) {
  const { name, modelCode } = value;
  if (definition.name === "rideModels" && typeof name === "string" && name && typeof modelCode === "string") {
    return rideModelLabel({ name, modelCode });
  }
  return (
    (definition.titleFields
      .map((field) => value[field])
      .find((part) => typeof part === "string" && part) as string | undefined) ?? "Untitled"
  );
}
