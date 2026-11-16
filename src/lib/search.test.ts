import { describe, expect, it } from "vitest";
import { searchEntries, type SearchEntry } from "./search";

const entries: SearchEntry[] = [
  { name: "Baron 1898", url: "/baron", type: "Attraction", context: "Efteling · Netherlands" },
  { name: "Efteling Museum", url: "/museum", type: "Attraction", context: "Efteling" },
  { name: "Efteling", url: "/efteling", type: "Park", context: "Netherlands" },
  {
    name: "Étoile-du-Nord",
    url: "/etoile",
    type: "Show",
    context: "France",
    aliases: ["Old Star"],
  },
];

describe("entity search", () => {
  it("ranks exact names before prefixes and contextual matches", () => {
    expect(searchEntries(entries, "efteling").map((entry) => entry.url)).toEqual([
      "/efteling",
      "/museum",
      "/baron",
    ]);
  });

  it("matches former names, accents, punctuation, and case", () => {
    expect(searchEntries(entries, "old star")[0]?.url).toBe("/etoile");
    expect(searchEntries(entries, "ETOILE du nord")[0]?.url).toBe("/etoile");
  });

  it("requires every query term, including across name and location", () => {
    expect(searchEntries(entries, "efteling baron").map((entry) => entry.url)).toEqual(["/baron"]);
    expect(searchEntries(entries, "baron france")).toEqual([]);
  });

  it("returns no results for empty or punctuation-only queries", () => {
    expect(searchEntries(entries, "  ")).toEqual([]);
    expect(searchEntries(entries, "---")).toEqual([]);
  });
});
