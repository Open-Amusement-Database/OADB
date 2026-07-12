import { defineCollection, z } from "astro:content";

const zHistoricalDate = z
  .string()
  .regex(
    /^\d{4}(?:-(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01]))?)?$/,
    "Expected YYYY, YYYY-MM, or YYYY-MM-DD",
  );

const getDateRange = (date: string) => {
  const [year, month, day] = date.split("-");

  return {
    start: `${year}-${month ?? "01"}-${day ?? "01"}`,
    end: `${year}-${month ?? "12"}-${day ?? "31"}`,
  };
};

const isPossibleDateOrder = (from?: string, to?: string) =>
  !from || !to || getDateRange(from).start <= getDateRange(to).end;

const zUrl = z.string().url();
const zLatitude = z.number().min(-90).max(90);
const zLongitude = z.number().min(-180).max(180);

const zSlugLike = z
  .string()
  .min(1)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Expected kebab-case");

const zEntityId = zSlugLike;
const zEntitySlug = zSlugLike;
const zWikidataId = z.string().regex(/^Q\d+$/, "Expected Wikidata QID (Q123)");
const zDraftFlag = z.boolean().default(false);

const zOptionalNonEmpty = <T extends z.ZodTypeAny>(schema: T) => schema.optional();

const zSocialAccounts = z
  .object({
    instagram: zOptionalNonEmpty(z.string()),
    tiktok: zOptionalNonEmpty(z.string()),
    x: zOptionalNonEmpty(z.string()),
    facebook: zOptionalNonEmpty(z.string()),
    youtube: zOptionalNonEmpty(z.string()),
    threads: zOptionalNonEmpty(z.string()),
    linkedin: zOptionalNonEmpty(z.string()),
    mastodon: zOptionalNonEmpty(z.string()),
    bluesky: zOptionalNonEmpty(z.string()),
    github: zOptionalNonEmpty(z.string()),
    other: zOptionalNonEmpty(
      z.array(
        z.object({
          label: z.string().min(1),
          value: z.string().min(1),
        }),
      ),
    ),
  })
  .strict();

const zSourceRef = z
  .object({
    name: z.string().min(1).max(240),
    url: zUrl.optional(),
    description: z.string().max(1000).optional(),
    imageId: zEntityId.optional(),
  })
  .strict();

const zSources = z.array(zSourceRef).max(80).default([]);

const zHistoryEventBase = {
  date: zHistoricalDate,
  description: z.string().max(2000).optional(),
};

const zAnnouncedHistoryEvent = z
  .object({
    ...zHistoryEventBase,
    kind: z.literal("announced"),
    plannedPublicOpeningDate: zHistoricalDate.optional(),
  })
  .strict();

const zConstructionHistoryEvent = (kind: "constructionStarted" | "constructionFinished") =>
  z
    .object({
      ...zHistoryEventBase,
      kind: z.literal(kind),
      contractorOrganizationIds: z.array(zEntityId).max(20).optional(),
    })
    .strict();

const zPressOpeningHistoryEvent = z
  .object({
    ...zHistoryEventBase,
    kind: z.literal("pressOpening"),
  })
  .strict();

const zLimitedPreviewsHistoryEvent = z
  .object({
    ...zHistoryEventBase,
    kind: z.literal("limitedPreviews"),
    endDate: zHistoricalDate.optional(),
  })
  .strict();

const zPublicOpeningHistoryEvent = z
  .object({
    ...zHistoryEventBase,
    kind: z.literal("publicOpening"),
  })
  .strict();

const zClosureHistoryEvent = z
  .object({
    ...zHistoryEventBase,
    kind: z.literal("closure"),
    temporary: z.boolean().optional(),
    expectedReopeningDate: zHistoricalDate.optional(),
  })
  .strict();

const zOwnershipChangeHistoryEvent = z
  .object({
    ...zHistoryEventBase,
    kind: z.literal("ownershipChange"),
    previousOwnerOrganizationIds: z.array(zEntityId).max(20).optional(),
    newOwnerOrganizationIds: z.array(zEntityId).min(1).max(20),
  })
  .strict();

const zRenameOrRebrandHistoryEvent = z
  .object({
    ...zHistoryEventBase,
    kind: z.literal("renameOrRebrand"),
    previousName: z.string().min(1).max(240),
    newName: z.string().min(1).max(240),
  })
  .strict();

const zHistoryEvent = z.discriminatedUnion("kind", [
  zAnnouncedHistoryEvent,
  zConstructionHistoryEvent("constructionStarted"),
  zConstructionHistoryEvent("constructionFinished"),
  zPressOpeningHistoryEvent,
  zLimitedPreviewsHistoryEvent,
  zPublicOpeningHistoryEvent,
  zClosureHistoryEvent,
  zOwnershipChangeHistoryEvent,
  zRenameOrRebrandHistoryEvent,
]);

