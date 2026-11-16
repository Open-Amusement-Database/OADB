import { z } from "astro/zod";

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
const zEventIds = z
  .array(zEntityId)
  .max(50)
  .refine((ids) => new Set(ids).size === ids.length, "Event references must be unique");
const zWikidataId = z.string().regex(/^Q\d+$/, "Expected Wikidata QID (Q123)");
const zDraftFlag = z.boolean().default(false);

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

const zAttractionStatus = z.enum([
  "operating",
  "seasonal",
  "sbno",
  "removed",
  "defunct",
  "planned",
  "underConstruction",
]);

const zDateCandidates = z
  .array(
    z
      .object({
        date: zHistoricalDate,
        sources: z.array(zSourceRef).min(1).max(20),
      })
      .strict(),
  )
  .min(2)
  .max(20)
  .refine(
    (candidates) =>
      new Set(candidates.map((candidate) => candidate.date)).size === candidates.length,
    "Candidate dates must be distinct",
  );

const zHistoryEventBase = {
  date: zHistoricalDate.optional(),
  dateCandidates: zDateCandidates.optional(),
  description: z.string().max(2000).optional(),
};

const validateHistoryDate = (
  event: { date?: string; dateCandidates?: z.infer<typeof zDateCandidates> },
  context: z.RefinementCtx,
) => {
  if ((event.date !== undefined) === (event.dateCandidates !== undefined))
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["date"],
      message: "Provide either a date or sourced candidate dates, but not both",
    });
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

const zRelocationHistoryEvent = z
  .object({
    ...zHistoryEventBase,
    kind: z.literal("relocation"),
    previousAddress: zAddress.optional(),
    newAddress: zAddress.optional(),
  })
  .strict();

const zHistoryEvent = z
  .discriminatedUnion("kind", [
    zAnnouncedHistoryEvent,
    zConstructionHistoryEvent("constructionStarted"),
    zConstructionHistoryEvent("constructionFinished"),
    zPressOpeningHistoryEvent,
    zLimitedPreviewsHistoryEvent,
    zPublicOpeningHistoryEvent,
    zClosureHistoryEvent,
    zOwnershipChangeHistoryEvent,
    zRenameOrRebrandHistoryEvent,
    zRelocationHistoryEvent,
  ])
  .superRefine((event, context) => {
    validateHistoryDate(event, context);
    if (event.kind === "relocation" && !event.previousAddress && !event.newAddress)
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "A relocation needs a previous or new address",
      });
  });

const zAttractionLifecycleStatusHistoryEvent = z
  .discriminatedUnion("kind", [
    z
      .object({
        ...zHistoryEventBase,
        kind: z.literal("announced"),
        plannedPublicOpeningDate: zHistoricalDate.optional(),
        statusAfter: zAttractionStatus.optional(),
      })
      .strict(),
    z
      .object({
        ...zHistoryEventBase,
        kind: z.literal("constructionStarted"),
        contractorOrganizationIds: z.array(zEntityId).max(20).optional(),
        statusAfter: zAttractionStatus.optional(),
      })
      .strict(),
    z
      .object({
        ...zHistoryEventBase,
        kind: z.literal("publicOpening"),
        statusAfter: zAttractionStatus.optional(),
      })
      .strict(),
    z
      .object({
        ...zHistoryEventBase,
        kind: z.literal("closure"),
        temporary: z.boolean().optional(),
        expectedReopeningDate: zHistoricalDate.optional(),
        statusAfter: zAttractionStatus.optional(),
      })
      .strict(),
  ])
  .superRefine(validateHistoryDate);

const zRetrackHistoryEvent = z
  .object({
    ...zHistoryEventBase,
    kind: z.literal("retrack"),
    contractorOrganizationIds: z.array(zEntityId).max(20).optional(),
    retrackedLengthM: z.number().positive().optional(),
  })
  .strict()
  .superRefine(validateHistoryDate);

const zTrainChangeHistoryEvent = z
  .object({
    ...zHistoryEventBase,
    kind: z.literal("trainChange"),
    manufacturerOrganizationId: zEntityId.optional(),
    previousTrainDescription: z.string().max(1000).optional(),
    newTrainDescription: z.string().max(1000).optional(),
  })
  .strict()
  .superRefine(validateHistoryDate);

