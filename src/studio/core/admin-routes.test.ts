import { describe, expect, it } from "vitest";
import { adminPathForEntry, resolveAdminRoute } from "./admin-routes";
import type { RepositoryEntry } from "./repository";

const park: RepositoryEntry = {
  collection: "parks",
  path: "src/content/parks/walibi-belgium.json",
  data: { id: "q489313", slug: "walibi-belgium", name: "Walibi Belgium" },
};
const ride: RepositoryEntry = {
  collection: "attractions",
  path: "src/content/attractions/pulsar.json",
  data: {
    id: "pulsar",
    slug: "pulsar",
    name: "Pulsar",
    parkId: "q489313",
  },
};
const entries = [park, ride];

describe("admin routes", () => {
  it("resolves a park route", () => {
    expect(resolveAdminRoute("/admin/parks/walibi-belgium", entries)).toEqual({
      collection: "parks",
      entry: park,
    });
  });

  it("resolves a ride within its park", () => {
    expect(resolveAdminRoute("/admin/parks/walibi-belgium/rides/pulsar", entries)).toEqual({
      collection: "attractions",
      entry: ride,
    });
    expect(resolveAdminRoute("/admin/parks/another-park/rides/pulsar", entries)).toBeUndefined();
  });

  it("builds canonical entry paths", () => {
    expect(adminPathForEntry(park, entries)).toBe("/admin/parks/walibi-belgium");
    expect(adminPathForEntry(ride, entries)).toBe("/admin/parks/walibi-belgium/rides/pulsar");
  });
});
