import { describe, expect, it } from "vitest";
import { MemoryBackend } from "./backends/memory";
import type { RepositoryEntry } from "./core/repository";
import { missingParkLocations, saveAttractionLocations } from "./park-locations";

function ride(id: string, extra: Record<string, unknown> = {}): RepositoryEntry {
  return {
    collection: "attractions",
    path: `src/content/attractions/${id}.json`,
    data: {
      id,
      slug: id,
      name: id,
      parkId: "park",
      status: "operating",
      draft: true,
      ...extra,
    },
  };
}
async function setup(entries: RepositoryEntry[]) {
  const backend = new MemoryBackend(
    Object.fromEntries(entries.map((entry) => [entry.path, JSON.stringify(entry.data)])),
  );
  return { backend, entries, ...(await backend.connect()) };
}

describe("park location workflow", () => {
  it("queues only missing main locations in the chosen park, including drafts", () => {
    const entries = [
      ride("Zulu"),
      ride("Alpha", { entranceLocation: { lat: 1, lng: 2 } }),
      ride("Mapped", { location: { lat: 0, lng: 0 } }),
      ride("Elsewhere", { parkId: "other" }),
    ];
    expect(missingParkLocations(entries, "park").map((entry) => entry.data.id)).toEqual([
      "Alpha",
      "Zulu",
    ]);
    expect(missingParkLocations(entries, "empty")).toEqual([]);
  });

  it("saves successive attractions, preserving other data and existing optional locations", async () => {
    const first = ride("first", { entranceLocation: { lat: 1, lng: 2 }, description: "Keep this" });
    const second = ride("second");
    const state = await setup([first, second]);
    await saveAttractionLocations(state, first, { ...first.data, location: { lat: 52, lng: 4 } });
    await saveAttractionLocations(state, second, {
      location: { lat: 51, lng: 3 },
      exitLocation: { lat: 51.1, lng: 3.1 },
    });
    expect(missingParkLocations(state.entries, "park")).toEqual([]);
    expect(
      JSON.parse(new TextDecoder().decode((await state.backend.read(first.path)).data)),
    ).toEqual(first.data);
    expect(first.data).toMatchObject({
      description: "Keep this",
      draft: true,
      entranceLocation: { lat: 1, lng: 2 },
    });
    expect(second.data.exitLocation).toEqual({ lat: 51.1, lng: 3.1 });
  });

  it("requires a valid main location before committing", async () => {
    const entry = ride("first");
    const state = await setup([entry]);
    await expect(
      saveAttractionLocations(state, entry, { entranceLocation: { lat: 1, lng: 2 } }),
    ).rejects.toThrow("Place the attraction");
    await expect(
      saveAttractionLocations(state, entry, {
        location: { lat: 1, lng: 2 },
        exitLocation: { lat: 100, lng: 2 },
      }),
    ).rejects.toThrow();
    expect((await state.backend.connect()).revision).toBe(state.revision);
    expect(entry.data.location).toBeUndefined();
  });

  it("does not advance local state or overwrite an external change after a conflict", async () => {
    const entry = ride("first");
    const state = await setup([entry]);
    const external = { ...entry.data, name: "Changed elsewhere" };
    await state.backend.commit({
      message: "External edit",
      baseRevision: state.revision,
      changes: [
        {
          action: "write",
          path: entry.path,
          expectedRevision: state.files[0].revision,
          data: new TextEncoder().encode(JSON.stringify(external)),
        },
      ],
    });
    await expect(
      saveAttractionLocations(state, entry, { location: { lat: 1, lng: 2 } }),
    ).rejects.toThrow("changed");
    expect(entry.data.location).toBeUndefined();
    expect(missingParkLocations(state.entries, "park")).toHaveLength(1);
    expect(
      JSON.parse(new TextDecoder().decode((await state.backend.read(entry.path)).data)),
    ).toEqual(external);
  });
});
