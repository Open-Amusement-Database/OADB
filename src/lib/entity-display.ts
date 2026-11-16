import { getCountryName } from "./countries";

type HistoryEvent = {
  date?: string;
  dateCandidates?: { date: string }[];
  kind: string;
  temporary?: boolean;
  plannedPublicOpeningDate?: string;
};

type ParkLocation = {
  name?: string;
  address: {
    locality?: string;
    region?: string;
    countryCode: string;
  };
  administrativeRegionLevel1?: {
    name: string;
  };
  administrativeHierarchy?: Array<{
    adminLevel: number;
    name: string;
  }>;
};

const firstLevelAdminLevelByCountry: Record<string, number> = {
  BE: 4,
  CN: 4,
  DK: 4,
  FR: 4,
  GE: 4,
  NL: 4,
};

const statusLabels: Record<string, string> = {
  operating: "Operating",
  seasonal: "Seasonal operation",
  closed: "Closed",
  defunct: "Defunct",
  removed: "Removed",
  sbno: "Standing but not operating",
  planned: "Planned",
  underConstruction: "Under construction",
};

function yearOf(date?: string) {
  return date?.slice(0, 4);
}

export function getOperationLabel(history: HistoryEvent[], status: string): string {
  const openingDisputed = history.some(
    (event) => event.kind === "publicOpening" && event.dateCandidates,
  );
  const closureDisputed = history.some(
    (event) => event.kind === "closure" && !event.temporary && event.dateCandidates,
  );
  const openingYear = openingDisputed
    ? undefined
    : history
        .filter((event) => event.kind === "publicOpening")
        .map((event) => yearOf(event.date))
        .filter((year): year is string => Boolean(year))
        .sort()[0];

  if (status === "operating" || status === "seasonal") {
    if (openingYear) {
      return `${status === "seasonal" ? "Seasonal operation" : "Operating"} since ${openingYear}`;
    }
    return statusLabels[status];
  }

  if (status === "planned" || status === "underConstruction") {
    const plannedYear = history
      .map((event) => yearOf(event.plannedPublicOpeningDate))
      .find((year): year is string => Boolean(year));
    if (plannedYear) {
      return `Planned opening ${plannedYear}`;
    }
    return statusLabels[status];
  }

  const closureYear = closureDisputed
    ? undefined
    : history
        .filter((event) => event.kind === "closure" && !event.temporary)
        .map((event) => yearOf(event.date))
        .filter((year): year is string => Boolean(year))
        .sort()
        .at(-1);

  if (openingYear && closureYear) {
    return `Operated ${openingYear}–${closureYear}`;
  }
  if (openingYear) {
    return `Opened ${openingYear} · ${statusLabels[status] ?? status}`;
  }
  if (closureYear) {
    return `Closed ${closureYear}`;
  }
  return statusLabels[status] ?? status;
}

export function getParkLocationLabel(park: ParkLocation): string {
  const parts = [
    park.address.locality,
    getParkSubdivision(park),
    getCountryName(park.address.countryCode),
  ];

  return parts
    .filter((part): part is string => Boolean(part))
    .filter(
      (part, index, allParts) =>
        allParts.findIndex(
          (candidate) => candidate.toLocaleLowerCase() === part.toLocaleLowerCase(),
        ) === index,
    )
    .join(", ");
}

export function getParkSubdivision(park: ParkLocation): string | undefined {
  const countryCode = park.address.countryCode.toUpperCase();
  const firstLevel = firstLevelAdminLevelByCountry[countryCode];
  return (
    (firstLevel === undefined
      ? undefined
      : park.administrativeHierarchy
          ?.find((area) => area.adminLevel === firstLevel)
          ?.name.trim()) ||
    park.administrativeRegionLevel1?.name.trim() ||
    park.address.region?.trim() ||
    park.administrativeHierarchy?.[0]?.name.trim() ||
    undefined
  );
}
