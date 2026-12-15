import { describe, expect, it, vi } from "vitest";
import type { StudioState } from "./app";
import { FieldGitHubBackend } from "./backends/github";
import { validateRepository } from "./core/repository";
import { buildFieldCatalog, fieldEntries } from "./field-catalog";
import { anchorReferencedRecords, prepareFieldPhotos } from "./field-save";
import { photoChangeSet } from "./photos";
import type { RepositoryEntry } from "./core/repository";

const liveRide = {
  id: "ride",
  slug: "ride",
  name: "Ride",
  parkId: "park",
  status: "operating",
  description: "Keep this",
  imageIds: ["existing"],
  primaryImageId: "existing",
  manufacturerIds: ["maker"],
  enclosingParkRegionId: "region",
  eventIds: ["event"],
  overlays: [{ name: "Holiday", runs: [{
    label: "2026", eventId: "event", eventRunId: "holiday-26", status: "confirmed",
    sources: [{ name: "Programme" }],
  }] }],
  sources: [{ name: "Park notes", imageId: "source-photo" }],
  history: [
    {
      date: "2020-01-01",
      title: "Opened",
      changes: [{ path: "name", oldValue: "Old name", newValue: "Ride" }],
    },
  ],
};

function catalogState(): StudioState {
  const entries = fieldEntries(
    buildFieldCatalog({
      parks: [
        {
          id: "park-file",
          data: {
            id: "park",
            name: "Park",
            status: "operating",
            address: { countryCode: "BE", full: "Wavre" },
            geo: { lat: 50.7, lng: 4.6 },
          },
        },
      ],
      attractions: [
        {
          id: "ride-file",
          data: { id: "ride", name: "Ride", parkId: "park", status: "operating" },
        },
      ],
      restaurants: [],
      shops: [],
      licenses: [
        {
          id: "cc-by-4-0",
          data: {
            id: "cc-by-4-0",
            name: "CC BY 4.0",
            shortName: "CC BY 4.0",
            canonicalUrl: "https://creativecommons.org/licenses/by/4.0/",
          },
        },
      ],
    }),
  );
  return {
    backend: new FieldGitHubBackend("owner", "repo"),
    revision: "",
    files: [],
    entries,
  };
}

describe("field saves", () => {
  it("anchors references that are not in the deployed catalog", () => {
    const subject: RepositoryEntry = {
      collection: "attractions",
      path: "src/content/attractions/ride-file.json",
      data: liveRide,
    };
    const entries = [subject];
    anchorReferencedRecords(entries, subject);
    const issues = validateRepository(entries).filter((issue) => issue.path === subject.path);
    expect(issues).toEqual([]);
    expect(entries.map((entry) => `${entry.collection}:${entry.data.id}`)).toEqual(
      expect.arrayContaining([
        "images:existing",
        "images:source-photo",
        "organizations:maker",
        "parkRegions:region",
        "events:event",
      ]),
    );
    expect(entries.find((entry) => entry.data.id === "event")?.data.parkIds).toEqual(["park"]);
    expect(entries.find((entry) => entry.data.id === "region")?.data.parkId).toBe("park");
  });

  it("patches the live subject and commits without downloading the repository", async () => {
    const state = catalogState();
    Object.assign(state.backend, { token: "token" });
    const encoded = btoa(JSON.stringify(liveRide));
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ object: { sha: "head-1" } }))
      .mockResolvedValueOnce(
        Response.json({
          type: "file",
          sha: "blob-1",
          size: encoded.length,
          encoding: "base64",
          content: encoded,
        }),
      )
      .mockResolvedValueOnce(
        Response.json({ data: { createCommitOnBranch: { commit: { oid: "head-2" } } } }),
      );
    vi.stubGlobal("fetch", fetchMock);

    await prepareFieldPhotos(state, [
      {
        id: "photo-one",
        file: new Blob(["jpeg"], { type: "image/jpeg" }),
        parkId: "park",
        targetKey: "attractions:ride",
        description: "Ride photo",
      },
    ]);
    const changes = await photoChangeSet(
      state,
      [
        {
          id: "photo-one",
          file: new Blob(["jpeg"], { type: "image/jpeg" }),
          parkId: "park",
          targetKey: "attractions:ride",
          description: "Ride photo",
        },
      ],
      "Photographer",
      "cc-by-4-0",
    );
    await state.backend.commit(changes);

    const attraction = changes.changes.find(
      (change) => change.path === "src/content/attractions/ride-file.json",
    );
    expect(attraction?.action).toBe("write");
    if (attraction?.action !== "write") throw new Error("Expected an attraction write.");
    expect(JSON.parse(new TextDecoder().decode(attraction.data))).toMatchObject({
      description: "Keep this",
      imageIds: ["existing", "photo-one"],
      primaryImageId: "existing",
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain("/git/ref/heads/main");
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain(
      "/contents/src/content/attractions/ride-file.json",
    );
    const mutation = JSON.parse(String((fetchMock.mock.calls[2]?.[1] as RequestInit).body));
    expect(mutation.query).toContain("createCommitOnBranch");
    expect(mutation.query).not.toContain("object(oid:");
    expect(mutation.variables.input.expectedHeadOid).toBe("head-1");
  });
});
