import { endsOutsideParks } from "../lib/attraction-installations";
import { z } from "astro/zod";
import { historyValueSchema, withHistoryValidation } from "./history";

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

const zUrl = z.url();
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

const zOptionalNonEmpty = <T extends z.ZodType>(schema: T) => schema.optional();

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

const zQuestionLead = z.strictObject({
  name: z.string().trim().min(1).max(160),
  url: z.url({ protocol: /^https?$/ }),
});

const zOpenQuestions = z
  .array(
    z.strictObject({
      question: z.string().trim().min(1).max(200),
      description: z.string().trim().min(1).max(600),
      leads: z.array(zQuestionLead).min(1).max(3).optional(),
    }),
  )
  .min(1)
  .max(3)
  .refine(
    (items) => new Set(items.map((item) => item.question)).size === items.length,
    "Open questions must be distinct",
  )
  .optional();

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

const zParticipation = zProgrammeRun.extend({
  eventId: zEntityId.optional(),
  eventRunId: zEntityId.optional(),
});

const zEventAppearance = zParticipation
  .extend({ eventId: zEntityId })
  .refine((run) => isPossibleDateOrder(run.startDate, run.endDate), {
    message: "Appearance endDate must be on or after startDate",
    path: ["endDate"],
  });

const zAttractionStatus = z.enum([
  "operating",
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

const zHistoryChange = z
  .object({
    path: z
      .string()
      .min(1)
      .max(300)
      .regex(
        /^[A-Za-z][A-Za-z0-9_-]*(?:\.(?:[A-Za-z][A-Za-z0-9_-]*|\d+))*$/,
        "Expected a dot-separated field path",
      )
      .refine(
        (path) =>
          !path
            .split(".")
            .some((part) =>
              ["id", "history", "constructor", "prototype", "__proto__"].includes(part),
            ),
        "History cannot change immutable IDs or history itself",
      ),
    oldValue: historyValueSchema.optional(),
    newValue: historyValueSchema.optional(),
  })
  .strict()
  .superRefine((change, context) => {
    if (change.oldValue === undefined && change.newValue === undefined)
      context.addIssue({
        code: "custom",
        message: "Provide at least one known value",
      });
    if (
      change.oldValue !== undefined &&
      change.newValue !== undefined &&
      JSON.stringify(change.oldValue) === JSON.stringify(change.newValue)
    )
      context.addIssue({
        code: "custom",
        message: "A history change must change the value",
      });
  });

const zHistoryEvent = z
  .object({
    date: zHistoricalDate.optional(),
    dateCandidates: zDateCandidates.optional(),
    imageIds: z.array(zEntityId).max(50).optional(),
    title: z.string().trim().min(1).max(240).optional(),
    description: z.string().trim().min(1).max(5000).optional(),
    sources: z.array(zSourceRef).min(1).max(20).optional(),
    changes: z.array(zHistoryChange).min(1).max(100).optional(),
  })
  .strict()
  .superRefine((event, context) => {
    if ((event.date !== undefined) === (event.dateCandidates !== undefined))
      context.addIssue({
        code: "custom",
        path: ["date"],
        message: "Provide either a date or sourced candidate dates, but not both",
      });
    if (!event.title && !event.description && !event.changes?.length)
      context.addIssue({
        code: "custom",
        message: "Describe the event or record its changes",
      });
    const paths = event.changes?.map((change) => change.path) ?? [];
    if (new Set(paths).size !== paths.length)
      context.addIssue({
        code: "custom",
        path: ["changes"],
        message: "Each field can change only once in an event",
      });
  });

const zHistory = z.array(zHistoryEvent).max(200).default([]);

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
    suitableHeroImage: z.boolean().optional(),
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

const zParkStatus = z.enum(["operating", "closed", "defunct", "planned", "cancelled"]);

const zWaterpark = z
  .object({
    id: zEntityId.optional(),
    wikidataId: zWikidataId.optional(),
    draft: z.boolean().optional(),
    name: z.string().min(1),
    status: zParkStatus.optional(),
    seasonal: z.boolean().optional(),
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
    ownership: z.array(zOwnership).max(20).optional(),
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
    eventAppearances: z.array(zEventAppearance).max(200).optional(),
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
    localName: z.string().trim().min(1).optional(),
    destinationId: zEntityId.optional(),
    featuredAttractionIds: z.array(zEntityId)
      .refine((ids) => new Set(ids).size === ids.length, "Featured attractions must be unique")
      .optional(),
    status: zParkStatus,
    seasonal: z.boolean().optional(),
    waterparks: z.array(zWaterpark).max(100).optional(),
    address: zAddress,
    geo: zGeo.extend({ approximate: z.literal(true).optional() }).optional(),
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
    openQuestions: zOpenQuestions,
    ...zImageReferences,
    tags: zTagList,
    sources: zSources,
    history: zHistory,
  })
  .strict();

const zAttractionEnvironment = z.enum(["indoor", "outdoor", "mixed"]);
const zAttractionType = z.enum(["ride", "activity", "exhibit", "theater", "movieTheater"]);

const zEventRun = zProgrammeRun
  .extend({ id: zEntityId.optional() })
  .refine((run) => isPossibleDateOrder(run.startDate, run.endDate), {
    message: "Run endDate must be on or after startDate",
    path: ["endDate"],
  });

function uniqueRunIds(runs: { id?: string }[]) {
  const ids = runs.flatMap((run) => run.id ? [run.id] : []);
  return new Set(ids).size === ids.length;
}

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
    recurrence: z.enum(["annual", "oneOff"]).optional(),
    finalEditionYear: z.number().int().min(1).max(9999)
      .describe("Year the known final edition ends; omit when no final edition is established.")
      .optional(),
    themes: z
      .array(z.enum(["winter", "christmas", "halloween", "music"]))
      .max(4)
      .refine((themes) => new Set(themes).size === themes.length, "Event themes must be unique")
      .optional(),
    website: zUrl.optional(),
    runs: z.array(zEventRun).max(200)
      .refine(uniqueRunIds, "Edition IDs must be unique within an event")
      .optional(),
    ...zImageReferences,
    sources: zSources,
    history: zHistory,
  })
  .strict();

