import { expect, it } from "vitest";
import { collections } from "./core/collections";
import { validateRepository, type RepositoryEntry } from "./core/repository";
import { schemaFields } from "./forms/schema-fields";

function ride(id: string, convertedFromAttractionId?: string, draft = false): RepositoryEntry {
  return {
    collection: "attractions",
    path: id,
    data: { id, slug: id, name: id, parkId: "park", status: "removed", draft, convertedFromAttractionId },
  };
}

function issues(...entries: RepositoryEntry[]) {
  return validateRepository(entries).filter(({ field }) => field === "convertedFromAttractionId");
}

it("allows conversion chains and rejects missing, circular and unpublished predecessors", () => {
  expect(issues(ride("a"), ride("b", "a"), ride("c", "b"))).toEqual([]);
  expect(issues(ride("a", "missing"))).toHaveLength(1);
  expect(issues(ride("a", "a"))).toHaveLength(1);
  expect(issues(ride("a", "c"), ride("b", "a"), ride("c", "b"))).toHaveLength(3);
  expect(issues(ride("a", undefined, true), ride("b", "a"))).toHaveLength(1);
  expect(issues(ride("a", undefined, true), ride("b", "a", true))).toEqual([]);
});

it("offers other attractions at the selected park and preserves a link after relocation", async () => {
  const successor = ride("successor", "original");
  const entries = [ride("original"), successor, ride("other")];
  const field = schemaFields(collections.attractions, { entries } as never, {}).find(
    ({ name }) => name === "convertedFromAttractionId",
  );
  if (field?.kind !== "select" || typeof field.options !== "function")
    throw new Error("Expected an attraction selector");
  const original = { label: "original", value: "original" };
  expect(await field.options({ data: successor.data } as never)).toEqual([
    original, { label: "other", value: "other" },
  ]);
  expect(await field.options({ data: { ...successor.data, parkId: "new" } } as never)).toEqual([original]);
});