const zRetrackHistoryEvent = z
  .object({
    ...zHistoryEventBase,
    kind: z.literal("retrack"),
    contractorOrganizationIds: z.array(zEntityId).max(20).optional(),
    retrackedLengthM: z.number().positive().optional(),
  })
  .strict();

const zTrainChangeHistoryEvent = z
  .object({
    ...zHistoryEventBase,
    kind: z.literal("trainChange"),
    manufacturerOrganizationId: zEntityId.optional(),
    previousTrainDescription: z.string().max(1000).optional(),
    newTrainDescription: z.string().max(1000).optional(),
  })
  .strict();

const zHistory = z.array(zHistoryEvent).max(200).default([]);
const zRollerCoasterHistory = z
  .array(z.union([zHistoryEvent, zRetrackHistoryEvent, zTrainChangeHistoryEvent]))
  .max(200)
  .default([]);

const zLocalizedString = z
  .record(
    z.string().regex(/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/, "Expected locale-like key"),
    z.string().min(1),
  )
  .refine((obj) => Object.keys(obj).length > 0, "Must have at least one locale");

const zAddress = z
  .object({
    streetAddress: z.string().min(1).optional(),
    postalCode: z.string().min(1).optional(),
    locality: z.string().min(1).optional(),
    region: z.string().min(1).optional(),
    countryCode: z.string().regex(/^[A-Z]{2}$/, "Expected ISO 3166-1 alpha-2 country code"),
    full: z.string().min(1).optional(),
  })
  .strict()
  .refine(
    (a) => !!a.full || !!a.locality || !!a.streetAddress,
    "Address should have at least full, locality, or streetAddress",
  );

const zGeo = z
  .object({
    lat: zLatitude,
    lng: zLongitude,
  })
  .strict();

const zTagList = z.array(z.string().min(1)).max(50).optional();
const zAdministrativeHierarchy = z
  .array(
    z
      .object({
        adminLevel: z.number().int().min(2).max(12),
        name: z.string().min(1).max(200),
      })
      .strict(),
  )
  .max(20)
  .refine(
    (areas) =>
      areas.every((area, index) => index === 0 || area.adminLevel > areas[index - 1]!.adminLevel),
    "Administrative areas must be ordered by increasing, unique OSM admin_level",
  );
// Kept temporarily so existing imported records remain readable until OSM enrichment replaces it.
const zAdministrativeRegionLevel1 = z
  .object({
    name: z.string().min(1).max(200),
    wikidataId: zWikidataId.optional(),
  })
  .strict();
const zImage = z
  .object({
    id: zEntityId,
    draft: zDraftFlag,
    path: z
      .string()
      .min(1)
      .regex(/^(?:public\/|\/)uploads\/.+$/, "Expected an uploaded image path")
      .refine((value) => !value.split("/").includes(".."), "Path cannot contain '..' segments"),
    attribution: z.string().min(1).max(240),
    attributionUrl: zUrl.optional(),
    licenseName: z.string().min(1).max(120).optional(),
    licenseUrl: zUrl.optional(),
    sources: zSources,
    history: zHistory,
  })
  .strict();

const zImageReferences = {
  imageIds: z.array(zEntityId).max(50).optional(),
  primaryImageId: zEntityId.optional(),
};

const zTaxonomyKind = z.enum([
  "attractionType",
  "coasterElement",
  "liftMechanism",
  "launchType",
  "trackMaterial",
  "supportMaterial",
  "coasterType",
  "orgType",
  "parkStatus",
  "attractionStatus",
  "throughputMethod",
]);

const zTaxonomyEntry = z
  .object({
    id: zEntityId,
    slug: zEntitySlug,
    draft: zDraftFlag,
    kind: zTaxonomyKind,
    name: zLocalizedString,
    description: z.string().max(1000).optional(),
    aliases: z.array(z.string().min(1)).max(20).optional(),
    tags: zTagList,
    sources: zSources,
    history: zHistory,
  })
  .strict();

const zOrgType = z.enum([
  "company",
  "foundation",
  "government",
  "nonprofit",
  "jointVenture",
  "brand",
  "operator",
  "holdingCompany",
  "other",
]);

const zOperation = z
  .object({
    organizationId: zEntityId,
    effectiveFrom: zHistoricalDate.optional(),
    effectiveTo: zHistoricalDate.optional(),
    notes: z.string().max(1000).optional(),
    sources: z.array(zSourceRef).max(20).optional(),
  })
  .strict()
  .refine(
    (role) => isPossibleDateOrder(role.effectiveFrom, role.effectiveTo),
    "effectiveTo must be >= effectiveFrom",
  );