const zAttractionStatusChangeHistoryEvent = z
  .object({
    ...zHistoryEventBase,
    kind: z.literal("statusChange"),
    previousStatus: zAttractionStatus.optional(),
    newStatus: zAttractionStatus,
  })
  .strict()
  .superRefine(validateHistoryDate)
  .refine(
    (event) => !event.previousStatus || event.previousStatus !== event.newStatus,
    "A status change must change the attraction status",
  );

const zHistory = z.array(zHistoryEvent).max(200).default([]);
const zAttractionHistory = z
  .array(
    z.union([
      zHistoryEvent,
      zAttractionLifecycleStatusHistoryEvent,
      zRetrackHistoryEvent,
      zTrainChangeHistoryEvent,
      zAttractionStatusChangeHistoryEvent,
    ]),
  )
  .max(200)
  .default([]);

const zLocalizedString = z
  .record(
    z.string().regex(/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/, "Expected locale-like key"),
    z.string().min(1),
  )
  .refine((obj) => Object.keys(obj).length > 0, "Must have at least one locale");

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
const zLicense = z
  .object({
    id: zEntityId,
    slug: zEntitySlug,
    draft: zDraftFlag,
    name: z.string().min(1).max(200),
    shortName: z.string().min(1).max(80),
    kind: z.enum(["license", "publicDomainDedication", "publicDomainMark"]),
    version: z.string().min(1).max(40).optional(),
    spdxId: z.string().min(1).max(100).optional(),
    canonicalUrl: zUrl,
    requiresAttribution: z.boolean(),
    requiresShareAlike: z.boolean(),
    sources: zSources,
    history: zHistory,
  })
  .strict();
