import { describe, expect, it } from "vitest";
import type { Attraction } from "../content/schemas";
import { attractionInstallations, relocationGroups, ridePage } from "./attraction-installations";

const ride: Attraction = {
  id: "coaster",
  name: "Comet",
  slug: "comet",
  parkId: "east",
  draft: false,
  status: "operating",
  sources: [],
  history: [],
  enclosingParkRegionId: "east-midway",
  location: { lat: 50, lng: 5 },
  primaryImageId: "today",
  imageIds: ["today"],
};

describe("relocation links", () => {
  const transfer = (date: string, oldValue: string, newValue: string) => ({
    date, changes: [{ path: "parkId", oldValue, newValue }],
  });

  it("labels direct moves from each park's perspective and keeps more distant stops separate", () => {
    const coaster = { ...ride, history: [transfer("2005", "south", "east"), transfer("1990", "west", "south")] };
    expect(relocationGroups(coaster, "west")).toEqual([
      { label: "Relocated to", parkIds: new Set(["south"]) },
      { label: "Other locations", parkIds: new Set(["east"]) },
    ]);
    expect(relocationGroups(coaster, "south")).toEqual([
      { label: "Relocated from", parkIds: new Set(["west"]) },
      { label: "Relocated to", parkIds: new Set(["east"]) },
    ]);
    expect(relocationGroups(coaster, "east")).toEqual([
      { label: "Relocated from", parkIds: new Set(["south"]) },
      { label: "Other locations", parkIds: new Set(["west"]) },
    ]);
  });

  it("distinguishes a return trip from duplicate records of one move", () => {
    const move = transfer("1990", "east", "west");
    expect(relocationGroups({ ...ride, parkId: "west", history: [move, move] }, "east")).toEqual([
      { label: "Relocated to", parkIds: new Set(["west"]) },
    ]);
    expect(relocationGroups({ ...ride, history: [move, transfer("2000", "west", "east")] }, "east")).toEqual([
      { label: "Relocated from", parkIds: new Set(["west"]) },
      { label: "Relocated to", parkIds: new Set(["west"]) },
    ]);
  });

  it("uses the current park even if only the previous location has a date", () => {
    const history = [{ date: "1980", changes: [{ path: "parkId", newValue: "west" }] }];
    expect(relocationGroups({ ...ride, history }, "west")).toEqual([
      { label: "Relocated to", parkIds: new Set(["east"]) },
    ]);
  });
});

describe("attraction installations", () => {
  it("only credits the first installation with the conversion", () => {
    const successor = {
      ...ride,
      convertedFromAttractionId: "original",
      history: [{ date: "2010", changes: [{ path: "parkId", oldValue: "west", newValue: "east" }] }],
    };
    const [west, east] = attractionInstallations(successor);
    expect(west.convertedFromAttractionId).toBe("original");
    expect(east.convertedFromAttractionId).toBeUndefined();
    expect(successor.convertedFromAttractionId).toBe("original");
  });

  it("keeps the original attraction when it has only operated at its current park", () => {
    expect(attractionInstallations(ride)).toEqual([ride]);
  });

  it("resolves a former park from a departure and assigns photographs by their event", () => {
    const opening = { date: "1986", title: "Opened", imageIds: ["former"] };
    const move = {
      date: "2005",
      title: "Reopened",
      imageIds: ["arrival"],
      changes: [
        { path: "parkId", oldValue: "west", newValue: "east" },
        { path: "name", oldValue: "Mouse", newValue: "Comet" },
        { path: "slug", oldValue: "mouse", newValue: "comet" },
      ],
    };
    const record = { ...ride, history: [move, opening] };
    const [former, current] = attractionInstallations(record);
    expect(former).toMatchObject({
      id: ride.id,
      parkId: "west",
      name: "Mouse",
      slug: "mouse",
      status: "removed",
      history: [opening],
      imageIds: ["former"],
    });
    expect(former.enclosingParkRegionId).toBeUndefined();
    expect(former.location).toBeUndefined();
    expect(former.primaryImageId).toBeUndefined();
    expect(current).toEqual({ ...ride, history: [move] });
    expect(record.history).toEqual([move, opening]);
  });

  it("groups return visits once per park and includes the current park even without an arrival date", () => {
    const visit = (date: string, parkId: string, image: string) => ({
      date,
      changes: [{ path: "parkId", newValue: parkId }],
      imageIds: [image],
    });
    const [west, south, east] = attractionInstallations({
      ...ride,
      history: [
        visit("1980", "west", "old-west"),
        visit("1990", "south", "south"),
        visit("2000", "west", "later-west"),
      ],
    });
    expect(west.imageIds).toEqual(["old-west", "later-west"]);
    expect(south.imageIds).toEqual(["south"]);
    expect(east).toEqual(ride);
  });

  it("includes former parks known only from later departure events", () => {
    const records = attractionInstallations({
      ...ride,
      history: [
        { date: "1980", changes: [{ path: "parkId", newValue: "west" }] },
        { date: "2000", changes: [{ path: "parkId", oldValue: "south", newValue: "east" }] },
      ],
    });
    expect(records.map((record) => record.parkId)).toEqual(["west", "south", "east"]);
  });
});

