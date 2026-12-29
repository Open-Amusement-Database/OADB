import { getCountryName } from "./countries";

import type { HistoryEvent } from "../content/schemas";

export function getParkDisplayName(park: { name: string; localName?: string }): string {
  return park.localName && park.localName !== park.name ? `${park.name} (${park.localName})` : park.name;
}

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
  AD: 7,
  AF: 4,
  AM: 4,
  AO: 4,
  AR: 4,
  AT: 4,
  AU: 4,
  AZ: 6,
  BA: 4,
  BD: 4,
  BE: 4,
  BG: 4,
  BH: 4,
  BO: 4,
  BR: 4,
  BY: 4,
  CA: 4,
  CD: 4,
  CH: 4,
  CL: 4,
  CN: 4,
  CO: 4,
  CR: 4,
  CU: 4,
  CV: 6,
  CY: 5,
  CZ: 4,
  DE: 4,
  DK: 4,
  DZ: 4,
  EC: 4,
  EG: 4,
  ET: 4,
  EE: 6,
  ES: 4,
  FI: 4,
  FR: 4,
  GB: 4,
  GE: 4,
  GM: 4,
  GQ: 4,
  GT: 4,
  GR: 5,
  HR: 4,
  HU: 6,
  ID: 4,
  IE: 6,
  IL: 4,
  IM: 6,
  IN: 4,
  IQ: 4,
  IR: 4,
  IS: 5,
  IT: 4,
  JE: 8,
  JM: 6,
  JO: 4,
  JP: 4,
  KE: 4,
  KG: 4,
  KH: 4,
  KP: 4,
  KR: 4,
  KW: 4,
  KZ: 4,
  LA: 4,
  LB: 4,
  LK: 4,
  LT: 4,
  LU: 6,
  LV: 5,
  MA: 4,
  MD: 4,
  MK: 7,
  ML: 4,
  MM: 4,
  MN: 4,
  MU: 4,
  MW: 3,
  MX: 4,
  MY: 4,
  MZ: 4,
  NG: 4,
  NI: 4,
  NL: 4,
  NO: 4,
  NP: 4,
  NZ: 4,
  OM: 4,
  PA: 4,
  PG: 4,
  PH: 3,
  PK: 4,
  PL: 4,
  PS: 5,
  PT: 6,
  QA: 4,
  RS: 4,
  RU: 4,
  SC: 6,
  SD: 4,
  SE: 4,
  SG: 5,
  SK: 4,
  SN: 4,
  SV: 4,
  SY: 4,
  TD: 4,
  TG: 4,
  TH: 4,
  TJ: 4,
  TM: 4,
  TN: 4,
  TR: 4,
  TW: 4,
  TZ: 4,
  UG: 4,
  UY: 4,
  UZ: 4,
  ZA: 4,
  ZM: 4,
  UA: 4,
  US: 4,
  VN: 4,
};

export const statusLabels: Record<string, string> = {
  operating: "Operating",
  closed: "Closed",
  defunct: "Defunct",
  removed: "Removed",
  sbno: "Standing but not operating",
  planned: "Planned",
  cancelled: "Cancelled",
  underConstruction: "Under construction",
};

function yearOf(date?: string) {
  return date?.slice(0, 4);
}

export function getOperationYears(history: HistoryEvent[]) {
  const transitions = history.flatMap((event) =>
    (event.changes ?? [])
      .filter((change) => change.path === "status")
      .map((change) => ({ event, status: change.newValue })),
  );
  const openings = transitions.filter(({ status }) => status === "operating");
  const closures = transitions.filter(({ status }) => status === "defunct" || status === "closed");
  const openingYear = openings.some(({ event }) => event.dateCandidates)
    ? undefined
    : openings
        .map(({ event }) => yearOf(event.date))
        .filter((year): year is string => Boolean(year))
        .sort()[0];
  const closureYear = closures.some(({ event }) => event.dateCandidates)
    ? undefined
    : closures
        .map(({ event }) => yearOf(event.date))
        .filter((year): year is string => Boolean(year))
        .sort()
        .at(-1);
  return { openingYear, closureYear };
}

export function getOperationLabel(
  history: HistoryEvent[],
  status: string,
  seasonal = false,
): string {
  const { openingYear, closureYear } = getOperationYears(history);
  if (status === "operating")
    return openingYear
      ? `${seasonal ? "Seasonal operation" : "Operating"} since ${openingYear}`
      : seasonal
        ? "Seasonal operation"
        : statusLabels[status];
  if (status === "planned" || status === "cancelled" || status === "underConstruction")
    return statusLabels[status];
  if (openingYear && closureYear) return `Operated ${openingYear}–${closureYear}`;
  if (openingYear) return `Opened ${openingYear} · ${statusLabels[status] ?? status}`;
  if (closureYear) return `Closed ${closureYear}`;
  return statusLabels[status] ?? status;
}

/** Omit a bare status when the badge already supplies it. */
export function getOperationDetail({ history = [], status, seasonal }: {
  history?: HistoryEvent[];
  status?: string;
  seasonal?: boolean;
}) {
  if (!status) return;
  const label = getOperationLabel(history, status, seasonal);
  return label === statusLabels[status] ? undefined : label;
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
  const subdivision =
    (firstLevel === undefined
      ? undefined
      : park.administrativeHierarchy
          ?.find(
            (area) =>
              area.adminLevel === firstLevel || (countryCode === "PT" && area.adminLevel === 4),
          )
          ?.name.trim()) ||
    park.administrativeRegionLevel1?.name.trim() ||
    park.address.region?.trim() ||
    park.administrativeHierarchy?.[0]?.name.trim() ||
    undefined;
  return countryCode === "MW" ? subdivision?.replace(/, Malawi$/, "") : subdivision;
}
