import { describe, expect, it } from "vitest";
import type { StudioState } from "./app";
import { MemoryBackend } from "./backends/memory";
import type { RepositoryEntry } from "./core/repository";
import { nearbyParks, photoChangeSet, photoTargets, type PhotoContribution } from "./photos";
import license from "../content/licenses/cc-by-4-0.json";

const park: RepositoryEntry = {
  collection: "parks",
  path: "src/content/parks/test.json",
  data: {
    id: "shared-id",
    slug: "test",
    name: "Test Park",
    status: "operating",
    address: { locality: "Wavre", countryCode: "BE" },
    geo: { lat: 50.7, lng: 4.6 },
  },
};
const ride: RepositoryEntry = {
  collection: "attractions",
  path: "src/content/attractions/ride.json",
  data: {
    id: "shared-id",
    slug: "ride",
    name: "Test Ride",
    parkId: "shared-id",
    status: "operating",
    imageIds: ["existing"],
    primaryImageId: "existing",
  },
};
const entries: RepositoryEntry[] = [
  park,
  ride,
  { collection: "licenses", path: "src/content/licenses/cc-by-4-0.json", data: license },
  {
    collection: "images",
    path: "src/content/images/existing.json",
    data: {
      id: "existing",
      path: "/uploads/existing.jpg",
      licenseId: license.id,
      attribution: "Existing photographer",
    },
  },
];
async function state(extraEntries: RepositoryEntry[] = []): Promise<StudioState> {
  const allEntries = entries.concat(extraEntries);
  const backend = new MemoryBackend({
    ...Object.fromEntries(allEntries.map((entry) => [entry.path, JSON.stringify(entry.data)])),
    "public/uploads/existing.jpg": "bytes",
  });
  const snapshot = await backend.connect();
  return { backend, ...snapshot, entries: allEntries };
}
function photo(id: string): PhotoContribution {
  return {
    id,
    file: new Blob(["jpeg"], { type: "image/jpeg" }),
    parkId: "shared-id",
    targetKey: "attractions:shared-id",
    description: "Ride photo",
  };
}

describe("photo contributions", () => {
  const profile = {
    id: "github-123",
    name: "Photographer",
    url: "https://github.com/photographer",
  };
  const profilePath = "src/content/contributors/github-123.json";

  it("creates a first-time contributor and their photos in one transaction", async () => {
    const repository = await state();
    const changes = await photoChangeSet(
      repository,
      [photo("one"), photo("two")],
      profile,
      license.id,
    );
    expect(changes.changes.filter((change) => change.path === profilePath)).toHaveLength(1);
    await repository.backend.commit(changes);
    const read = async (path: string) =>
      JSON.parse(new TextDecoder().decode((await repository.backend.read(path)).data));
    expect(await read(profilePath)).toEqual(profile);
    for (const id of ["one", "two"]) {
      const saved = await read(`src/content/images/${id}.json`);
      expect(saved.contributorId).toBe(profile.id);
      expect(saved.attribution).toBeUndefined();
      expect(saved.attributionUrl).toBeUndefined();
    }
  });

  it("references an existing profile without overwriting its details", async () => {
    const currentProfile = { ...profile, name: "Custom name", url: "https://photos.example" };
    const repository = await state([
      { collection: "contributors", path: profilePath, data: currentProfile },
    ]);
    const changes = await photoChangeSet(repository, [photo("one")], profile, license.id);
    expect(changes.changes.some((change) => change.path === profilePath)).toBe(false);
    await repository.backend.commit(changes);
    expect(
      JSON.parse(new TextDecoder().decode((await repository.backend.read(profilePath)).data)),
    ).toEqual(currentProfile);
  });

  it("does not create a contributor when the photo batch is invalid", async () => {
    const repository = await state();
    await expect(photoChangeSet(repository, [photo("one")], profile, "missing")).rejects.toThrow(
      "Unknown licenses",
    );
    expect(await repository.backend.list("src/content/contributors/")).toEqual([]);
  });

  it("saves a batch atomically to the correct collection, preserving existing images and primary", async () => {
    const repository = await state();
    const changes = await photoChangeSet(
      repository,
      [photo("one"), photo("two")],
      "Photographer",
      license.id,
    );
    expect(changes.changes).toHaveLength(5);
    expect(changes.changes.filter((change) => change.path === ride.path)).toHaveLength(1);
    expect(changes.changes.some((change) => change.path === park.path)).toBe(false);
    await repository.backend.commit(changes);
    const saved = JSON.parse(
      new TextDecoder().decode((await repository.backend.read(ride.path)).data),
    );
    expect(saved.imageIds).toEqual(["existing", "one", "two"]);
    expect(saved.primaryImageId).toBe("existing");
    expect(ride.data.imageIds).toEqual(["existing"]);
    const image = JSON.parse(
      new TextDecoder().decode((await repository.backend.read("src/content/images/one.json")).data),
    );
    expect(image).toMatchObject({
      attribution: "Photographer",
      licenseId: license.id,
      draft: false,
    });
  });

  it("rejects a subject from another park and an invalid license before writing", async () => {
    const repository = await state();
    await expect(
      photoChangeSet(repository, [{ ...photo("one"), parkId: "other" }], "Me", license.id),
    ).rejects.toThrow("Choose a park");
    await expect(
      photoChangeSet(repository, [photo("one")], "Me", "missing-license"),
    ).rejects.toThrow("Unknown licenses");
    expect((await repository.backend.connect()).revision).toBe(repository.revision);
  });

  it("does not overwrite external edits or duplicate images when retrying a stale batch", async () => {
    const repository = await state();
    const changes = await photoChangeSet(repository, [photo("one")], "Me", license.id);
    await repository.backend.commit(changes);
    await expect(repository.backend.commit(changes)).rejects.toThrow("Repository contents changed");
    expect(await repository.backend.list("src/content/images/")).toHaveLength(2);
  });

  it("validates gallery capacity before writing a batch", async () => {
    const repository = await state();
    repository.entries = repository.entries.map((entry) =>
      entry === ride
        ? { ...ride, data: { ...ride.data, imageIds: Array(50).fill("existing") } }
        : entry,
    );
    await expect(photoChangeSet(repository, [photo("one")], "Me", license.id)).rejects.toThrow(
      "imageIds",
    );
  });

  it("ranks nearby parks and excludes distant parks or missing coordinates", () => {
    const near = { ...park, data: { ...park.data, id: "near", geo: { lat: 50.701, lng: 4.6 } } };
    const far = { ...park, data: { ...park.data, id: "far", geo: { lat: 40, lng: 4.6 } } };
    const noGeo = { ...park, data: { ...park.data, id: "no-geo", geo: undefined } };
    expect(
      nearbyParks([near, far, noGeo, park], { lat: 50.7, lng: 4.6 }).map(
        ({ entry }) => entry.data.id,
      ),
    ).toEqual(["shared-id", "near"]);
  });

  it("includes only supported subjects belonging to the selected park", () => {
    const restaurant: RepositoryEntry = {
      collection: "restaurants",
      path: "restaurant.json",
      data: { id: "restaurant", parkId: "shared-id" },
    };
    const otherRide = { ...ride, data: { ...ride.data, parkId: "elsewhere" } };
    expect(photoTargets([...entries, restaurant, otherRide], "shared-id")).toEqual([
      park,
      ride,
      restaurant,
    ]);
  });
});
