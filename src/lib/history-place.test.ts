import { describe, expect, it } from "vitest";
import type { Attraction, HistoryEvent } from "../content/schemas";
import coasterRecord from "../content/attractions/intamin-10-inversion-vgp-universal-kingdom.json";
import { eventPlaces, placeForEvent, relocationLead, relocationDestinationId } from "./history-place";

const coaster = coasterRecord as Attraction;
const chimelong = { name: "Chimelong Paradise", slug: "chimelong-paradise", draft: true };
const vgp = { name: "VGP Universal Kingdom", slug: "vgp-universal-kingdom", draft: false };
const parks = new Map([
  ["q2963655", chimelong],
  ["q7906908", vgp],
]);

function closureOf(ride: Attraction) {
  return ride.history.find((event) => event.date === "2025-12-08")!;
}

describe("event places", () => {
  it("names the park where a relocated ride was when the event happened", () => {
    const closure = closureOf(coaster);
    const places = eventPlaces(coaster, parks);
    const atClosure = placeForEvent({
      name: "Unnamed 10-Inversion Coaster · VGP Universal Kingdom",
      href: "/parks/vgp-universal-kingdom/intamin-10-inversion-vgp-universal-kingdom",
      places,
    }, closure);

    expect(atClosure).toMatchObject({
      entityName: "Ten Inversion Roller Coaster",
      entityHref: "/parks/vgp-universal-kingdom/intamin-10-inversion-vgp-universal-kingdom",
      parkName: "Chimelong Paradise",
      parkHref: undefined,
      atCurrentPark: false,
      relocation: {
        destinationName: "VGP Universal Kingdom",
        destinationHref: "/parks/vgp-universal-kingdom",
      },
    });

    const opening = coaster.history.find((event) => event.date === "2006-04-07")!;
    expect(placeForEvent({ name: coaster.name, places }, opening).relocation).toBeUndefined();
    expect(placeForEvent({ name: coaster.name, places }, opening).parkName).toBe("Chimelong Paradise");
    expect(atClosure.imageIds).toEqual(["198580e0-c91b-44ed-86e2-e9b4093e3018"]);

    const arrival = coaster.history.find((event) => event.date === "2026")!;
    expect(placeForEvent({ name: coaster.name, places }, arrival)).toMatchObject({
      entityName: "Unnamed 10-Inversion Coaster",
      parkName: "VGP Universal Kingdom",
      parkHref: "/parks/vgp-universal-kingdom",
      atCurrentPark: true,
      relocation: undefined,
    });
  });

  it("links a published former park and its installation", () => {
    const places = eventPlaces(coaster, new Map([
      ["q2963655", { ...chimelong, draft: false }],
      ["q7906908", vgp],
    ]));
    const atClosure = placeForEvent({ name: coaster.name, places }, closureOf(coaster));
    expect(atClosure.parkHref).toBe("/parks/chimelong-paradise");
    expect(atClosure.entityHref).toBe("/parks/chimelong-paradise/intamin-10-inversion-vgp-universal-kingdom");
  });

  it("does not treat a closure that was later reversed as a relocation", () => {
    const closed: HistoryEvent = {
      date: "2010-01-01",
      changes: [{ path: "status", oldValue: "operating", newValue: "removed" }],
    };
    const reopened: HistoryEvent = {
      date: "2011-01-01",
      changes: [{ path: "status", oldValue: "removed", newValue: "operating" }],
    };
    const ride: Attraction = {
      ...coaster,
      history: [
        { date: "2000", changes: [{ path: "parkId", newValue: "q2963655" }, { path: "status", newValue: "operating" }] },
        closed,
        reopened,
      ],
    };
    const places = eventPlaces(ride, parks);
    expect(placeForEvent({ name: ride.name, places }, closed).relocation).toBeUndefined();
    expect(placeForEvent({ name: ride.name, places }, closed).parkName).toBe("Chimelong Paradise");
  });
});

describe("relocation lead", () => {
  it("names the destination without repeating a relocation phrase", () => {
    expect(relocationLead("Closed at Chimelong Paradise for relocation", "VGP Universal Kingdom"))
      .toBe("Closed at Chimelong Paradise for relocation to");
    expect(relocationLead("Removed.", "VGP Universal Kingdom")).toBe("Closed to be relocated to");
    expect(relocationLead("Sold and removed from Rafaela Padilla", "Six Flags México"))
      .toBe("Sold and removed from Rafaela Padilla. Relocated to");
    expect(relocationLead("Relocated to VGP Universal Kingdom", "VGP Universal Kingdom")).toBeUndefined();
    expect(relocationLead(undefined, "VGP Universal Kingdom")).toBe("Closed to be relocated to");
  });
});

it("does not describe a later park appearance after touring as a direct relocation", () => {
  const closure = closureOf(coaster);
  const history = [
    closure,
    { date: "2026", title: "Back on tour", outsidePark: true },
    { date: "2027", changes: [{ path: "parkId", newValue: "other" }] },
  ];
  expect(relocationDestinationId(history, closure, "original")).toBeUndefined();
});
