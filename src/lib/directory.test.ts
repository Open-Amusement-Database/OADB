import { expect, it } from "vitest";
import { alphabeticalGroups } from "./directory";

it("groups names by their first letter or number and keeps non-Latin names accessible", () => {
  const entries = ["水上乐园", "Åland", "‘Zoo’", "3D", "Aqua 10", "Aqua 2", "Парк A"].map(
    (name) => ({ name, href: name, context: "" }),
  );
  expect(alphabeticalGroups(entries).map(({ letter, items }) => [
    letter, items.map(({ name }) => name),
  ])).toEqual([
    ["0–9", ["3D"]],
    ["A", ["Åland", "Aqua 2", "Aqua 10"]],
    ["Z", ["‘Zoo’"]],
    ["Other", ["Парк A", "水上乐园"]],
  ]);
});