const zOverlay = z.strictObject({
  name: z.string().trim().min(1).max(240),
  description: z.string().trim().min(1).max(5000).optional(),
  imageIds: zImageReferences.imageIds,
  sources: z.array(zSourceRef).max(20).optional(),
  runs: z.array(zParticipation.extend({
    description: z.string().trim().min(1).max(5000).optional(),
    imageIds: zImageReferences.imageIds,
  })
    .refine((run) => !run.eventRunId || run.eventId, "Choose an event for this edition")
    .refine((run) => isPossibleDateOrder(run.startDate, run.endDate), "Invalid overlay date order")
  ).max(200).optional(),
}).refine((overlay) => overlay.sources?.length || overlay.runs?.length,
  "Provide overlay sources or a sourced edition");

const zShowRun = zParticipation
  .extend({
    venueId: zEntityId.optional(),
    enclosingParkRegionId: zEntityId.optional(),
  })
  .refine((run) => !run.eventRunId || run.eventId, "Choose an event for this edition")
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

const zMaterial = z.enum(["steel", "wood", "mixed", "unknown"]);

const zRideModel = z
  .object({
    id: zEntityId,
    slug: zEntitySlug,
    draft: zDraftFlag,
    name: z.string().min(1).max(240),
    modelCode: z.string().trim().min(1).max(100).optional(),
    manufacturerId: zEntityId,
    trackMaterial: zMaterial.optional(),
    supportMaterial: zMaterial.optional(),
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

const zVehicleRestraintType = z.enum([
  "lapBar",
  "overTheShoulder",
  "vest",
  "seatbelt",
  "tBar",
  "none",
  "other",
]);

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

const zAttractionVehicles = z
  .object({
    manufacturerIds: z
      .array(zEntityId)
      .min(1)
      .max(10)
      .refine(uniqueValues, "Vehicle manufacturers must be unique")
      .optional(),
    model: z.string().trim().min(1).max(200).optional(),
    count: z.number().int().positive().optional(),
    carsPerTrain: z.number().int().positive().optional(),
    seatsPerVehicle: z.number().int().positive().optional(),
    restraintType: zVehicleRestraintType.optional(),
    notes: z.string().trim().min(1).max(500).optional(),
  })
  .strict()
  .refine(
    (vehicles) => Object.values(vehicles).some((value) => value !== undefined),
    "Vehicles must contain at least one field",
  );

const zTrajectoryElementRef = z
  .object({
    elementId: zEntityId,
    count: z.number().int().positive().optional(),
    notes: z.string().max(200).optional(),
  })
  .strict();

const zMeasurement = z.number().positive();
const zTrajectoryMetrics = z.strictObject({
  heightM: zMeasurement,
  dropM: zMeasurement,
  maxSpeedKmh: zMeasurement,
  steepestDropDeg: zMeasurement.max(180),
  inversionsCount: z.number().int().nonnegative(),
  maxGForce: zMeasurement,
});

function metricCandidates(value: z.ZodNumber) {
  return z
    .array(z.strictObject({ value, sources: z.array(zSourceRef).min(1).max(20) }))
    .min(2)
    .max(20)
    .refine(
      (entries) => new Set(entries.map((entry) => entry.value)).size === entries.length,
      "Candidate values must be distinct",
    );
}

const zMetricCandidates = z
  .strictObject({
    lengthM: metricCandidates(zMeasurement),
    trackGaugeMm: metricCandidates(zMeasurement),
    heightM: metricCandidates(zTrajectoryMetrics.shape.heightM),
    dropM: metricCandidates(zTrajectoryMetrics.shape.dropM),
    maxSpeedKmh: metricCandidates(zTrajectoryMetrics.shape.maxSpeedKmh),
    steepestDropDeg: metricCandidates(zTrajectoryMetrics.shape.steepestDropDeg),
    inversionsCount: metricCandidates(zTrajectoryMetrics.shape.inversionsCount),
    maxGForce: metricCandidates(zTrajectoryMetrics.shape.maxGForce),
  })
  .partial()
  .refine((fields) => Object.values(fields).some(Boolean), "Provide at least one disputed metric");

export const trajectoryMetricKeys = zMetricCandidates.keyof().options;
export type TrajectoryMetric = (typeof trajectoryMetricKeys)[number];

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
    lengthM: zMeasurement.optional(),
    trackMaterial: zMaterial.optional(),
    supportMaterial: zMaterial.optional(),
    metrics: zTrajectoryMetrics.partial().optional(),
    trackGaugeMm: zMeasurement.optional(),
    metricCandidates: zMetricCandidates.optional(),
    elements: z.array(zTrajectoryElementRef).max(200).optional(),
  })
  .strict()
  .refine(
    (trajectory) => Object.values(trajectory).some((value) => value !== undefined),
    "Trajectory must contain at least one field",
  )
  .superRefine((trajectory, ctx) => {
    if (!trajectory.metricCandidates) return;
    for (const key of trajectoryMetricKeys) {
      const field = key === "lengthM" || key === "trackGaugeMm"
        ? trajectory[key]
        : trajectory.metrics?.[key];
      if (field !== undefined && trajectory.metricCandidates[key])
        ctx.addIssue({
          code: "custom",
          path: ["metricCandidates", key],
          message: `Provide either ${key} or its sourced candidates, never both`,
        });
    }
  });

