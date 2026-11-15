import { describe, expect, it } from "vitest";
import { attractionsSchema, showsSchema } from "../content/schemas";
import { collections } from "./core/collections";
import { inboundReferences, validateRepository, type RepositoryEntry } from "./core/repository";
import { adminPathForEntry, resolveAdminRoute } from "./core/admin-routes";
import { normalizeRecord, schemaFields } from "./forms/schema-fields";

const show = { id: "winter-show", slug: "winter-show", name: "Winter show", parkId: "park" };
const source = { name: "Season announcement", url: "https://example.com/winter" };
const run = {
  label: "Winter 2026–2027",
  startDate: "2026-11-16",
  endDate: "2027-01-03",
  status: "announced",
  sources: [source],
};
const park: RepositoryEntry = {
  collection: "parks",
  path: "src/content/parks/park.json",
  data: {
    id: "park",
    slug: "park",
    name: "Park",
    status: "operating",
    address: { countryCode: "NL", locality: "Town" },
  },
};
const venue: RepositoryEntry = {
  collection: "attractions",
  path: "src/content/attractions/theater.json",
  data: {
    id: "theater",
    slug: "theater",
    name: "Theater",
    parkId: "park",
    status: "operating",
    attractionType: "theater",
  },
};
const production = (data = {}): RepositoryEntry => ({
  collection: "shows",
  path: "src/content/shows/winter-show.json",
  data: { ...show, ...data },
});

describe("show and attraction schemas", () => {
  it("keeps existing attractions valid and allows shows without venues, formats or run dates", () => {
    const unclassified = { ...venue.data };
    delete unclassified.attractionType;
    expect(attractionsSchema.parse(unclassified)).not.toHaveProperty("attractionType");
    expect(showsSchema.parse(show)).not.toHaveProperty("venueId");
    expect(
      showsSchema.parse({
        ...show,
        runs: [{ label: "Winter edition", status: "confirmed", sources: [source] }],
      }),
    ).toMatchObject({ runs: [{ label: "Winter edition" }] });
    expect(attractionsSchema.safeParse({ ...venue.data, attractionType: "show" }).success).toBe(
      false,
    );
  });

  it("retains repeated seasonal runs without retiring the production or changing plans to facts", () => {
    const data = {
      ...show,
      status: "active",
      seasonal: true,
      runs: [
        {
          ...run,
          label: "Winter 2025–2026",
          startDate: "2025-11",
          endDate: "2026-01",
          status: "confirmed",
        },
        run,
      ],
    };
    expect(showsSchema.parse(data)).toMatchObject(data);
    const pastAnnouncement = { ...run, startDate: "2000", endDate: "2001" };
    expect(showsSchema.parse({ ...show, runs: [pastAnnouncement] })).toMatchObject({
      runs: [{ status: "announced" }],
    });
  });

  it("rejects reversed dates, unsourced runs and missing certainty without requiring day precision", () => {
    for (const invalid of [
      { ...run, endDate: "2026-01" },
      { ...run, startDate: "2026-13" },
      { ...run, sources: [] },
      { ...run, status: undefined },
      { ...run, label: "" },
    ])
      expect(showsSchema.safeParse({ ...show, runs: [invalid] }).success).toBe(false);
    expect(
      showsSchema.safeParse({ ...show, runs: [{ ...run, startDate: "2026", endDate: "2026-01" }] })
        .success,
    ).toBe(true);
    expect(
      showsSchema.safeParse({ ...show, runs: [{ ...run, startDate: undefined }] }).success,
    ).toBe(true);
  });
});

