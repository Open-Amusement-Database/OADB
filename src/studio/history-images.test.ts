import { expect, it } from "vitest";
import { collections } from "./core/collections";
import { inboundReferences, validateRepository, type RepositoryEntry } from "./core/repository";

it("round-trips installation photos and validates image links in attraction and station history", () => {
  const event = { date: "1999", title: "Original installation", imageIds: ["historic-photo"] };
  const ride: RepositoryEntry = {
    collection: "attractions",
    path: "src/content/attractions/ride.json",
    data: {
      id: "ride",
      slug: "ride",
      name: "Ride",
      parkId: "park",
      draft: false,
      status: "operating",
      history: [event],
      stations: [{ name: "Station", history: [event] }],
    },
  };
  expect(collections.attractions.schema.parse(ride.data)).toMatchObject({
    history: [event],
    stations: [{ name: "Station", history: [event] }],
  });
  const fields = ["history.*.imageIds.*", "stations.*.history.*.imageIds.*"];
  expect(
    validateRepository([ride])
      .filter((issue) => issue.field?.includes("imageIds"))
      .map((issue) => issue.field)
      .sort(),
  ).toEqual(fields);
  expect(
    inboundReferences([ride], "images", "historic-photo")
      .map((reference) => reference.field)
      .sort(),
  ).toEqual(fields);
});
