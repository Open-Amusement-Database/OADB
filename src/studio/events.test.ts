import { describe, expect, it } from "vitest";
import { attractionsSchema, eventsSchema, showsSchema, parkRegionsSchema } from "../content/schemas";
import { collections, type CollectionName } from "./core/collections";
import { inboundReferences, validateRepository, type RepositoryEntry } from "./core/repository";
import { normalizeRecord, schemaFields } from "./forms/schema-fields";
import { adminPathForEntry, resolveAdminRoute } from "./core/admin-routes";

const record = (collection: CollectionName, data: Record<string, unknown>): RepositoryEntry => ({
  collection,
  data,
  path: `src/content/${collection}/${data.id}.json`,
});
const parks = ["park", "other"].map((id) =>
  record("parks", {
    id,
    slug: id,
    name: id,
    status: "operating",
    address: { countryCode: "NL", locality: "Town" },
  }),
);
const event = record("events", {
  id: "winter",
  slug: "winter",
  name: "Winter",
  parkIds: ["park", "other"],
});
const show = { id: "act", slug: "act", name: "Act", parkId: "park" };
const run = {
  label: "Winter 2026–2027",
  status: "announced",
  startDate: "2026-11",
  endDate: "2027-01",
  sources: [{ name: "Programme", url: "https://example.com/programme" }],
};
const region = record("parkRegions", { id: "area", slug: "area", name: "Area", parkId: "park" });