const zOwnership = z
  .object({
    organizationId: zEntityId,
    stakePercent: z.number().min(0).max(100).optional(),
    effectiveFrom: zHistoricalDate.optional(),
    effectiveTo: zHistoricalDate.optional(),
    notes: z.string().max(1000).optional(),
    sources: z.array(zSourceRef).max(20).optional(),
  })
  .strict()
  .refine(
    (role) => isPossibleDateOrder(role.effectiveFrom, role.effectiveTo),
    "effectiveTo must be >= effectiveFrom",
  );

const zAccommodation = z
  .object({
    name: z.string().min(1),
    website: zUrl,
    type: z.enum(["hotel", "holiday-village", "campsite"]),
    ...zImageReferences,
  })
  .strict();

const zWaterpark = z
  .object({
    name: z.string().min(1),
    website: zUrl,
    ...zImageReferences,
  })
  .strict();

const zOrganization = z
  .object({
    id: zEntityId,
    slug: zEntitySlug,
    draft: zDraftFlag,
    wikidataId: zWikidataId.optional(),
    name: z.string().min(1),
    parentOrganizationId: zEntityId.optional(),
    legalName: z.string().min(1).optional(),
    orgType: zOrgType,
    countryCode: z.string().regex(/^[A-Z]{2}$/),
    hqAddress: zAddress.optional(),
    website: zUrl.optional(),
    socials: zSocialAccounts.optional(),
    foundedDate: zHistoricalDate.optional(),
    dissolvedDate: zHistoricalDate.optional(),
    identifiers: z
      .object({
        wikidataQid: zWikidataId.optional(),
        openCorporates: zUrl.optional(),
        lei: z
          .string()
          .regex(/^[A-Z0-9]{20}$/, "Expected 20-char LEI")
          .optional(),
        vatId: z.string().min(4).optional(),
        other: z
          .array(
            z.object({
              scheme: z.string().min(1),
              value: z.string().min(1),
              url: zUrl.optional(),
            }),
          )
          .max(20)
          .optional(),
      })
      .strict()
      .optional(),
    notes: z.string().max(4000).optional(),
    sources: zSources,
    history: zHistory,
  })
  .strict()
  .refine(
    (o) => isPossibleDateOrder(o.foundedDate, o.dissolvedDate),
    "dissolvedDate must be >= foundedDate",
  );

const zDestination = z
  .object({
    id: zEntityId,
    slug: zEntitySlug,
    draft: zDraftFlag,
    wikidataId: zWikidataId.optional(),
    name: z.string().min(1),
    kind: z.enum(["shared-site", "resort"]),
    address: zAddress.optional(),
    geo: zGeo.optional(),
    administrativeHierarchy: zAdministrativeHierarchy.optional(),
    timezone: z.string().min(1).optional(),
    website: zUrl.optional(),
    socials: zSocialAccounts.optional(),
    accommodations: z.array(zAccommodation).max(100).optional(),
    waterparks: z.array(zWaterpark).max(100).optional(),
    ownership: z.array(zOwnership).max(20).optional(),
    operation: z.array(zOperation).max(20).optional(),
    notes: z.string().max(4000).optional(),
    sources: zSources,
    history: zHistory,
    ...zImageReferences,
  })
  .strict();

const zDistrict = z
  .object({
    id: zEntityId,
    slug: zEntitySlug,
    draft: zDraftFlag,
    name: z.string().min(1),
    website: zUrl,
    type: z.literal("entertainment-district"),
    destinationId: zEntityId,
    sources: zSources,
    history: zHistory,
    ...zImageReferences,
  })
  .strict();

const zRestaurantOrShopParent = {
  parkId: zEntityId.optional(),
  districtId: zEntityId.optional(),
};

const hasExactlyOneParent = (entity: { parkId?: string; districtId?: string }) =>
  Number(Boolean(entity.parkId)) + Number(Boolean(entity.districtId)) === 1;

const zRestaurant = z
  .object({
    id: zEntityId,
    slug: zEntitySlug,
    draft: zDraftFlag,
    name: z.string().min(1),
    website: zUrl.optional(),
    sources: zSources,
    history: zHistory,
    ...zRestaurantOrShopParent,
    ...zImageReferences,
  })
  .strict()
  .refine(hasExactlyOneParent, "Exactly one of parkId or districtId is required");

