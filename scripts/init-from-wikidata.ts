import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

type NamedEntity = {
  id: string;
  slug: string;
  fallbackName: string;
  searchTerm: string;
};

type WikidataSearchResult = {
  id?: string;
  label?: string;
  description?: string;
};

type ResolvedEntity = NamedEntity & {
  name: string;
  wikidataId?: string;
  description?: string;
};

const CONTENT_ROOT = path.join(process.cwd(), "src/content");

const organizations: Array<NamedEntity & { orgType: string; countryCode: string }> = [
  {
    id: "the-walt-disney-company",
    slug: "the-walt-disney-company",
    fallbackName: "The Walt Disney Company",
    searchTerm: "The Walt Disney Company",
    orgType: "holdingCompany",
    countryCode: "US",
  },
  {
    id: "merlin-entertainments",
    slug: "merlin-entertainments",
    fallbackName: "Merlin Entertainments",
    searchTerm: "Merlin Entertainments",
    orgType: "operator",
    countryCode: "GB",
  },
  {
    id: "wikimedia-foundation",
    slug: "wikimedia-foundation",
    fallbackName: "Wikimedia Foundation",
    searchTerm: "Wikimedia Foundation",
    orgType: "foundation",
    countryCode: "US",
  },
];

const resorts: Array<NamedEntity & { countryCode: string }> = [
  {
    id: "disneyland-paris-resort",
    slug: "disneyland-paris-resort",
    fallbackName: "Disneyland Paris",
    searchTerm: "Disneyland Paris",
    countryCode: "FR",
  },
];

const parks: Array<
  NamedEntity & {
    countryCode: string;
    status: "operating" | "seasonal" | "closed" | "defunct" | "planned";
    locality: string;
    resortId?: string;
    ownerOrgIds: string[];
    operatorOrgIds: string[];
  }
> = [
  {
    id: "disneyland-park-paris",
    slug: "disneyland-park-paris",
    fallbackName: "Disneyland Park",
    searchTerm: "Disneyland Park (Paris)",
    countryCode: "FR",
    status: "operating",
    locality: "Marne-la-Vallee",
    resortId: "disneyland-paris-resort",
    ownerOrgIds: ["the-walt-disney-company"],
    operatorOrgIds: ["the-walt-disney-company"],
  },
  {
    id: "efteling",
    slug: "efteling",
    fallbackName: "Efteling",
    searchTerm: "Efteling",
    countryCode: "NL",
    status: "operating",
    locality: "Kaatsheuvel",
    ownerOrgIds: ["merlin-entertainments"],
    operatorOrgIds: ["merlin-entertainments"],
  },
];

const attractions: Array<
  NamedEntity & {
    parkId: string;
    type:
      | "rollerCoaster"
      | "darkRide"
      | "flatRide"
      | "waterRide"
      | "show"
      | "walkthrough"
      | "transport"
      | "observation"
      | "other";
    status:
      | "operating"
      | "seasonal"
      | "sbno"
      | "removed"
      | "defunct"
      | "planned"
      | "underConstruction";
    coaster?: Record<string, never>;
  }