describe("event programmes", () => {
  it("scopes explicit edition references to the selected event across programme types", () => {
    const named = { ...run, id: "winter-26" };
    const festival = record("events", { ...event.data, runs: [named] });
    const ride = { ...show, status: "operating" };
    const appearance = { ...run, eventId: "winter", eventRunId: named.id };
    expect(eventsSchema.safeParse({ ...event.data, runs: [named, named] }).success).toBe(false);
    for (const subject of [
      record("shows", { ...show, runs: [appearance] }),
      record("attractions", { ...ride, eventAppearances: [appearance] }),
      record("parkRegions", { ...region.data, eventAppearances: [appearance] }),
      record("attractions", { ...ride, overlays: [{ name: "Ice", runs: [appearance] }] }),
    ]) {
      expect(validateRepository([...parks, festival, subject])).toEqual([]);
      expect(validateRepository([...parks, event, subject])).toContainEqual(
        expect.objectContaining({ message: "Unknown edition 'winter-26' for event 'winter'" }),
      );
    }
    expect(showsSchema.safeParse({ ...show, runs: [{ ...run, eventRunId: named.id }] }).success).toBe(false);
  });

  it("supports standalone overlays and validates dates, sources and nested images", () => {
    const ride = { ...show, status: "operating" };
    const overlay = { name: "Holiday", runs: [{ ...run, imageIds: ["photo"] }] };
    for (const invalid of [{ eventRunId: "winter" }, { sources: [] }, { endDate: "2020" }]) {
      expect(attractionsSchema.safeParse({ ...ride, overlays: [
        { ...overlay, runs: [{ ...run, ...invalid }] },
      ] }).success).toBe(false);
    }
    const data = { ...ride, overlays: [overlay] };
    const subject = record("attractions", data);
    expect(validateRepository([...parks, subject])).toEqual([
      expect.objectContaining({ field: "overlays.*.runs.*.imageIds.*" }),
    ]);
    expect(attractionsSchema.parse(normalizeRecord(collections.attractions.schema as never, data)))
      .toEqual(attractionsSchema.parse(data));
    const state = { entries: [...parks, event], files: [], revision: "test", backend: {} } as never;
    const fields = schemaFields(collections.attractions, state, data);
    expect(fields.find((field) => field.name === "overlays")).toMatchObject({
      kind: "array", of: expect.arrayContaining([expect.objectContaining({
        name: "runs", of: expect.arrayContaining([
          expect.objectContaining({ name: "eventId", kind: "select" }),
          expect.objectContaining({ name: "eventRunId", kind: "select", reloadOnChangeOf: ["eventId"] }),
          expect.objectContaining({ name: "imageIds", kind: "select", multiple: true }),
        ]),
      })]),
    });
  });

  it("supports optional dated appearances without requiring duplicate event-wide links", () => {
    for (const collection of ["attractions", "parkRegions"] as const) {
      const schema = collection === "attractions" ? attractionsSchema : parkRegionsSchema;
      const data = { id: "participant", slug: "participant", name: "Participant", parkId: "park",
        ...(collection === "attractions" ? { status: "operating", seasonal: true } : {}) };
      const participant = record(collection, { ...data, eventAppearances: [{ ...run, eventId: "winter" }] });
      expect(schema.parse(data)).not.toHaveProperty("eventAppearances");
      expect(validateRepository([...parks, event, participant])).toEqual([]);
      expect(validateRepository([...parks, participant])).toContainEqual(
        expect.objectContaining({ field: "eventAppearances.*.eventId", message: "Unknown events ID 'winter'" }),
      );
      expect(validateRepository([...parks, { ...event, data: { ...event.data, parkIds: ["other"] } }, participant])).toContainEqual(
        expect.objectContaining({ field: "eventAppearances.*.eventId", message: "The event must include this entity's park" }),
      );
      expect(inboundReferences([participant], "events", "winter")).toHaveLength(1);
      for (const invalid of [{ eventId: undefined }, { endDate: "2020" }, { sources: [] }])
        expect(schema.safeParse({ ...data, eventAppearances: [{ ...run, eventId: "winter", ...invalid }] }).success).toBe(false);
      const withImage = record(collection, { ...data,
        eventAppearances: [{ ...run, eventId: "winter", sources: [{ name: "Photo", imageId: "photo" }] }] });
      expect(validateRepository([...parks, event, withImage])).toContainEqual(
        expect.objectContaining({ field: "eventAppearances.*.sources.*.imageId" }),
      );
      expect(schema.parse(normalizeRecord(schema as never, participant.data))).toEqual(schema.parse(participant.data));
    }
  });

  it("supports multi-park recurring programmes and optional themes and schedules", () => {
    const data = {
      ...event.data,
      recurrence: "annual",
      finalEditionYear: 2027,
      themes: ["winter", "christmas"],
      runs: [
        run,
        {
          ...run,
          label: "Earlier season",
          startDate: undefined,
          endDate: undefined,
          scheduleNote: "Selected weekends",
          scheduleUrl: "https://example.com/calendar",
        },
      ],
    };
    expect(eventsSchema.parse(data)).toMatchObject(data);
    expect(eventsSchema.parse(event.data)).not.toHaveProperty("runs");
    expect(eventsSchema.parse(event.data)).not.toHaveProperty("recurrence");
    expect(eventsSchema.parse(event.data)).not.toHaveProperty("finalEditionYear");
    for (const invalid of [
      { recurrence: "weekly" },
      { finalEditionYear: 2026.5 },
      { parkIds: [] },
      { parkIds: ["park", "park"] },
      { themes: ["winter", "winter"] },
      { runs: [{ ...run, endDate: "2025" }] },
      { runs: [{ ...run, sources: [] }] },
    ])
      expect(eventsSchema.safeParse({ ...event.data, ...invalid }).success).toBe(false);
  });

  it("validates event references and participating parks on each subject", () => {
    const subjects = [
      record("shows", { ...show, runs: [{ ...run, eventId: "winter" }] }),
      record("parkRegions", { ...region.data, eventIds: ["winter"] }),
      record("attractions", {
        id: "ride",
        slug: "ride",
        name: "Ride",
        parkId: "park",
        status: "operating",
        seasonal: true,
        eventIds: ["winter"],
      }),
    ];
    expect(validateRepository([...parks, event, ...subjects])).toEqual([]);
    for (const subject of subjects) {
      expect(validateRepository([...parks, subject])).toContainEqual(
        expect.objectContaining({ path: subject.path, message: "Unknown events ID 'winter'" }),
      );
      expect(
        validateRepository([
          ...parks,
          { ...event, data: { ...event.data, parkIds: ["other"] } },
          subject,
        ]),
      ).toContainEqual(
        expect.objectContaining({
          path: subject.path,
          message: "The event must include this entity's park",
        }),
      );
      expect(inboundReferences([subject], "events", "winter")).toHaveLength(1);
    }
    expect(validateRepository([event])).toContainEqual(
      expect.objectContaining({ field: "parkIds.*" }),
    );
    const evidence = record("events", {
      ...event.data,
      runs: [{ ...run, sources: [{ name: "Programme photo", imageId: "photo" }] }],
    });
    expect(validateRepository([...parks, evidence])).toContainEqual(
      expect.objectContaining({ field: "runs.*.sources.*.imageId" }),
    );
    expect(inboundReferences([evidence], "images", "photo")).toHaveLength(1);
  });

  it("supports seasonal area aliases and area-based or unlocated acts without duplicate location authority", () => {
    expect(
      parkRegionsSchema.parse({
        ...region.data,
        seasonal: true,
        aliases: ["Winter area"],
        eventIds: ["winter"],
      }),
    ).toMatchObject({ aliases: ["Winter area"] });
    for (const presentationMode of ["fixed", "roaming", "parade"]) {
      const act = record("shows", { ...show, presentationMode, enclosingParkRegionId: "area" });
      expect(validateRepository([...parks, region, act])).toEqual([]);
      expect(
        validateRepository([
          ...parks,
          { ...region, data: { ...region.data, parkId: "other" } },
          act,
        ]),
      ).toContainEqual(expect.objectContaining({ field: "enclosingParkRegionId" }));
    }
    expect(
      showsSchema.safeParse({ ...show, venueId: "ride", enclosingParkRegionId: "area" }).success,
    ).toBe(false);
    expect(showsSchema.parse({ ...show, presentationMode: "roaming" })).not.toHaveProperty(
      "venueId",
    );
  });

  it("round-trips programmes through Studio with searchable references and theme choices", () => {
    const data = { ...event.data, recurrence: "annual", finalEditionYear: 2027, themes: ["winter", "christmas"], runs: [run] };
    const state = { entries: [...parks, event], files: [], revision: "test", backend: {} } as never;
    const fields = schemaFields(collections.events, state, data);
    expect(fields.find((field) => field.name === "recurrence")).toMatchObject({
      kind: "select", options: ["annual", "oneOff"],
    });
    expect(fields.find((field) => field.name === "parkIds")).toMatchObject({
      kind: "select",
      multiple: true,
    });
    expect(fields.find((field) => field.name === "themes")).toMatchObject({
      kind: "select",
      multiple: true,
      options: ["winter", "christmas", "halloween", "music"],
    });
    expect(eventsSchema.parse(normalizeRecord(collections.events.schema as never, data))).toEqual(
      eventsSchema.parse(data),
    );
    const act = {
      ...show,
      presentationMode: "roaming",
      runs: [{ ...run, eventId: "winter", scheduleNote: "Weekends" }],
    };
    expect(showsSchema.parse(normalizeRecord(collections.shows.schema as never, act))).toEqual(
      showsSchema.parse(act),
    );
    expect(collections.parkRegions.searchFields).toContain("aliases");
    expect(adminPathForEntry(event, [...parks, event])).toBe("/admin/events/winter");
    expect(resolveAdminRoute("/admin/events/winter", [...parks, event])).toEqual({
      collection: "events",
      entry: event,
    });
  });
});