describe("show relationships", () => {
  it("accepts a same-park theater or cinema, and rejects missing, wrong-type or wrong-park venues", () => {
    const entry = production({ venueId: "theater" });
    for (const type of ["theater", "movieTheater"])
      expect(
        validateRepository([
          park,
          { ...venue, data: { ...venue.data, attractionType: type } },
          entry,
        ]),
      ).toEqual([]);
    for (const target of [
      undefined,
      { ...venue, data: { ...venue.data, attractionType: "ride" } },
      { ...venue, data: { ...venue.data, parkId: "elsewhere" } },
    ]) {
      const issues = validateRepository([park, ...(target ? [target] : []), entry]);
      expect(issues).toContainEqual(
        expect.objectContaining({ path: entry.path, field: "venueId" }),
      );
    }
    expect(validateRepository([park, production()])).toEqual([]);
  });

  it("checks nested run evidence and protects venues and source images from deletion", () => {
    const entry = production({
      venueId: "theater",
      runs: [{ ...run, sources: [{ name: "Program", imageId: "program" }] }],
    });
    expect(validateRepository([park, venue, entry])).toContainEqual(
      expect.objectContaining({ field: "runs.*.sources.*.imageId" }),
    );
    expect(inboundReferences([entry], "attractions", "theater")).toEqual([
      { entry, field: "venueId" },
    ]);
    expect(inboundReferences([entry], "images", "program")).toEqual([
      { entry, field: "runs.*.sources.*.imageId" },
    ]);
  });

  it("scopes show slugs and admin routes to their park", () => {
    const entry = production();
    const otherPark = {
      ...park,
      path: "src/content/parks/other.json",
      data: { ...park.data, id: "other", slug: "other" },
    };
    const otherShow = {
      ...production({ id: "other-show", parkId: "other" }),
      path: "src/content/shows/other-show.json",
    };
    const entries = [park, otherPark, entry, otherShow];
    expect(validateRepository(entries)).toEqual([]);
    expect(adminPathForEntry(entry, entries)).toBe("/admin/parks/park/shows/winter-show");
    expect(resolveAdminRoute("/admin/parks/other/shows/winter-show", entries)).toEqual({
      collection: "shows",
      entry: otherShow,
    });
    expect(
      validateRepository([
        park,
        entry,
        { ...otherShow, data: { ...otherShow.data, parkId: "park" } },
      ]),
    ).toContainEqual(expect.objectContaining({ field: "slug" }));
  });
});

describe("show editing in Studio", () => {
  it("round-trips seasonal runs, unknown dates, image evidence and production history", () => {
    const data = {
      ...show,
      venueId: "theater",
      showFormat: "live",
      seasonal: true,
      runs: [run, { ...run, label: "Earlier season", startDate: undefined, endDate: undefined }],
      history: [{ date: "2025", kind: "announced" }],
    };
    const state = { entries: [park, venue], files: [], revision: "test", backend: {} } as never;
    const fields = schemaFields(collections.shows, state, data);
    expect(fields.find((field) => field.name === "runs")).toMatchObject({
      kind: "array",
      tab: "Runs",
      of: expect.arrayContaining([
        expect.objectContaining({ name: "status", kind: "select" }),
        expect.objectContaining({
          name: "sources",
          kind: "array",
          of: expect.arrayContaining([
            expect.objectContaining({ name: "imageId", kind: "select" }),
          ]),
        }),
      ]),
    });
    expect(showsSchema.parse(normalizeRecord(collections.shows.schema as never, data))).toEqual(
      showsSchema.parse(data),
    );
  });

  it("offers only venues from the chosen park and refreshes when the park changes", () => {
    const entries = [
      park,
      venue,
      { ...venue, data: { ...venue.data, id: "ride", attractionType: "ride" } },
      { ...venue, data: { ...venue.data, id: "other-theater", parkId: "other" } },
    ];
    const fields = schemaFields(
      collections.shows,
      { entries, files: [], revision: "test", backend: {} } as never,
      show,
    );
    const field = fields.find((candidate) => candidate.name === "venueId")!;
    expect(field).toMatchObject({ kind: "select", reloadOnChangeOf: ["parkId"] });
    if (field.kind !== "select" || typeof field.options !== "function")
      throw new Error("Expected dynamic venue selector");
    expect(field.options({ data: { parkId: "park" } } as never)).toEqual([
      { value: "theater", label: "Theater" },
    ]);
    expect(field.options({ data: { parkId: "other" } } as never)).toEqual([
      { value: "other-theater", label: "Theater" },
    ]);
    expect(field.options({ data: {} } as never)).toEqual([]);
  });
});