> = [
  {
    id: "big-thunder-mountain-railroad",
    slug: "big-thunder-mountain-railroad",
    fallbackName: "Big Thunder Mountain Railroad",
    searchTerm: "Big Thunder Mountain Railroad",
    parkId: "disneyland-park-paris",
    type: "rollerCoaster",
    status: "operating",
    coaster: {},
  },
  {
    id: "indiana-jones-and-the-temple-of-peril",
    slug: "indiana-jones-and-the-temple-of-peril",
    fallbackName: "Indiana Jones and the Temple of Peril",
    searchTerm: "Indiana Jones and the Temple of Peril",
    parkId: "disneyland-park-paris",
    type: "rollerCoaster",
    status: "operating",
    coaster: {},
  },
  {
    id: "pirates-of-the-caribbean",
    slug: "pirates-of-the-caribbean",
    fallbackName: "Pirates of the Caribbean",
    searchTerm: "Pirates of the Caribbean attraction",
    parkId: "disneyland-park-paris",
    type: "waterRide",
    status: "operating",
  },
  {
    id: "phantom-manor",
    slug: "phantom-manor",
    fallbackName: "Phantom Manor",
    searchTerm: "Phantom Manor",
    parkId: "disneyland-park-paris",
    type: "darkRide",
    status: "operating",
  },
  {
    id: "baron-1898",
    slug: "baron-1898",
    fallbackName: "Baron 1898",
    searchTerm: "Baron 1898",
    parkId: "efteling",
    type: "rollerCoaster",
    status: "operating",
    coaster: {},
  },
  {
    id: "symbolica",
    slug: "symbolica",
    fallbackName: "Symbolica",
    searchTerm: "Symbolica",
    parkId: "efteling",
    type: "darkRide",
    status: "operating",
  },
];

const relationshipRecords = [
  {
    id: "wdc-owns-disneyland-park-paris",
    slug: "wdc-owns-disneyland-park-paris",
    relationType: "owns",
    fromOrgId: "the-walt-disney-company",
    toParkId: "disneyland-park-paris",
    stakePercent: 100,
    effectiveFrom: "2002-03-15",
  },
  {
    id: "wdc-operates-disneyland-park-paris",
    slug: "wdc-operates-disneyland-park-paris",
    relationType: "operates",
    fromOrgId: "the-walt-disney-company",
    toParkId: "disneyland-park-paris",
    effectiveFrom: "2002-03-15",
  },
  {
    id: "merlin-owns-efteling",
    slug: "merlin-owns-efteling",
    relationType: "owns",
    fromOrgId: "merlin-entertainments",
    toParkId: "efteling",
    stakePercent: 100,
    effectiveFrom: "2020-01-01",
  },
  {
    id: "merlin-operates-efteling",
    slug: "merlin-operates-efteling",
    relationType: "operates",
    fromOrgId: "merlin-entertainments",
    toParkId: "efteling",
    effectiveFrom: "2020-01-01",
  },
  {
    id: "wdc-parent-of-merlin",
    slug: "wdc-parent-of-merlin",
    relationType: "parentCompanyOf",
    fromOrgId: "the-walt-disney-company",
    toOrgId: "merlin-entertainments",
    effectiveFrom: "2010-01-01",
  },
  {
    id: "wikimedia-sponsors-disneyland-park-paris",
    slug: "wikimedia-sponsors-disneyland-park-paris",
    relationType: "sponsors",
    fromOrgId: "wikimedia-foundation",
    toParkId: "disneyland-park-paris",
    effectiveFrom: "2024-01-01",
  },
];

const taxonomyRecords = [
  { id: "roller-coaster", slug: "roller-coaster", kind: "attractionType", name: { en: "Roller Coaster" } },
  { id: "dark-ride", slug: "dark-ride", kind: "attractionType", name: { en: "Dark Ride" } },
  { id: "water-ride", slug: "water-ride", kind: "attractionType", name: { en: "Water Ride" } },
  { id: "chain-lift", slug: "chain-lift", kind: "liftMechanism", name: { en: "Chain Lift" } },
  { id: "friction-wheel-launch", slug: "friction-wheel-launch", kind: "launchType", name: { en: "Friction Wheel Launch" } },
  { id: "camelback-hill", slug: "camelback-hill", kind: "coasterElement", name: { en: "Camelback Hill" } },
  { id: "operating", slug: "operating", kind: "parkStatus", name: { en: "Operating" } },
  { id: "attraction-operating", slug: "attraction-operating", kind: "attractionStatus", name: { en: "Operating" } },
  { id: "estimated", slug: "estimated", kind: "throughputMethod", name: { en: "Estimated" } },
] as const;