describe("rides outside parks", () => {
  const ride = {
    ...show, status: "operating", attractionType: "ride",
    travelling: { description: "Toured Germany", sources: run.sources },
  };

  it("accepts a standalone address only for a fixed ride outside parks", () => {
    const standalone = {
      ...show, parkId: undefined, status: "operating", attractionType: "ride",
      standaloneAddress: { locality: "Niagara Falls", countryCode: "CA" },
    };
    expect(validateRepository([record("attractions", standalone)])).toEqual([]);
    const departure = { date: "2020", changes: [{ path: "parkId", oldValue: "park", newValue: null }] };
    const arrival = { date: "2010", changes: [{ path: "parkId", newValue: "park" }] };
    expect(attractionsSchema.safeParse({ ...standalone, history: [departure, arrival] }).success).toBe(true);
    expect(attractionsSchema.safeParse({ ...ride, parkId: undefined, history: [departure] }).success).toBe(false);
    for (const change of [
      { history: [departure, { ...arrival, date: "2021" }] },
      { history: [{ date: "2020", changes: [{ path: "parkId", newValue: null }] }] },
      { parkId: "park" }, { attractionType: "exhibit" }, { attractionType: undefined },
      { travelling: ride.travelling }, { standaloneAddress: { countryCode: "CA" } },
      { enclosingParkRegionId: "area" }, { eventIds: ["winter"] },
      { history: [{ date: "2020", changes: [{ path: "parkId", oldValue: "park" }] }] },
    ]) expect(attractionsSchema.safeParse({ ...standalone, ...change }).success).toBe(false);
  });

  it("requires evidence for touring rides without a park", () => {
    const touring = { ...ride, parkId: undefined };
    expect(attractionsSchema.safeParse(touring).success).toBe(true);
    for (const change of [{ travelling: undefined }, { attractionType: "theater" },
      { travelling: { description: "On tour", sources: [] } }, { eventIds: ["winter"] }])
      expect(attractionsSchema.safeParse({ ...touring, ...change }).success).toBe(false);
    for (const role of ["ownership", "operation"]) {
      expect(validateRepository([record("attractions", {
        ...touring, [role]: [{ organizationId: "unknown" }],
      })])).toContainEqual(expect.objectContaining({ field: role + ".*.organizationId" }));
    }
  });

  it("requires both a park installation and an event at that park", () => {
    const festival = record("events", { ...event.data, parkIds: ["other"] });
    const data = { ...ride, eventAppearances: [{ ...run, eventId: "winter", parkId: "other" }] };
    const history = [{ date: "2027", changes: [{ path: "parkId", oldValue: "other", newValue: "park" }] }];
    const participant = record("attractions", { ...data, history });
    expect(validateRepository([...parks, festival, participant])).toEqual([]);
    expect(validateRepository([...parks, festival, record("attractions", data)])).toContainEqual(
      expect.objectContaining({ field: "eventAppearances.0.parkId" }),
    );
    expect(validateRepository([...parks, record("events", { ...event.data, parkIds: ["park"] }), participant]))
      .toContainEqual(expect.objectContaining({ field: "eventAppearances.*.eventId" }));
  });
});