const zAttractionStation = z
  .object({
    name: z.string().min(1).max(240),
    status: zAttractionStatus.optional(),
    seasonal: z.boolean().optional(),
    ...zImageReferences,
    sources: zSources.optional(),
    history: zHistory.optional(),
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
    parkId: zEntityId.optional(),
    standaloneAddress: zAddress.optional(),
    travelling: z.strictObject({
      name: z.string().trim().min(1).max(240).optional(),
      description: z.string().trim().min(1).max(5000),
      sources: z.array(zSourceRef).min(1).max(20),
    }).optional(),
    ownership: z.array(zOwnership).max(20).optional(),
    operation: z.array(zOperation).max(20).optional(),
    convertedFromAttractionId: zEntityId.optional(),
    enclosingParkRegionId: zEntityId.optional(),
    location: zGeo.optional(),
    entranceLocation: zGeo.optional(),
    exitLocation: zGeo.optional(),
    eventIds: zEventIds.optional(),
    eventAppearances: z.array(zEventAppearance.safeExtend({ parkId: zEntityId.optional() })).max(200).optional(),
    name: z.string().min(1),
    status: zAttractionStatus,
    seasonal: z.boolean().optional(),
    plannedClosureDate: zHistoricalDate.optional(),
    overlays: z.array(zOverlay).max(100).optional(),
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
    vehicles: zAttractionVehicles.optional(),
    trajectory: zTrajectory.optional(),
    openQuestions: zOpenQuestions,
    ...zImageReferences,
    tags: zTagList,
    sources: zSources,
    history: z.array(zHistoryEvent.safeExtend({
      outsidePark: z.boolean().optional(),
    })).max(200).default([]),
  })
  .strict();

