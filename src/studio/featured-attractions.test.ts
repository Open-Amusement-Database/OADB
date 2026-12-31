import { describe, expect, it } from "vitest";
import type { Attraction } from "../content/schemas";
import { featuredAttractionsForPark } from "../lib/attractions";
import { collections } from "./core/collections";
import { validateRepository, type RepositoryEntry } from "./core/repository";
import { schemaFields } from "./forms/schema-fields";

function attraction(id: string, details: Partial<Attraction> = {}) {
  const data: Attraction = {
    id,
    slug: id,
    name: id,
    parkId: "park",
    status: "operating",
    draft: false,
    history: [],
    sources: [],
    ...details,
  };
  return { collection: "attractions" as const, path: id, data };
}

describe("featured attractions", () => {
  const closed = attraction("a", { status: "defunct", primaryImageId: "photo" });
  const plain = attraction("b");
  const exhibit = attraction("c", { attractionType: "exhibit", primaryImageId: "photo" });
  const ride = attraction("d", { primaryImageId: "photo" });
  const entries = [closed, plain, ride, exhibit];

  it("shows published picks in editorial order without filling spare slots", () => {
    expect(featuredAttractionsForPark(entries, ["d", "unpublished", "a"])).toEqual([ride, closed]);
  });

  it("prefers regular attractions in automatic picks but honours explicit event picks", () => {
    const winter = attraction("a", { seasonal: true, eventIds: ["winter"], primaryImageId: "photo" });
    expect(featuredAttractionsForPark([winter, plain])).toEqual([plain, winter]);
    expect(featuredAttractionsForPark([winter, plain], ["a"])).toEqual([winter]);
  });

  it("falls back to six, sorting by operating status, primary image and name", () => {
    for (const ids of [undefined, [], ["unpublished"]]) {
      expect(featuredAttractionsForPark(entries, ids)).toEqual([exhibit, ride, plain, closed]);
    }
    const former = attraction("e", { status: "removed" });
    expect(featuredAttractionsForPark([former, closed])).toEqual([closed, former]);
    expect(
      featuredAttractionsForPark([...entries, former, attraction("f"), attraction("g")]),
    ).toHaveLength(6);
  });

  it("offers current and former installations in Studio and rejects another park's attraction", async () => {
    const moved = attraction("moved", {
      parkId: "elsewhere",
      history: [
        { date: "2010", changes: [{ path: "parkId", oldValue: "park", newValue: "elsewhere" }] },
      ],
    });
    const elsewhere = attraction("unrelated", { parkId: "elsewhere" });
    const park: RepositoryEntry = {
      collection: "parks",
      path: "park",
      data: { id: "park", featuredAttractionIds: ["moved", "unrelated"] },
    };
    const records = [park, plain, moved, elsewhere];
    const field = schemaFields(collections.parks, { entries: records } as never, {}).find(
      ({ name }) => name === "featuredAttractionIds",
    );
    if (field?.kind !== "select" || typeof field.options !== "function")
      throw new Error("Expected a park-specific featured attraction selector");
    expect(await field.options({ data: park.data } as never)).toEqual([
      { label: "b", value: "b" },
      { label: "moved", value: "moved" },
    ]);
    expect(
      validateRepository(records).filter(({ field }) => field === "featuredAttractionIds.*"),
    ).toEqual([
      {
        path: "park",
        field: "featuredAttractionIds.*",
        message: "Featured attraction 'unrelated' must have an installation at this park",
      },
    ]);
  });
});
