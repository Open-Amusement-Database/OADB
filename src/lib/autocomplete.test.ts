import { expect, it, vi } from "vitest";
import autocomplete from "../../netlify/functions/autocomplete.mts";
import { loadSearchIndex } from "./load-search-index";
import { buildSearchIndex } from "./search";

vi.mock("./load-search-index", () => ({ loadSearchIndex: vi.fn() }));

function get(params: string) {
  return autocomplete(new Request("https://oadb.fyi/api/autocomplete?" + params));
}

it("bounds query length and result counts before opening the index", async () => {
  for (const params of ["", "q=+", "q=" + "a".repeat(101), "q=e&limit=1000", "q=e&limit=bad"]) {
    expect((await get(params)).status).toBe(400);
  }
  expect(loadSearchIndex).not.toHaveBeenCalled();
});

it("returns only display fields and the full count for a cacheable result page", async () => {
  const entries = Array.from({ length: 42 }, (_, i) => ({
    name: "Ride " + i,
    type: "Attraction",
    context: "Park",
    url: "/ride/" + i,
    aliases: ["Former name"],
  }));
  vi.mocked(loadSearchIndex).mockResolvedValue(buildSearchIndex(entries));
  for (const limit of [8, 30]) {
    const response = await get(`q=former+name&limit=${limit}`);
    expect(response.headers.get("Netlify-Vary")).toBe("query=q|limit");
    const { results, total } = await response.json();
    expect(total).toBe(42);
    expect(results).toHaveLength(limit);
    expect(results[0]).toEqual({
      name: "Ride 0",
      type: "Attraction",
      context: "Park",
      url: "/ride/0",
    });
  }
});