const zAttraction = zBaseAttraction
  .refine((ride) => ride.parkId || (ride.attractionType === "ride" && (ride.travelling || ride.standaloneAddress)), {
    path: ["parkId"], message: "A ride without a park needs a standalone address or documented touring history",
  })
  .refine((ride) => !ride.standaloneAddress || !(ride.parkId || ride.travelling), {
    path: ["standaloneAddress"], message: "Only standalone rides use their own address",
  })
  .refine((ride) => !ride.travelling || !ride.attractionType || ride.attractionType === "ride", {
    path: ["travelling"], message: "Only rides can have a travelling history",
  })
  .refine((ride) => ride.parkId || !(ride.enclosingParkRegionId || ride.eventIds?.length ||
    ride.eventAppearances?.length), {
    path: ["parkId"], message: "Park areas and events require a park installation",
  })
  .refine((ride) => ride.parkId || !ride.history.some((event) => event.changes?.some((c) => c.path === "parkId")) ||
    (ride.standaloneAddress && endsOutsideParks(ride.history)), {
    path: ["parkId"], message: "Keep the latest park unless the ride moved to a standalone address with parkId set to null in history",
  })
  .refine((ride) => !ride.history.some((event) =>
    event.outsidePark && event.changes?.some((change) => change.path === "parkId")), {
    path: ["history"], message: "A park transfer belongs to the destination installation",
  })
  .refine(
    (ride) => ride.convertedFromAttractionId !== ride.id,
    { path: ["convertedFromAttractionId"], message: "An attraction cannot be converted from itself" },
  );

export const newsItemsSchema = z.strictObject({
  id: zEntityId,
  draft: zDraftFlag,
  date: zHistoricalDate.refine((date) => date.length < 10 || z.iso.date().safeParse(date).success, "Invalid date"),
  title: z.string().trim().min(1).max(240).optional(),
  description: z.string().trim().min(1).max(5000),
  subject: z.strictObject({
    attractionId: zEntityId.optional(),
    parkId: zEntityId.optional(),
    parkRegionId: zEntityId.optional(),
    destinationId: zEntityId.optional(),
    organizationId: zEntityId.optional(),
    rideModelId: zEntityId.optional(),
    showId: zEntityId.optional(),
    eventId: zEntityId.optional(),
  }).refine((subject) => Object.values(subject).filter(Boolean).length === 1,
    "Choose exactly one related entity"),
  imageId: zEntityId.optional(),
  sources: z.array(zSourceRef.extend({ url: z.url({ protocol: /^https?$/ }) })).min(1).max(20),
});

export type NewsItem = z.infer<typeof newsItemsSchema>;

export const organizationsSchema = withHistoryValidation(zOrganization);
export const licensesSchema = withHistoryValidation(zLicense);
export const contributorsSchema = zContributor;
export const imagesSchema = withHistoryValidation(zImage);
export const destinationsSchema = withHistoryValidation(zDestination);
export const districtsSchema = withHistoryValidation(zDistrict);
export const restaurantsSchema = withHistoryValidation(zRestaurant);
export const shopsSchema = withHistoryValidation(zShop);
export const parksSchema = withHistoryValidation(zPark);
export const parkRegionsSchema = withHistoryValidation(zParkRegion);
export const rideModelsSchema = withHistoryValidation(zRideModel);
export const attractionsSchema = withHistoryValidation(zAttraction);
export const showsSchema = withHistoryValidation(zShow);
export const eventsSchema = withHistoryValidation(zEvent);
export const taxonomySchema = withHistoryValidation(zTaxonomyEntry);
export type Source = z.infer<typeof zSourceRef>;
export type HistoryChange = z.infer<typeof zHistoryChange>;
export type HistoryEvent = z.infer<typeof zHistoryEvent>;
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
export type AttractionVehicles = z.infer<typeof zAttractionVehicles>;
export type VehicleRestraintType = z.infer<typeof zVehicleRestraintType>;
export type AttractionType = z.infer<typeof zAttractionType>;
export type Show = z.infer<typeof showsSchema>;
export type ShowRun = z.infer<typeof zShowRun>;
export type ParkEvent = z.infer<typeof eventsSchema>;
export type EventAppearance = z.infer<typeof zEventAppearance>;
export type EventRun = z.infer<typeof zEventRun>;
export type TaxonomyEntry = z.infer<typeof taxonomySchema>;