const zShop = z
  .object({
    id: zEntityId,
    slug: zEntitySlug,
    draft: zDraftFlag,
    name: z.string().min(1),
    website: zUrl.optional(),
    sources: zSources,
    history: zHistory,
    ...zRestaurantOrShopParent,
    ...zImageReferences,
  })
  .strict()
  .refine(hasExactlyOneParent, "Exactly one of parkId or districtId is required");

const zParkStatus = z.enum(["operating", "seasonal", "closed", "defunct", "planned"]);

const zPark = z
  .object({
    id: zEntityId,
    slug: zEntitySlug,
    draft: zDraftFlag,
    wikidataId: zWikidataId.optional(),
    name: z.string().min(1),
    destinationId: zEntityId.optional(),
    status: zParkStatus,
    address: zAddress,
    geo: zGeo.optional(),
    timezone: z.string().min(1).optional(),
    website: zUrl.optional(),
    socials: zSocialAccounts.optional(),
    ownership: z.array(zOwnership).max(20).optional(),
    operation: z.array(zOperation).max(20).optional(),
    parkType: z
      .enum(["amusementPark", "themePark", "waterPark", "zooPark", "mixed", "other"])
      .optional(),
    areaHectares: z.number().positive().optional(),
    annualAttendance: z
      .array(
        z.object({
          year: z.number().int().min(1800).max(2500),
          visitors: z.number().int().nonnegative(),
          method: z.enum(["reported", "estimated"]).optional(),
          sources: z.array(zSourceRef).max(10).optional(),
        }),
      )
      .max(100)
      .optional(),
    administrativeHierarchy: zAdministrativeHierarchy.optional(),
    administrativeRegionLevel1: zAdministrativeRegionLevel1.optional(),
    ...zImageReferences,
    notes: z.string().max(6000).optional(),
    tags: zTagList,
    sources: zSources,
    history: zHistory,
  })
  .strict();

const zAttractionStatus = z.enum([
  "operating",
  "seasonal",
  "sbno",
  "removed",
  "defunct",
  "planned",
  "underConstruction",
]);

const zThroughputMethod = z.enum(["estimated", "measured", "claimed", "unknown"]);

const zCapacity = z
  .object({
    simultaneousRiders: z.number().int().positive().optional(),
    trainsOrVehicles: z.number().int().positive().optional(),
    seatsPerVehicle: z.number().int().positive().optional(),
    ridersPerCycle: z.number().int().positive().optional(),
    cycleTimeSeconds: z.number().int().positive().optional(),
    ridersPerHour: z.number().int().positive().optional(),
    ridersPerHourMethod: zThroughputMethod.optional(),
    notes: z.string().max(400).optional(),
  })
  .strict();

const zCompanyRole = z
  .object({
    orgId: zEntityId,
    role: z.enum([
      "manufacturer",
      "designer",
      "builder",
      "supplier",
      "ipOwner",
      "licensee",
      "sponsor",
      "operator",
      "other",
    ]),
    notes: z.string().max(500).optional(),
  })
  .strict();

const zBaseAttraction = z
  .object({
    id: zEntityId,
    slug: zEntitySlug,
    draft: zDraftFlag,
    wikidataId: zWikidataId.optional(),
    parkId: zEntityId,
    name: z.string().min(1),
    type: z.enum([
      "rollerCoaster",
      "darkRide",
      "flatRide",
      "waterRide",
      "show",
      "walkthrough",
      "transport",
      "observation",
      "other",
    ]),
    status: zAttractionStatus,
    description: z.string().max(5000).optional(),
    manufacturerIds: z.array(zEntityId).max(10).optional(),
    companiesInvolved: z.array(zCompanyRole).max(30).optional(),
    manufacturerModel: z.string().max(200).optional(),
    heightRestrictionCm: z
      .object({
        min: z.number().int().positive().optional(),
        max: z.number().int().positive().optional(),
      })
      .strict()
      .optional(),
    capacity: zCapacity.optional(),
    ...zImageReferences,
    tags: zTagList,
    sources: zSources,
    history: zHistory,
  })
  .strict();

const zMaterial = z.enum(["steel", "wood", "mixed", "unknown"]);
const zCoasterType = z.enum([
  "steel",
  "wood",
  "hybrid",
  "powered",
  "bobsled",
  "alpine",
  "mineTrain",
  "spinning",
  "inverted",
  "wing",
  "floorless",
  "standUp",
  "flying",
  "pipeline",
  "singleRail",
  "other",
]);

const zCoasterElementRef = z
  .object({
    elementId: zEntityId,
    count: z.number().int().positive().optional(),
    notes: z.string().max(200).optional(),
  })
  .strict();