async function searchWikidata(searchTerm: string): Promise<WikidataSearchResult | undefined> {
  const url = new URL("https://www.wikidata.org/w/api.php");
  url.searchParams.set("action", "wbsearchentities");
  url.searchParams.set("search", searchTerm);
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "1");
  url.searchParams.set("origin", "*");

  const response = await fetch(url.toString(), {
    headers: {
      "user-agent": "oadb-init-script/0.1",
    },
  });

  if (!response.ok) {
    return undefined;
  }
  const payload = (await response.json()) as { search?: WikidataSearchResult[] };
  return payload.search?.[0];
}

async function resolveEntity(entity: NamedEntity): Promise<ResolvedEntity> {
  const match = await searchWikidata(entity.searchTerm);
  return {
    ...entity,
    name: match?.label ?? entity.fallbackName,
    wikidataId: match?.id,
    description: match?.description,
  };
}

async function ensureDir(collection: string) {
  await mkdir(path.join(CONTENT_ROOT, collection), { recursive: true });
}

async function writeCollectionRecord(collection: string, filename: string, data: unknown) {
  await ensureDir(collection);
  const filePath = path.join(CONTENT_ROOT, collection, `${filename}.json`);
  await writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

async function run() {
  const resolvedOrganizations = await Promise.all(organizations.map(resolveEntity));
  const resolvedResorts = await Promise.all(resorts.map(resolveEntity));
  const resolvedParks = await Promise.all(parks.map(resolveEntity));
  const resolvedAttractions = await Promise.all(attractions.map(resolveEntity));

  for (const record of resolvedOrganizations) {
    await writeCollectionRecord("organizations", record.slug, {
      id: record.id,
      slug: record.slug,
      wikidataId: record.wikidataId,
      name: record.name,
      orgType: organizations.find((item) => item.id === record.id)?.orgType,
      countryCode: organizations.find((item) => item.id === record.id)?.countryCode,
      notes: record.description,
    });
  }

  for (const record of resolvedResorts) {
    const source = resorts.find((item) => item.id === record.id);
    await writeCollectionRecord("resorts", record.slug, {
      id: record.id,
      slug: record.slug,
      wikidataId: record.wikidataId,
      name: record.name,
      openedDate: "1992-04-12",
      address: {
        locality: "Chessy",
        countryCode: source?.countryCode ?? "FR",
      },
      parkIds: ["disneyland-park-paris"],
      ownerOrgIds: ["the-walt-disney-company"],
      operatorOrgIds: ["the-walt-disney-company"],
      notes: record.description,
    });
  }

  for (const record of resolvedParks) {
    const source = parks.find((item) => item.id === record.id);
    await writeCollectionRecord("parks", record.slug, {
      id: record.id,
      slug: record.slug,
      wikidataId: record.wikidataId,
      name: record.name,
      status: source?.status ?? "operating",
      resortId: source?.resortId,
      address: {
        locality: source?.locality ?? "Unknown",
        countryCode: source?.countryCode ?? "US",
      },
      ownerOrgIds: source?.ownerOrgIds ?? [],
      operatorOrgIds: source?.operatorOrgIds ?? [],
      notes: record.description,
    });
  }

  for (const record of resolvedAttractions) {
    const source = attractions.find((item) => item.id === record.id);
    await writeCollectionRecord("attractions", record.slug, {
      id: record.id,
      slug: record.slug,
      wikidataId: record.wikidataId,
      parkId: source?.parkId,
      name: record.name,
      type: source?.type,
      status: source?.status,
      coaster: source?.coaster,
      description: record.description,
      capacity: {
        ridersPerHour: source?.type === "rollerCoaster" ? 900 : 1200,
        ridersPerHourMethod: "estimated",
      },
    });
  }

  for (const rel of relationshipRecords) {
    await writeCollectionRecord("relationships", rel.slug, rel);
  }

  for (const tax of taxonomyRecords) {
    await writeCollectionRecord("taxonomy", tax.slug, tax);
  }

  console.log("Initialized collections from Wikidata lookups.");
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
