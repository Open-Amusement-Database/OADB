import { describe, expect, it } from "vitest";

import { getParkSubdivision } from "./entity-display";

describe("getParkSubdivision", () => {
  it.each([
    ["AR", "Argentina", "Buenos Aires"],
    ["AT", "Austria", "Burgenland"],
    ["AU", "Australia", "Western Australia"],
    ["BA", "Bosnia and Herzegovina", "Republika Srpska"],
    ["BR", "Brazil", "Santa Catarina"],
    ["BG", "Bulgaria", "Sofia City"],
    ["BH", "Bahrain", "Northern Governorate"],
    ["BY", "Belarus", "Minsk"],
    ["CA", "Canada", "Nova Scotia"],
    ["CH", "Switzerland", "Valais"],
    ["CL", "Chile", "Santiago Metropolitan Region"],
    ["CO", "Colombia", "Bogota, Capital District"],
    ["CR", "Costa Rica", "San Jose Province"],
    ["CZ", "Czechia", "Prague"],
    ["EC", "Ecuador", "Pichincha"],
    ["ES", "Spain", "Catalonia"],
    ["FI", "Finland", "South Ostrobothnia"],
    ["GB", "United Kingdom", "England"],
    ["GT", "Guatemala", "Retalhuleu"],
    ["HR", "Croatia", "Zadar County"],
    ["IN", "India", "Maharashtra"],
    ["IQ", "Iraq", "Erbil Governorate"],
    ["IT", "Italy", "Calabria"],
    ["KP", "North Korea", "P'yŏngyang"],
    ["NO", "Norway", "Akershus"],
    ["PL", "Poland", "Lubusz Voivodeship"],
    ["RU", "Russia", "Saint Petersburg"],
    ["SK", "Slovakia", "Bratislava Region"],
    ["TH", "Thailand", "Pathum Thani Province"],
    ["TH", "Thailand", "Bangkok"],
    ["TR", "Türkiye", "Konya"],
    ["UA", "Ukraine", "Kyiv Oblast"],
    ["US", "United States", "Alabama"],
    ["UY", "Uruguay", "Montevideo"],
    ["DZ", "Algeria", "Algiers"],
    ["EG", "Egypt", "Giza"],
    ["ET", "Ethiopia", "Addis Ababa"],
    ["GM", "The Gambia", "Banjul"],
    ["MU", "Mauritius", "Black River"],
    ["NG", "Nigeria", "Lagos"],
    ["TD", "Chad", "N'Djamena"],
    ["ZA", "South Africa", "Gauteng"],
    ["SE", "Sweden", "Halland County"],
    ["SV", "El Salvador", "La Libertad"],
  ])("groups %s parks by their first-level boundary", (countryCode, country, subdivision) => {
    expect(
      getParkSubdivision({
        address: { countryCode },
        administrativeHierarchy: [
          { adminLevel: 2, name: country },
          { adminLevel: 4, name: subdivision },
        ],
      }),
    ).toBe(subdivision);
  });

  it.each<[string, number, string]>([
    ["AD", 7, "Sant Julià de Lòria"],
    ["AF", 4, "Kabul Province"],
    ["AM", 4, "Yerevan"],
    ["AO", 4, "Luanda Province"],
    ["AZ", 6, "Qabala District"],
    ["BD", 4, "Chattogram Division"],
    ["BO", 4, "Santa Cruz"],
    ["CD", 4, "Kinshasa"],
    ["CU", 4, "Havana"],
    ["CV", 6, "Praia"],
    ["GQ", 4, "Bioko Norte"],
    ["IL", 4, "South District"],
    ["IM", 6, "Middle"],
    ["IR", 4, "Fars Province"],
    ["IR", 4, "Tehran Province"],
    ["IS", 5, "Capital Region"],
    ["JE", 8, "St Helier"],
    ["JO", 4, "Amman"],
    ["KE", 4, "Nairobi County"],
    ["KG", 4, "Bishkek City"],
    ["KH", 4, "Phnom Penh"],
    ["KR", 4, "Seoul"],
    ["KW", 4, "Capital Governorate"],
    ["KZ", 4, "Astana"],
    ["LA", 4, "Vientiane Prefecture"],
    ["LB", 4, "Beirut Governorate"],
    ["LK", 4, "Western Province"],
    ["LT", 4, "Klaipėda County"],
    ["MA", 4, "Fez-Meknes"],
    ["MD", 4, "Orhei District"],
    ["ML", 4, "Bamako"],
    ["MM", 4, "Naypyitaw Union Territory"],
    ["MN", 4, "Ulaanbaatar"],
    ["MY", 4, "Selangor"],
    ["NI", 4, "Managua"],
    ["NP", 4, "Koshi Province"],
    ["NZ", 4, "Hawke's Bay"],
    ["OM", 4, "Muscat Governorate"],
    ["PA", 4, "Panamá Province"],
    ["PG", 4, "Central"],
    ["PH", 3, "Metro Manila"],
    ["QA", 4, "Doha"],
    ["PK", 4, "Punjab"],
    ["PK", 4, "Sindh"],
    ["PS", 5, "Tulkarm Governorate"],
    ["RS", 4, "Central Serbia"],
    ["SC", 6, "Saint Louis"],
    ["SD", 4, "Al Khartum State"],
    ["SG", 5, "Central Region"],
    ["SN", 4, "Dakar Region"],
    ["SY", 4, "Rif Dimashq Governorate"],
    ["TG", 4, "Maritime Region"],
    ["TJ", 4, "Dushanbe"],
    ["TM", 4, "Ashgabat"],
    ["TN", 4, "Nabeul"],
    ["TW", 4, "Taipei"],
    ["TZ", 4, "Dar es Salaam"],
    ["UG", 4, "Kampala"],
    ["UZ", 4, "Tashkent"],
    ["VN", 4, "Quang Ninh City"],
    ["ZM", 4, "Lusaka Province"],
    ["CY", 5, "Famagusta District"],
    ["EE", 6, "Harju County"],
    ["LU", 6, "Canton Esch-sur-Alzette"],
    ["MX", 4, "Jalisco"],
    ["GR", 5, "Central Macedonia"],
    ["HU", 6, "Heves"],
    ["ID", 4, "South Sulawesi"],
    ["IE", 6, "County Waterford"],
    ["MK", 7, "Municipality of Karposh"],
    ["LV", 5, "Riga"],
    ["PT", 4, "Madeira"],
    ["PT", 6, "Lisbon"],
  ])("groups %s parks at administrative level %i", (countryCode, level, name) => {
    expect(
      getParkSubdivision({
        address: { countryCode },
        administrativeHierarchy: [
          { adminLevel: 2, name: "Country" },
          { adminLevel: level, name },
          { adminLevel: 8, name: "Local district" },
        ],
      }),
    ).toBe(name);
  });

  it("groups Malawian parks by region without repeating the country in its name", () => {
    expect(
      getParkSubdivision({
        address: { countryCode: "MW" },
        administrativeHierarchy: [
          { adminLevel: 2, name: "Malawi" },
          { adminLevel: 3, name: "Central Region, Malawi" },
          { adminLevel: 4, name: "Lilongwe" },
        ],
      }),
    ).toBe("Central Region");
  });

  it("groups Jamaican parks by parish within the historical county", () => {
    expect(
      getParkSubdivision({
        address: { countryCode: "JM" },
        administrativeHierarchy: [
          { adminLevel: 2, name: "Jamaica" },
          { adminLevel: 5, name: "Middlesex County" },
          { adminLevel: 6, name: "Saint Catherine" },
        ],
      }),
    ).toBe("Saint Catherine");
  });

  it("groups German parks by federal state", () => {
    expect(
      getParkSubdivision({
        address: { countryCode: "DE" },
        administrativeHierarchy: [
          { adminLevel: 2, name: "Germany" },
          { adminLevel: 4, name: "Bavaria" },
          { adminLevel: 8, name: "Günzburg" },
        ],
      }),
    ).toBe("Bavaria");
  });

  it("groups Japanese parks by prefecture", () => {
    expect(
      getParkSubdivision({
        address: { countryCode: "JP" },
        administrativeHierarchy: [
          { adminLevel: 2, name: "Japan" },
          { adminLevel: 4, name: "Chiba Prefecture" },
          { adminLevel: 7, name: "Urayasu" },
        ],
      }),
    ).toBe("Chiba Prefecture");
  });

  it("groups Georgian parks by region, including Tbilisi's regional boundary", () => {
    expect(
      getParkSubdivision({
        address: { countryCode: "GE" },
        administrativeHierarchy: [
          { adminLevel: 2, name: "Georgia" },
          { adminLevel: 4, name: "Tbilisi" },
          { adminLevel: 10, name: "Mtatsminda District" },
        ],
      }),
    ).toBe("Tbilisi");
  });

  it("groups mainland Chinese parks by province rather than country", () => {
    expect(
      getParkSubdivision({
        address: { countryCode: "CN" },
        administrativeHierarchy: [
          { adminLevel: 2, name: "China" },
          { adminLevel: 4, name: "Guangdong" },
          { adminLevel: 5, name: "Zhuhai" },
        ],
      }),
    ).toBe("Guangdong");
  });

  it("uses the country's first-level OSM administrative boundary", () => {
    expect(
      getParkSubdivision({
        address: { countryCode: "BE" },
        administrativeHierarchy: [
          { adminLevel: 4, name: "Flanders" },
          { adminLevel: 6, name: "West Flanders" },
        ],
        administrativeRegionLevel1: { name: "Flemish Region" },
      }),
    ).toBe("Flanders");
  });

  it.each([
    ["FR", "Metropolitan France", "Ile-de-France"],
    ["MZ", "Zona Sul", "Cidade de Maputo"],
  ])("skips the level 3 area above the first-level boundary in %s", (countryCode, area, name) => {
    expect(
      getParkSubdivision({
        address: { countryCode },
        administrativeHierarchy: [
          { adminLevel: 3, name: area },
          { adminLevel: 4, name },
        ],
      }),
    ).toBe(name);
  });

  it("falls back to the address region when the first-level boundary is missing", () => {
    expect(
      getParkSubdivision({
        address: { countryCode: "ZM", region: "Lusaka" },
        administrativeHierarchy: [{ adminLevel: 2, name: "Zambia" }],
      }),
    ).toBe("Lusaka");
  });
});
