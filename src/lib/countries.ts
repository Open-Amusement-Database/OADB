import countries from "world-countries";

export type ContinentName =
  | "Africa"
  | "Antarctica"
  | "Asia"
  | "Europe"
  | "North America"
  | "Oceania"
  | "South America"
  | "Unknown";

type CountryRecord = {
  cca2: string;
  name?: {
    common?: string;
  };
  region?: string;
  subregion?: string;
};

const continentOrder: ContinentName[] = [
  "Africa",
  "Antarctica",
  "Asia",
  "Europe",
  "North America",
  "Oceania",
  "South America",
  "Unknown",
];

const continentLabels: Record<ContinentName, string> = {
  Africa: "Africa",
  Antarctica: "Antarctica",
  Asia: "Asia",
  Europe: "Europe",
  "North America": "North America",
  Oceania: "Oceania",
  "South America": "South America",
  Unknown: "Unknown",
};

const countryByCode = new Map(
  (countries as CountryRecord[]).map((country) => [country.cca2.toUpperCase(), country]),
);

function mapRegionToContinent(region?: string, subregion?: string): ContinentName {
  if (region === "Africa") {
    return "Africa";
  }
  if (region === "Antarctic") {
    return "Antarctica";
  }
  if (region === "Asia") {
    return "Asia";
  }
  if (region === "Europe") {
    return "Europe";
  }
  if (region === "Oceania") {
    return "Oceania";
  }
  if (region === "Americas") {
    if (subregion === "South America") {
      return "South America";
    }
    return "North America";
  }
  return "Unknown";
}

export function getCountryName(countryCode: string): string {
  const code = countryCode.toUpperCase();
  const country = countryByCode.get(code);
  if (country?.name?.common) {
    return country.name.common;
  }

  const displayNames = new Intl.DisplayNames(["en"], { type: "region" });
  return displayNames.of(code) ?? code;
}

export function getContinentForCountry(countryCode: string): ContinentName {
  const country = countryByCode.get(countryCode.toUpperCase());
  return mapRegionToContinent(country?.region, country?.subregion);
}

export function sortContinents(continent: ContinentName): number {
  return continentOrder.indexOf(continent);
}

export function getContinentLabel(continent: ContinentName): string {
  return continentLabels[continent];
}