it("keeps off-site history out of inventories and groups repeat appearances by park", () => {
  const travelling = { description: "On tour", sources: [{ name: "Operator" }] };
  expect(attractionInstallations({ ...ride, travelling, parkId: undefined })).toEqual([]);
  const festival = { label: "Autumn", eventId: "festival", status: "confirmed" as const, sources: travelling.sources };
  const away = { date: "1998", title: "On tour", outsidePark: true };
  const west = { ...festival, parkId: "west" };
  const [former, latest] = attractionInstallations({
    ...ride, travelling, eventAppearances: [west, { ...west, label: "Return" }, festival],
    history: [away, { date: "2001", changes: [{ path: "parkId", oldValue: "west", newValue: "east" }] }],
  });
  expect(former.eventAppearances).toHaveLength(2);
  expect(latest.eventAppearances).toEqual([festival]);
  expect(former.history).toEqual([]);
  expect(attractionInstallations({ ...ride, history: [away] })[0].history).toEqual([]);
});

it("keeps the original park page and stops its timeline when a ride moves outside parks", () => {
  const opening = { date: "1991", title: "Opened" };
  const standalone: Attraction = {
    ...ride, parkId: undefined, enclosingParkRegionId: undefined, attractionType: "ride",
    standaloneAddress: { locality: "Kuwana", countryCode: "JP" },
    history: [opening, {
      date: "2005", changes: [
        { path: "parkId", oldValue: "west", newValue: null },
        { path: "name", oldValue: "Island", newValue: ride.name },
        { path: "slug", oldValue: "island", newValue: ride.slug },
      ],
    }, { date: "2010", title: "Renovated" }],
  };
  const installations = attractionInstallations(standalone);
  expect(installations).toHaveLength(1);
  expect(installations[0]).toMatchObject({
    parkId: "west", status: "removed", name: "Island", slug: "island", history: [opening],
  });
  expect(installations[0].standaloneAddress).toBeUndefined();
  expect(ridePage(standalone)?.href).toBe("/rides/coaster");
});

it("gives a standalone ride its own page without a park installation", () => {
  const standalone: Attraction = {
    ...ride, parkId: undefined, enclosingParkRegionId: undefined, attractionType: "ride",
    standaloneAddress: { locality: "Niagara Falls", countryCode: "CA" },
  };
  expect(ridePage(standalone)).toEqual({ href: "/rides/coaster", name: ride.name, kind: "Standalone ride" });
  expect(attractionInstallations(standalone)).toEqual([]);
});

it("gives travelling and relocated rides one stable page without duplicating fixed attractions", () => {
  const travelling = { name: "Fairground Comet", description: "On tour", sources: [{ name: "Operator" }] };
  const page = { href: "/rides/coaster", name: travelling.name, kind: "Travelling ride" };
  expect(ridePage(ride)).toBeUndefined();
  expect(ridePage({ ...ride, travelling, parkId: undefined })).toEqual(page);
  expect(ridePage({ ...ride, travelling, slug: "park-name" })).toEqual(page);
  const history = [{ date: "2010", changes: [{ path: "parkId", oldValue: "west", newValue: "east" }] }];
  expect(ridePage({ ...ride, history })).toEqual({ href: page.href, name: ride.name, kind: "Relocated ride" });
  expect(ridePage({ ...ride, history, attractionType: "exhibit" })).toBeUndefined();
});
