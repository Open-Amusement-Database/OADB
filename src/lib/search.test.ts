import { describe, expect, it } from "vitest";
import { buildSearchIndex, searchEntries } from "./search";

const index = buildSearchIndex([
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
]);

function search(query: string) {
  return searchEntries(index, query, { limit: 8 }).matches;
}

describe("entity search", () => {
  it("ranks exact names before prefixes and contextual matches", () => {
    expect(search("efteling").map((entry) => entry.url)).toEqual([
      "/efteling",
      "/museum",
      "/baron",
    ]);
  });

  it("counts all matches and pages across ranks after filtering", () => {
    const page = searchEntries(index, "efteling", { limit: 1, offset: 1, type: "attraction" });
    expect(page.total).toBe(2);
    expect(page.matches.map((entry) => entry.url)).toEqual(["/baron"]);
  });

  it("matches former names, accents, punctuation, and case", () => {
    expect(search("old star")[0]?.url).toBe("/etoile");
    expect(search("ETOILE du nord")[0]?.url).toBe("/etoile");
  });

  it("requires every query term, including across name and location", () => {
    expect(search("efteling baron").map((entry) => entry.url)).toEqual(["/baron"]);
    expect(search("baron france")).toEqual([]);
  });

  it("returns no results for empty or punctuation-only queries", () => {
    expect(search("  ")).toEqual([]);
    expect(search("---")).toEqual([]);
  });
});
