import { expect, it } from "vitest";
import { alphabeticalGroups, directoryPages } from "./directory";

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

it("keeps every entry and links to the first page of each letter within a filter", () => {
  const entries = ["Frog", "Echo", "Acorn", "Elm", "Eagle"].map(
    (name) => ({ name, href: name, context: "" }),
  );
  const pages = directoryPages(entries, "/attractions/travelling", 2);
  expect(pages.map((page) => page.groups.flatMap((group) => group.items.map((item) => item.name))))
    .toEqual([["Acorn", "Eagle"], ["Echo", "Elm"], ["Frog"]]);
  expect(pages[1].alphabet).toEqual([
    { letter: "A", href: "/attractions/travelling#letter-A" },
    { letter: "E", href: "/attractions/travelling#letter-E" },
    { letter: "F", href: "/attractions/travelling/3#letter-F" },
  ]);
  expect(pages[1].previous).toBe(pages[0].href);
  expect(pages[1].next).toBe(pages[2].href);
});
