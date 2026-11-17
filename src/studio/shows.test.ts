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

describe("show run locations", () => {
  const area: RepositoryEntry = {
    collection: "parkRegions",
    path: "src/content/parkRegions/area.json",
    data: { id: "area", slug: "area", name: "Area", parkId: "park" },
  };

  it("allows an optional venue or area independently of the show's default location", () => {
    for (const location of [{}, { venueId: "theater" }, { enclosingParkRegionId: "area" }]) {
      const data = { ...show, venueId: "theater", runs: [{ ...run, ...location }] };
      expect(showsSchema.parse(data)).toMatchObject(data);
      expect(validateRepository([park, venue, area, production(data)])).toEqual([]);
    }
    expect(
      showsSchema.safeParse({
        ...show,
        runs: [{ ...run, venueId: "theater", enclosingParkRegionId: "area" }],
      }).success,
    ).toBe(false);
  });

  it("checks nested location existence and park membership and protects referenced places", () => {
    for (const [field, target] of [
      ["venueId", venue],
      ["enclosingParkRegionId", area],
    ] as const) {
      const entry = production({ runs: [{ ...run, [field]: target.data.id }] });
      expect(validateRepository([park, entry])).toContainEqual(
        expect.objectContaining({
          field: `runs.*.${field}`,
          message: expect.stringContaining("Unknown"),
        }),
      );
      expect(
        validateRepository([
          park,
          { ...target, data: { ...target.data, parkId: "elsewhere" } },
          entry,
        ]),
      ).toContainEqual(
        expect.objectContaining({
          field: `runs.*.${field}`,
          message: "A show's location must belong to the same park",
        }),
      );
      expect(inboundReferences([entry], target.collection, String(target.data.id))).toEqual([
        { entry, field: `runs.*.${field}` },
      ]);
    }
  });

  it("edits nested locations using the parent show's park and preserves them on save", () => {
    const otherVenue = { ...venue, data: { ...venue.data, id: "other-theater", parkId: "other" } };
    const otherArea = { ...area, data: { ...area.data, id: "other-area", parkId: "other" } };
    const data = {
      ...show,
      runs: [
        { ...run, venueId: "theater" },
        { ...run, enclosingParkRegionId: "area" },
      ],
    };
    const state = {
      entries: [park, venue, area, otherVenue, otherArea],
      files: [],
      revision: "test",
      backend: {},
    } as never;
    const fields = schemaFields(collections.shows, state, data);
    const runs = fields.find((field) => field.name === "runs")!;
    if (runs.kind !== "array" || !Array.isArray(runs.of)) throw new Error("Expected run editor");
    for (const [name, id, otherId] of [
      ["venueId", "theater", "other-theater"],
      ["enclosingParkRegionId", "area", "other-area"],
    ]) {
      const field = runs.of.find((field) => field.name === name)!;
      if (field.kind !== "select" || typeof field.options !== "function")
        throw new Error("Expected location selector");
      expect(field.options({ data: {}, parentData: { parkId: "park" } } as never)).toEqual([
        expect.objectContaining({ value: id }),
      ]);
      expect(field.options({ data: {}, parentData: { parkId: "other" } } as never)).toEqual([
        expect.objectContaining({ value: otherId }),
      ]);
      expect(field.options({ data: {} } as never)).toEqual([]);
    }
    expect(showsSchema.parse(normalizeRecord(collections.shows.schema as never, data))).toEqual(
      showsSchema.parse(data),
    );
  });
});

describe("show relationships", () => {
  it("accepts any same-park attraction as a venue, and rejects missing or wrong-park venues", () => {
    const entry = production({ venueId: "theater" });
    for (const type of ["theater", "movieTheater", "ride"])
      expect(
        validateRepository([
          park,
          { ...venue, data: { ...venue.data, attractionType: type } },
          entry,
        ]),
      ).toEqual([]);
    for (const target of [undefined, { ...venue, data: { ...venue.data, parkId: "elsewhere" } }]) {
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
      history: [{ date: "2025", title: "Announced" }],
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
      { value: "ride", label: "Theater" },
    ]);
    expect(field.options({ data: { parkId: "other" } } as never)).toEqual([
      { value: "other-theater", label: "Theater" },
    ]);
    expect(field.options({ data: {} } as never)).toEqual([]);
  });
});