const zContributor = z
  .object({
    id: zEntityId,
    name: z.string().trim().min(1).max(240),
    url: zUrl.refine((value) => /^https?:\/\//i.test(value), "Expected an HTTP or HTTPS URL"),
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
    description: z.string().min(1).max(500).optional(),
    contributorId: zEntityId.optional(),
    attribution: z.string().trim().min(1).max(240).optional(),
    attributionUrl: zUrl.optional(),
    licenseId: zEntityId,
    sources: zSources,
    history: zHistory,
  })
  .strict()
  .refine((image) => !!image.contributorId || !!image.attribution, {
    message: "Choose a contributor or provide attribution text",
    path: ["attribution"],
  });

const zImageReferences = {
  imageIds: z.array(zEntityId).max(50).optional(),
  primaryImageId: zEntityId.optional(),
};

const zTaxonomyKind = z.enum([
  "trajectoryElement",
  "trackMaterial",
  "supportMaterial",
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

const zParkStatus = z.enum(["operating", "seasonal", "closed", "defunct", "planned"]);

const zWaterpark = z
  .object({
    id: zEntityId.optional(),
    wikidataId: zWikidataId.optional(),
    draft: z.boolean().optional(),
    name: z.string().min(1),
    status: zParkStatus.optional(),
    description: z.string().max(5000).optional(),
    website: zUrl.optional(),
    sources: zSources.optional(),
    history: zHistory.optional(),
    ...zImageReferences,
  })
  .strict()
  .refine(
    (waterpark) =>
      !waterpark.primaryImageId || waterpark.imageIds?.includes(waterpark.primaryImageId),
    { message: "Primary image must also be present in imageIds", path: ["primaryImageId"] },
  );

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
    wikipedia: zUrl.optional(),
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
    sources: zSources,
    history: zHistory,
    ...zImageReferences,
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

const zParkRegion = z
  .object({
    id: zEntityId,
    slug: zEntitySlug,
    draft: zDraftFlag,
    wikidataId: zWikidataId.optional(),
    name: z.string().min(1),
    parkId: zEntityId,
    status: z.enum(["current", "former"]).optional(),
    aliases: z.array(z.string().min(1).max(240)).max(30).optional(),
    seasonal: z.boolean().optional(),
    eventIds: zEventIds.optional(),
    enclosingParkRegionId: zEntityId.optional(),
    description: z.string().max(5000).optional(),
    website: zUrl.optional(),
    sources: zSources,
    history: zHistory,
    ...zImageReferences,
  })
  .strict()
  .refine((region) => region.enclosingParkRegionId !== region.id, {
    message: "A park region cannot enclose itself",
    path: ["enclosingParkRegionId"],
  });

const zRestaurantOrShopParent = {
  parkId: zEntityId.optional(),
  districtId: zEntityId.optional(),
  destinationId: zEntityId.optional(),
  enclosingParkRegionId: zEntityId.optional(),
};

const hasExactlyOneParent = (entity: {
  parkId?: string;
  districtId?: string;
  destinationId?: string;
}) => [entity.parkId, entity.districtId, entity.destinationId].filter(Boolean).length === 1;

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
  .refine(hasExactlyOneParent, "Exactly one of parkId, districtId or destinationId is required");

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
  .refine(hasExactlyOneParent, "Exactly one of parkId, districtId or destinationId is required");

const zPark = z
  .object({
    id: zEntityId,
    slug: zEntitySlug,
    draft: zDraftFlag,
    wikidataId: zWikidataId.optional(),
    name: z.string().min(1),
    destinationId: zEntityId.optional(),
    status: zParkStatus,
    waterparks: z.array(zWaterpark).max(100).optional(),
    address: zAddress,
    geo: zGeo.optional(),
    timezone: z.string().min(1).optional(),
    website: zUrl.optional(),
    wikipedia: zUrl.optional(),
    socials: zSocialAccounts.optional(),
    ownership: z.array(zOwnership).max(20).optional(),
    operation: z.array(zOperation).max(20).optional(),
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
    tags: zTagList,
    sources: zSources,
    history: zHistory,
  })
  .strict();

const zAttractionEnvironment = z.enum(["indoor", "outdoor", "mixed"]);
const zAttractionType = z.enum(["ride", "activity", "exhibit", "theater", "movieTheater"]);

const zProgrammeRun = z
  .object({
    label: z.string().min(1).max(240),
    startDate: zHistoricalDate.optional(),
    endDate: zHistoricalDate.optional(),
    status: z.enum(["announced", "confirmed"]),
    scheduleNote: z.string().max(2000).optional(),
    scheduleUrl: zUrl.optional(),
    sources: z.array(zSourceRef).min(1).max(20),
  })
  .strict();

const zEventRun = zProgrammeRun.refine((run) => isPossibleDateOrder(run.startDate, run.endDate), {
  message: "Run endDate must be on or after startDate",
  path: ["endDate"],
});

const zEvent = z
  .object({
    id: zEntityId,
    slug: zEntitySlug,
    draft: zDraftFlag,
    wikidataId: zWikidataId.optional(),
    name: z.string().min(1),
    parkIds: z
      .array(zEntityId)
      .min(1)
      .max(50)
      .refine((ids) => new Set(ids).size === ids.length, "Participating parks must be unique"),
    description: z.string().max(5000).optional(),
    themes: z
      .array(z.enum(["winter", "christmas", "halloween", "music"]))
      .max(4)
      .refine((themes) => new Set(themes).size === themes.length, "Event themes must be unique")
      .optional(),
    website: zUrl.optional(),
    runs: z.array(zEventRun).max(200).optional(),
    ...zImageReferences,
    sources: zSources,
    history: zHistory,
  })
  .strict();

const zShowRun = zProgrammeRun
  .extend({
    eventId: zEntityId.optional(),
    venueId: zEntityId.optional(),
    enclosingParkRegionId: zEntityId.optional(),
  })
  .refine((run) => !run.venueId || !run.enclosingParkRegionId, {
    message: "Choose a venue or an area for this run",
    path: ["enclosingParkRegionId"],
  })
  .refine((run) => isPossibleDateOrder(run.startDate, run.endDate), {
    message: "Run endDate must be on or after startDate",
    path: ["endDate"],
  });

const zShow = z
  .object({
    id: zEntityId,
    slug: zEntitySlug,
    draft: zDraftFlag,
    wikidataId: zWikidataId.optional(),
    parkId: zEntityId,
    venueId: zEntityId.optional(),
    enclosingParkRegionId: zEntityId.optional(),
    name: z.string().min(1),
    description: z.string().max(5000).optional(),
    showFormat: z.enum(["live", "automated", "film"]).optional(),
    presentationMode: z.enum(["fixed", "roaming", "parade"]).optional(),
    status: z.enum(["planned", "active", "retired"]).optional(),
    seasonal: z.boolean().optional(),
    runs: z.array(zShowRun).max(200).optional(),
    ...zImageReferences,
    sources: zSources,
    history: zHistory,
  })
  .strict()
  .refine((show) => !show.venueId || !show.enclosingParkRegionId, {
    message: "Choose a venue or an area; a venue supplies its own enclosing area",
    path: ["enclosingParkRegionId"],
  });

const zAttractionCourse = z
  .object({
    name: z.string().min(1).max(240),
    sources: z.array(zSourceRef).max(10).optional(),
  })
  .strict();

const zAttractionCourses = z
  .array(zAttractionCourse)
  .min(2)
  .max(10)
  .refine(
    (courses) =>
      new Set(courses.map((course) => course.name.trim().toLocaleLowerCase())).size ===
      courses.length,
    "Course names must be unique",
  );

const zRideModel = z
  .object({
    id: zEntityId,
    slug: zEntitySlug,
    draft: zDraftFlag,
    name: z.string().min(1).max(240),
    manufacturerId: zEntityId,
    parentRideModelId: zEntityId.optional(),
    description: z.string().max(5000).optional(),
    sources: zSources,
    history: zHistory,
  })
  .strict()
  .refine(
    (rideModel) => rideModel.parentRideModelId !== rideModel.id,
    "A ride model cannot be its own parent",
  );

const zAttractionRideModel = z.union([
  z.literal("unknown"),
  z.literal("notApplicable"),
  z
    .object({
      // A family reference is valid when its exact variant is not established.
      rideModelId: zEntityId,
      customConfiguration: z.literal(true).optional(),
    })
    .strict(),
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
      "theming",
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

const zMaterial = z.enum(["steel", "wood", "mixed", "unknown"]);

const zTrajectoryGuidance = z.enum(["track", "trough", "cable", "programmed"]);

const zTrajectoryPropulsion = z.enum([
  "gravity",
  "onboardMotor",
  "onboardEngine",
  "humanPowered",
  "animalPowered",
  "chainLift",
  "cableLift",
  "lsmLift",
  "limLift",
  "frictionWheelDrive",
  "conveyor",
  "cableTow",
  "waterCurrent",
  "lsmLaunch",
  "limLaunch",
  "frictionWheelLaunch",
  "hydraulicLaunch",
  "pneumaticLaunch",
  "flywheelLaunch",
  "weightDropLaunch",
]);

const uniqueValues = (values: readonly unknown[]) => new Set(values).size === values.length;

const zTrajectoryElementRef = z
  .object({
    elementId: zEntityId,
    count: z.number().int().positive().optional(),
    notes: z.string().max(200).optional(),
  })
  .strict();

const zTrajectoryMetrics = z
  .object({
    heightM: z.number().positive().optional(),
    dropM: z.number().positive().optional(),
    maxSpeedKmh: z.number().positive().optional(),
    steepestDropDeg: z.number().positive().max(180).optional(),
    inversionsCount: z.number().int().nonnegative().optional(),
    maxGForce: z.number().positive().optional(),
  })
  .strict();

const zTrajectory = z
  .object({
    guidance: z
      .array(zTrajectoryGuidance)
      .min(1)
      .max(10)
      .refine(uniqueValues, "Trajectory guidance values must be unique")
      .optional(),
    propulsion: z
      .array(zTrajectoryPropulsion)
      .min(1)
      .max(20)
      .refine(uniqueValues, "Trajectory propulsion values must be unique")
      .optional(),
    lengthM: z.number().positive().optional(),
    trackMaterial: zMaterial.optional(),
    supportMaterial: zMaterial.optional(),
    metrics: zTrajectoryMetrics.optional(),
    trackGaugeMm: z.number().positive().optional(),
    elements: z.array(zTrajectoryElementRef).max(200).optional(),
  })
  .strict()
  .refine(
    (trajectory) => Object.values(trajectory).some((value) => value !== undefined),
    "Trajectory must contain at least one field",
  );

const zAttractionStation = z
  .object({
    name: z.string().min(1).max(240),
    status: zAttractionStatus.optional(),
    ...zImageReferences,
    sources: zSources.optional(),
    history: z
      .array(
        z.union([
          zHistoryEvent,
          zAttractionLifecycleStatusHistoryEvent,
          zAttractionStatusChangeHistoryEvent,
        ]),
      )
      .max(200)
      .optional(),
  })
  .strict()
  .refine(
    (station) => !station.primaryImageId || station.imageIds?.includes(station.primaryImageId),
    { message: "Primary image must also be present in imageIds", path: ["primaryImageId"] },
  );

const zBaseAttraction = z
  .object({
    id: zEntityId,
    slug: zEntitySlug,
    draft: zDraftFlag,
    wikidataId: zWikidataId.optional(),
    parkId: zEntityId,
    enclosingParkRegionId: zEntityId.optional(),
    location: zGeo.optional(),
    entranceLocation: zGeo.optional(),
    exitLocation: zGeo.optional(),
    eventIds: zEventIds.optional(),
    name: z.string().min(1),
    status: zAttractionStatus,
    attractionType: zAttractionType.optional(),
    environment: zAttractionEnvironment.optional(),
    description: z.string().max(5000).optional(),
    wikipedia: zUrl.optional(),
    courses: zAttractionCourses.optional(),
    stations: z.array(zAttractionStation).max(100).optional(),
    manufacturerIds: z.array(zEntityId).max(10).optional(),
    companiesInvolved: z.array(zCompanyRole).max(30).optional(),
    rideModel: zAttractionRideModel.optional(),
    heightRestrictionCm: z
      .object({
        min: z.number().int().positive().optional(),
        minUnaccompanied: z.number().int().positive().optional(),
        max: z.number().int().positive().optional(),
      })
      .strict()
      .optional(),
    capacity: zCapacity.optional(),
    trajectory: zTrajectory.optional(),
    ...zImageReferences,
    tags: zTagList,
    sources: zSources,
    history: zAttractionHistory,
  })
  .strict();

const zAttraction = zBaseAttraction;

export const organizationsSchema = zOrganization;
export const licensesSchema = zLicense;
export const contributorsSchema = zContributor;
export const imagesSchema = zImage;
export const destinationsSchema = zDestination;
export const districtsSchema = zDistrict;
export const restaurantsSchema = zRestaurant;
export const shopsSchema = zShop;
export const parksSchema = zPark;
export const parkRegionsSchema = zParkRegion;
export const rideModelsSchema = zRideModel;
export const attractionsSchema = zAttraction;
export const showsSchema = zShow;
export const eventsSchema = zEvent;
export const taxonomySchema = zTaxonomyEntry;
export type Source = z.infer<typeof zSourceRef>;
export type HistoryEvent =
  | z.infer<typeof zHistoryEvent>
  | z.infer<typeof zAttractionLifecycleStatusHistoryEvent>
  | z.infer<typeof zRetrackHistoryEvent>
  | z.infer<typeof zTrainChangeHistoryEvent>
  | z.infer<typeof zAttractionStatusChangeHistoryEvent>;
export type Organization = z.infer<typeof organizationsSchema>;
export type License = z.infer<typeof licensesSchema>;
export type Contributor = z.infer<typeof contributorsSchema>;
export type Image = z.infer<typeof imagesSchema>;
export type Accommodation = z.infer<typeof zAccommodation>;
export type Waterpark = z.infer<typeof zWaterpark>;
export type Destination = z.infer<typeof destinationsSchema>;
export type District = z.infer<typeof districtsSchema>;
export type Restaurant = z.infer<typeof restaurantsSchema>;
export type Shop = z.infer<typeof shopsSchema>;
export type Park = z.infer<typeof parksSchema>;
export type ParkRegion = z.infer<typeof parkRegionsSchema>;
export type RideModel = z.infer<typeof rideModelsSchema>;
export type Attraction = z.infer<typeof attractionsSchema>;
export type AttractionType = z.infer<typeof zAttractionType>;
export type Show = z.infer<typeof showsSchema>;
export type ShowRun = z.infer<typeof zShowRun>;
export type ParkEvent = z.infer<typeof eventsSchema>;
export type EventRun = z.infer<typeof zEventRun>;
export type TaxonomyEntry = z.infer<typeof taxonomySchema>;
