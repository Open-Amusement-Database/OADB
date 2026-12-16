import { expect, it } from "vitest";
import { resultsFile } from "./query-download";

it("escapes quotes, commas, line breaks and formula-like text for spreadsheets", async () => {
  const file = resultsFile(
    "csv",
    ["Name", "Value", "Missing"],
    [
      ['A, "B"\nC', -5, null],
      ["=SUM(A1)", " +1", "É"],
    ],
  );
  expect(await file.text()).toBe(
    '"Name","Value","Missing"\r\n"A, ""B""\nC",-5,\r\n"\'=SUM(A1)","\' +1","É"\r\n',
  );
});

it("preserves JSON numbers, nulls and arbitrary SQL keys and strings", async () => {
  const file = resultsFile(
    "json",
    ["name", "height_m", "notes", "__proto__"],
    [["=Test", 4.5, null, "T"]],
  );
  expect(JSON.parse(await file.text())).toEqual([
    { name: "=Test", height_m: 4.5, notes: null, ["__proto__"]: "T" },
  ]);
});
