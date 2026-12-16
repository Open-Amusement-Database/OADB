import { expect, it } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { formatHistoryChange } from "./history-display";
import { buildQuery } from "./query";
import { measurementText, metric, unitText } from "./units";

const imperial = { distance: "ft", speed: "mph" } as const;

it("converts distances, gauges, rider heights and speeds independently", () => {
  expect(measurementText(32.31, "m", metric)).toBe("32.31 m");
  expect(measurementText(30.48, "m", imperial)).toBe("100 ft");
  expect(measurementText(122, "cm", imperial)).toBe("48 in");
  expect(measurementText(600, "mm", imperial)).toBe("23.6 in");
  expect(measurementText(25, "km", imperial)).toBe("15.5 mi");
  expect(measurementText(83.7, "km/h", imperial)).toBe("52 mph");
  expect(unitText(() => "The park reports 28 m.")).toBe("The park reports 28 m.");
});

it("renders mixed units in a single historical trajectory change", () => {
  const change = {
    path: "trajectory",
    newValue: { lengthM: 30.48, metrics: { maxSpeedKmh: 83.7 } },
  };
  expect(unitText((units) => formatHistoryChange(change, undefined, units))).toMatchObject({
    text: expect.stringMatching(/30.48 m.*83.7 km\/h/),
    feet: expect.stringMatching(/100 ft.*83.7 km\/h/),
    mph: expect.stringMatching(/30.48 m.*52 mph/),
    both: expect.stringMatching(/100 ft.*52 mph/),
  });
});

it("filters by the rounded value shown in the query builder while retaining the metric column", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(`CREATE TABLE attractions(name, park, country, type, status, opened, height_m, url);
      INSERT INTO attractions (height_m) VALUES (28), (32), (NULL)`);
    const sql = buildQuery(
      "attractions",
      [{ field: "height_m", operator: "=", value: "91.9" }],
      "height_m",
      true,
      false,
      imperial,
    );
    expect(db.prepare(sql).all()).toMatchObject([{ height_m: 28 }]);
  } finally {
    db.close();
  }
});
