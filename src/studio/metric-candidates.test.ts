import { describe, expect, it } from "vitest";
import { trajectoryMetricKeys } from "../content/schemas";
import { preferredMetric } from "../lib/attractions";
import { collections } from "./core/collections";
import { inboundReferences, validateRepository, type RepositoryEntry } from "./core/repository";
import { flatten, normalizeRecord, schemaFields } from "./forms/schema-fields";

const ride = {
  id: "ride",
  slug: "ride",
  parkId: "park",
  name: "Ride",
  status: "operating",
  draft: false,
};
const schema = collections.attractions.schema;
const candidates = [
  { value: 32, sources: [{ name: "Manufacturer" }] },
  { value: 28, sources: [{ name: "Park", imageId: "sign" }] },
];
const valid = (trajectory: object) => schema.safeParse({ ...ride, trajectory }).success;

describe("sourced ride measurements", () => {
  it.each(trajectoryMetricKeys)(
    "allows either representation of %s and respects preference order",
    (key) => {
      const single =
        key === "lengthM" || key === "trackGaugeMm" ? { [key]: 5 } : { metrics: { [key]: 5 } };
      const reported = { metricCandidates: { [key]: candidates } };
      expect(valid(single)).toBe(true);
      expect(valid(reported)).toBe(true);
      expect(valid({ ...single, ...reported })).toBe(false);
      expect(preferredMetric(single, key)).toBe(5);
      expect(preferredMetric(reported, key)).toBe(32);
      expect(preferredMetric({ metricCandidates: { [key]: [...candidates].reverse() } }, key)).toBe(
        28,
      );
    },
  );

  it("checks candidate values, units and sources, including zero inversions", () => {
    const zero = { ...candidates[0], value: 0 };
    for (const metricCandidates of [
      {},
      { invalid: candidates },
      { heightM: [] },
      { lengthM: [candidates[0]] },
      { heightM: [candidates[0], candidates[0]] },
      { dropM: [zero, candidates[0]] },
      { heightM: [{ value: 3, sources: [] }, candidates[0]] },
      { lengthM: [{ value: 3 }, candidates[0]] },
      { inversionsCount: [{ ...zero, value: 1.5 }, candidates[0]] },
      { steepestDropDeg: [{ ...zero, value: 181 }, candidates[0]] },
    ])
      expect(valid({ metricCandidates })).toBe(false);
    const trajectory = {
      metricCandidates: { inversionsCount: [zero, candidates[1]] },
      lengthM: 320,
    };
    expect(valid(trajectory)).toBe(true);
    expect(preferredMetric(trajectory, "inversionsCount")).toBe(0);
    expect(preferredMetric(trajectory, "lengthM")).toBe(320);
    expect(preferredMetric(trajectory, "heightM")).toBeUndefined();
  });

  it("round-trips Studio fields, clears alternatives and validates cited images", () => {
    const record = { ...ride, trajectory: { metricCandidates: { heightM: candidates } } };
    const fields = schemaFields(
      collections.attractions,
      { entries: [], files: [], revision: "test", backend: {} } as never,
      record,
    );
    const key = "trajectory.metricCandidates.heightM";
    expect(fields.find((field) => field.name === key)).toMatchObject({
      kind: "array",
      tooltip: expect.stringContaining("preferred value first"),
      of: expect.arrayContaining([
        expect.objectContaining({
          name: "sources",
          of: expect.arrayContaining([
            expect.objectContaining({ name: "imageId", kind: "select" }),
          ]),
        }),
      ]),
    });
    expect(normalizeRecord(schema as never, flatten(record))).toEqual(record);
    expect(
      normalizeRecord(schema as never, { ...ride, [key]: [], "trajectory.metrics.heightM": 28 }),
    ).toEqual({ ...ride, trajectory: { metrics: { heightM: 28 } } });
    const entry: RepositoryEntry = {
      collection: "attractions",
      path: "src/content/attractions/ride.json",
      data: record,
    };
    const field = key + ".*.sources.*.imageId";
    expect(validateRepository([entry]).some((issue) => issue.field === field)).toBe(true);
    expect(inboundReferences([entry], "images", "sign").map((ref) => ref.field)).toEqual([field]);
  });
});
