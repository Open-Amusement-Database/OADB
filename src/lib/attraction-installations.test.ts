import { describe, expect, it } from "vitest";
import type { Attraction } from "../content/schemas";
import { attractionInstallations } from "./attraction-installations";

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