const zLaunch = z
  .object({
    launchTypeId: zEntityId,
    count: z.number().int().positive().optional(),
    maxAccelMps2: z.number().positive().optional(),
    notes: z.string().max(300).optional(),
  })
  .strict();

const zTrainConfig = z
  .object({
    trains: z.number().int().positive().optional(),
    carsPerTrain: z.number().int().positive().optional(),
    rowsPerCar: z.number().int().positive().optional(),
    seatsPerRow: z.number().int().positive().optional(),
    notes: z.string().max(400).optional(),
  })
  .strict();

const zCoasterMetrics = z
  .object({
    trackLengthM: z.number().positive().optional(),
    heightM: z.number().positive().optional(),
    dropM: z.number().positive().optional(),
    maxSpeedKmh: z.number().positive().optional(),
    steepestDropDeg: z.number().positive().max(180).optional(),
    inversionsCount: z.number().int().nonnegative().optional(),
  })
  .strict();

const zCoasterDetails = z
  .object({
    coasterType: zCoasterType.optional(),
    trackMaterial: zMaterial.optional(),
    supportMaterial: zMaterial.optional(),
    metrics: zCoasterMetrics.optional(),
    liftMechanismId: zEntityId.optional(),
    launch: zLaunch.optional(),
    elements: z.array(zCoasterElementRef).max(200).optional(),
    trackGaugeMm: z.number().positive().optional(),
    manufacturerSerialOrProject: z.string().max(120).optional(),
    trainConfig: zTrainConfig.optional(),
    minHeightToRideCm: z.number().int().positive().optional(),
    maxGForce: z.number().positive().optional(),
  })
  .strict();

const zAttraction = z
  .discriminatedUnion("type", [
    zBaseAttraction.extend({
      type: z.literal("rollerCoaster"),
      coaster: zCoasterDetails,
      history: zRollerCoasterHistory,
    }),
    zBaseAttraction.extend({ type: z.literal("darkRide") }),
    zBaseAttraction.extend({ type: z.literal("flatRide") }),
    zBaseAttraction.extend({ type: z.literal("waterRide") }),
    zBaseAttraction.extend({ type: z.literal("show") }),
    zBaseAttraction.extend({ type: z.literal("walkthrough") }),
    zBaseAttraction.extend({ type: z.literal("transport") }),
    zBaseAttraction.extend({ type: z.literal("observation") }),
    zBaseAttraction.extend({ type: z.literal("other") }),
  ]);

export const organizationsSchema = zOrganization;
export const imagesSchema = zImage;
export const destinationsSchema = zDestination;
export const districtsSchema = zDistrict;
export const restaurantsSchema = zRestaurant;
export const shopsSchema = zShop;
export const parksSchema = zPark;
export const attractionsSchema = zAttraction;
export const taxonomySchema = zTaxonomyEntry;

const organizations = defineCollection({
  type: "data",
  schema: organizationsSchema,
});

const images = defineCollection({
  type: "data",
  schema: imagesSchema,
});

const destinations = defineCollection({
  type: "data",
  schema: destinationsSchema,
});

const districts = defineCollection({
  type: "data",
  schema: districtsSchema,
});

const restaurants = defineCollection({
  type: "data",
  schema: restaurantsSchema,
});

const shops = defineCollection({
  type: "data",
  schema: shopsSchema,
});

const parks = defineCollection({
  type: "data",
  schema: parksSchema,
});

const attractions = defineCollection({
  type: "data",
  schema: attractionsSchema,
});

const taxonomy = defineCollection({
  type: "data",
  schema: taxonomySchema,
});

export const collections = {
  organizations,
  images,
  destinations,
  districts,
  restaurants,
  shops,
  parks,
  attractions,
  taxonomy,
};

export type Source = z.infer<typeof zSourceRef>;
export type HistoryEvent =
  | z.infer<typeof zHistoryEvent>
  | z.infer<typeof zRetrackHistoryEvent>
  | z.infer<typeof zTrainChangeHistoryEvent>;
export type Organization = z.infer<typeof organizationsSchema>;
export type Image = z.infer<typeof imagesSchema>;
export type Accommodation = z.infer<typeof zAccommodation>;
export type Waterpark = z.infer<typeof zWaterpark>;
export type Destination = z.infer<typeof destinationsSchema>;
export type District = z.infer<typeof districtsSchema>;
export type Restaurant = z.infer<typeof restaurantsSchema>;
export type Shop = z.infer<typeof shopsSchema>;
export type Park = z.infer<typeof parksSchema>;
export type Attraction = z.infer<typeof attractionsSchema>;
export type TaxonomyEntry = z.infer<typeof taxonomySchema>;
