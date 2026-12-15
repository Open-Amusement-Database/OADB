import { expect, it, vi } from "vitest";
import type { Octokit } from "@octokit/rest";
import jpeg from "jpeg-js";
import { readFileSync } from "node:fs";
import { publishSuggestion } from "./publish";
import { suggestion } from "./model";

const path = "src/content/attractions/efteling-ravenring.json";
const record = JSON.parse(readFileSync(path, "utf8"));
const contributor = { id: "private-identity-id", credit: "Park Visitor" };
const input = suggestion.parse({
  draftId: "a8b5cc3b-eb7a-406e-8938-01380622df14",
  collection: "attractions",
  file: "efteling-ravenring",
  subjectId: record.id,
  name: { from: record.name, to: "Proposed name" },
  evidence: "The name on the sign.",
  photoCaptions: ["Entrance sign"],
  ownsPhotos: true,
});
const missing = Object.assign(new Error("Missing"), { status: 404 });
function github() {
  const git = {
    getRef: vi.fn().mockRejectedValue(missing),
    createBlob: vi.fn().mockResolvedValue({ data: { sha: "jpeg" } }),
    createTree: vi.fn().mockResolvedValue({ data: { sha: "tree" } }),
    createCommit: vi
      .fn()
      .mockImplementation(async ({ message }) => ({ data: { sha: "commit", message } })),
    createRef: vi.fn(),
    updateRef: vi.fn(),
    getCommit: vi.fn(),
  };
  const repos = {
    getCommit: vi
      .fn()
      .mockResolvedValue({ data: { sha: "base", commit: { tree: { sha: "base-tree" } } } }),
    getContent: vi.fn().mockImplementation(async (req) => {
      if (req.path !== path) throw missing;
      return {
        data: { type: "file", content: Buffer.from(JSON.stringify(record)).toString("base64") },
      };
    }),
  };
  const pulls = {
    list: vi.fn().mockResolvedValue({ data: [] }),
    get: vi.fn(),
    update: vi.fn(),
    create: vi.fn().mockResolvedValue({ data: { html_url: "pr-url" } }),
  };
  return { git, repos, pulls, api: { rest: { git, repos, pulls } } as unknown as Octokit };
}
const image = jpeg.encode({ width: 1, height: 1, data: Buffer.from([0, 0, 0, 255]) }).data;
it("opens a draft PR for a written suggestion without changing the subject", async () => {
  const { git, pulls, api } = github();
  const change = "Add the opening date from the park guide.";
  const written = { ...input, change, name: undefined, photoCaptions: [], ownsPhotos: false };
  expect(suggestion.safeParse({ ...written, evidence: "" }).success).toBe(false);
  expect(suggestion.safeParse({ ...written, change: "   " }).success).toBe(false);
  await publishSuggestion(api, contributor, suggestion.parse(written), []);
  const { tree } = git.createTree.mock.calls[0][0];
  const note = tree.find((file: { path: string }) => file.path.startsWith(".contributions/"));
  expect(JSON.parse(note.content)).toEqual({ path, change, evidence: input.evidence });
  expect(tree).not.toContainEqual(expect.objectContaining({ path }));
  expect(pulls.create).toHaveBeenCalledWith(
    expect.objectContaining({ draft: true, body: expect.stringContaining(change) }),
  );
});

it("includes written feedback alongside structured edits without a separate note", async () => {
  const { git, pulls, api } = github();
  const change = "Check the opening date.";
  await publishSuggestion(api, contributor, { ...input, change }, [image]);
  const { tree } = git.createTree.mock.calls[0][0];
  expect(tree).toHaveLength(3);
  expect(tree).toContainEqual(expect.objectContaining({ path }));
  expect(pulls.create).toHaveBeenCalledWith(
    expect.objectContaining({ draft: true, body: expect.stringContaining(change) }),
  );
});

it("prepares reviewed dataset files in one commit and recovers the same PR after a partial failure", async () => {
  const { git, pulls, api } = github();
  pulls.create.mockRejectedValueOnce(new Error("temporarily unavailable"));
  await expect(publishSuggestion(api, contributor, input, [image])).rejects.toThrow(
    "temporarily unavailable",
  );
  expect(git.createTree).toHaveBeenCalledOnce();
  const { tree, base_tree } = git.createTree.mock.calls[0][0];
  expect(base_tree).toBe("base-tree");
  expect(tree).toHaveLength(3);
  const photo = JSON.parse(
    tree.find((f: { path: string }) => f.path.startsWith("src/content/images/")).content,
  );
  expect(photo).toMatchObject({ licenseId: "cc-by-4-0", description: "Entrance sign" });
  expect(JSON.parse(tree.find((f: { path: string }) => f.path === path).content)).toEqual({
    ...record,
    name: "Proposed name",
    imageIds: [...(record.imageIds ?? []), photo.id],
  });
  expect(JSON.stringify(tree)).not.toContain("private-identity-id");
  expect(git.createRef.mock.calls[0][0].ref).toMatch(/^refs\/heads\/contributions\//);
  const message = git.createCommit.mock.calls[0][0].message;
  expect(message).toContain("Park Visitor");
  expect(message).toContain("The name on the sign.");
  git.getRef.mockResolvedValue({ data: { object: { sha: "commit" } } });
  git.getCommit.mockResolvedValue({ data: { sha: "commit", message } });
  expect((await publishSuggestion(api, contributor, input, [image])).html_url).toBe("pr-url");
  expect(git.createCommit).toHaveBeenCalledOnce();
  pulls.list.mockResolvedValue({ data: [{ html_url: "pr-url" }] });
  await publishSuggestion(api, contributor, input, [image]);
  expect(pulls.create).toHaveBeenCalledTimes(2);
});
it("rejects a stale change and invalid images before publishing a branch", async () => {
  const { git, api } = github();
  await expect(
    publishSuggestion(api, contributor, { ...input, name: { from: "Old name", to: "New name" } }, [
      image,
    ]),
  ).rejects.toThrow("changed since");
  await expect(
    publishSuggestion(api, contributor, input, [Buffer.from("invalid")]),
  ).rejects.toThrow("JPEG");
  expect(git.createRef).not.toHaveBeenCalled();
});
it("requires explicit photo permission and restricts the target file", () => {
  expect(suggestion.safeParse({ ...input, ownsPhotos: false }).success).toBe(false);
  expect(suggestion.safeParse({ ...input, file: "../licenses/license" }).success).toBe(false);
});

it("publishes all ride pins together and rejects stale or misplaced edits", async () => {
  const { git, api, pulls } = github();
  const pins = {
    pin: { from: record.entranceLocation ?? null, to: { lat: 51, lng: 4 } },
    ridePin: { from: record.location ?? null, to: { lat: 51.1, lng: 4.1 } },
    exitPin: { from: record.exitLocation ?? null, to: { lat: 51.2, lng: 4.2 } },
  };
  const proposal = suggestion.parse({ ...input, ...pins, name: undefined, photoCaptions: [] });
  expect(suggestion.safeParse({ ...proposal, collection: "parks" }).success).toBe(false);
  expect(suggestion.safeParse({ ...proposal, evidence: "" }).success).toBe(false);
  await expect(
    publishSuggestion(
      api,
      contributor,
      { ...proposal, exitPin: { ...pins.exitPin, from: { lat: 0, lng: 0 } } },
      [],
    ),
  ).rejects.toThrow("pin has changed");
  expect(git.createTree).not.toHaveBeenCalled();
  await publishSuggestion(api, contributor, proposal, []);
  const file = git.createTree.mock.calls[0][0].tree.find(
    (item: { path: string }) => item.path === path,
  );
  expect(JSON.parse(file.content)).toMatchObject({
    location: pins.ridePin.to,
    entranceLocation: pins.pin.to,
    exitLocation: pins.exitPin.to,
  });
  expect(pulls.create.mock.calls[0][0].body).toContain("Exit location");
});

it("adds a verified manufacturer without replacing other manufacturers", async () => {
  const { repos, git, api } = github();
  const data = (record: unknown) => ({
    data: { type: "file", content: Buffer.from(JSON.stringify(record)).toString("base64") },
  });
  const org = { id: "new-company", name: "New Company" };
  const edit = suggestion.parse({
    ...input,
    name: undefined,
    photoCaptions: [],
    manufacturer: { id: org.id, file: "company-file" },
  });
  repos.getContent
    .mockResolvedValueOnce(data(record))
    .mockResolvedValueOnce(data({ ...org, id: "unrelated" }));
  await expect(publishSuggestion(api, contributor, edit, [])).rejects.toThrow(
    "Manufacturer unavailable",
  );
  repos.getContent.mockResolvedValueOnce(data(record)).mockResolvedValueOnce(data(org));
  await publishSuggestion(api, contributor, edit, []);
  const file = git.createTree.mock.calls[0][0].tree.find(
    (item: { path: string }) => item.path === path,
  );
  expect(JSON.parse(file.content).manufacturerIds).toEqual(["vekoma", "new-company"]);
});

it("publishes reviewed height changes, preserves the original text and rejects stale values", async () => {
  const { api, git, pulls } = github();
  const edit = suggestion.parse({
    ...input,
    name: undefined,
    photoCaptions: [],
    minimumHeight: { from: 90, to: 100 },
    originalText: "Minimum height is now 100 cm.",
  });
  await expect(
    publishSuggestion(api, contributor, { ...edit, minimumHeight: { from: null, to: 100 } }, []),
  ).rejects.toThrow("height has changed");
  await publishSuggestion(api, contributor, edit, []);
  const file = git.createTree.mock.calls[0][0].tree.find(
    (item: { path: string }) => item.path === path,
  );
  expect(JSON.parse(file.content).heightRestrictionCm).toEqual({ min: 100, minUnaccompanied: 120 });
  expect(pulls.create.mock.calls[0][0].body).toContain(edit.originalText);
  expect(pulls.create.mock.calls[0][0].draft).toBe(false);
});

const batch = { key: "a".repeat(32), number: 42, parkId: record.parkId, parkName: "Efteling" };
const media = suggestion.parse({ ...input, name: undefined });
const open = {
  head: {
    ref: "contributions/" + batch.key,
    repo: { full_name: "Open-Amusement-Database/OADB" },
    sha: "base",
  },
  base: { ref: "main" },
  title: "Python · Add entrance",
  body: "First evidence",
  number: 42,
  state: "open",
  html_url: "existing-url",
};

it("appends to the PR snapshot and recovers a failed summary update without re-uploading", async () => {
  const { api, git, repos, pulls } = github();
  pulls.get.mockResolvedValue({ data: open });
  pulls.update.mockRejectedValueOnce(new Error("network"));
  const previous = { ...record, imageIds: ["prior-photo"] };
  repos.getContent.mockResolvedValueOnce({
    data: { type: "file", content: Buffer.from(JSON.stringify(previous)).toString("base64") },
  });
  await expect(publishSuggestion(api, contributor, media, [image], batch)).rejects.toThrow(
    "network",
  );
  expect(repos.getCommit).toHaveBeenCalledWith(expect.objectContaining({ ref: "base" }));
  const file = git.createTree.mock.calls[0][0].tree.find(
    (item: { path: string }) => item.path === path,
  );
  expect(JSON.parse(file.content).imageIds).toEqual([
    "prior-photo",
    expect.stringMatching(/^photo-/),
  ]);
  expect(git.createCommit.mock.calls[0][0].parents).toEqual(["base"]);
  expect(git.updateRef).toHaveBeenCalledWith(
    expect.objectContaining({
      ref: "heads/" + open.head.ref,
      force: false,
      sha: "commit",
    }),
  );
  const message = git.createCommit.mock.calls[0][0].message;
  const pushed = { ...open, head: { ...open.head, sha: "commit" } };
  pulls.get.mockResolvedValue({ data: pushed });
  repos.getCommit.mockResolvedValue({ data: { sha: "commit", commit: { message } } });
  expect((await publishSuggestion(api, contributor, media, [image], batch)).number).toBe(42);
  const { body, title } = pulls.update.mock.calls[1][0];
  expect(title).toContain("Efteling");
  for (const text of [
    "First evidence",
    "Python",
    "Ravenring",
    open.head.ref,
    "Entrance sign",
    input.evidence,
  ])
    expect(body).toContain(text);
  pulls.get.mockResolvedValue({ data: { ...pushed, body } });
  await publishSuggestion(api, contributor, media, [image], batch);
  expect(git.updateRef).toHaveBeenCalledOnce();
  expect(git.createBlob).toHaveBeenCalledOnce();
  expect(pulls.update).toHaveBeenCalledTimes(2);
  expect(pulls.create).not.toHaveBeenCalled();
});

it("never force-pushes over a concurrent update or writes to an unrelated branch or park", async () => {
  const { api, git, pulls } = github();
  pulls.get.mockResolvedValueOnce({ data: { ...open, head: { ...open.head, ref: "main" } } });
  await expect(publishSuggestion(api, contributor, media, [image], batch)).rejects.toThrow(
    "branch",
  );
  pulls.get.mockResolvedValue({ data: open });
  await expect(
    publishSuggestion(api, contributor, media, [image], { ...batch, parkId: "other" }),
  ).rejects.toThrow("different park");
  expect(git.createCommit).not.toHaveBeenCalled();
  git.updateRef.mockRejectedValueOnce(Object.assign(new Error(), { status: 422 }));
  await expect(publishSuggestion(api, contributor, media, [image], batch)).rejects.toThrow(
    "changed",
  );
  expect(pulls.update).not.toHaveBeenCalled();
  expect(pulls.create).not.toHaveBeenCalled();
});

it.each([true, false])(
  "starts a separate PR when the original has closed (merged %s)",
  async (merged) => {
    const { api, git, pulls, repos } = github();
    pulls.get.mockResolvedValue({ data: { ...open, state: "closed", merged } });
    await publishSuggestion(api, contributor, media, [image], batch);
    expect(git.updateRef).not.toHaveBeenCalled();
    expect(repos.getCommit).toHaveBeenCalledWith(expect.objectContaining({ ref: "main" }));
    expect(pulls.create).toHaveBeenCalledOnce();
  },
);

it("starts a fresh PR if a reviewer merges during a photo upload", async () => {
  const { api, git, pulls } = github();
  pulls.get.mockResolvedValueOnce({ data: open }).mockResolvedValueOnce({
    data: { ...open, state: "closed", merged: true },
  });
  await publishSuggestion(api, contributor, media, [image], batch);
  expect(git.updateRef).not.toHaveBeenCalled();
  expect(pulls.update).not.toHaveBeenCalled();
  expect(pulls.create).toHaveBeenCalledOnce();
  expect(pulls.create.mock.calls[0][0].body).not.toContain(open.head.ref);
});

it("attributes GitHub users without writing profile changes through a contribution branch", async () => {
  const { api, git } = github();
  await publishSuggestion(api, { ...contributor, githubId: 123 }, media, [image]);
  const tree = git.createTree.mock.calls[0][0].tree;
  expect(JSON.stringify(tree)).toContain("github-123");
  expect(JSON.stringify(tree)).not.toContain("src/content/contributors/");
  expect(JSON.stringify(tree)).not.toContain(contributor.id);
});

it("commits only Efteling's ordered featured IDs and keeps the contributor's reasoning in the PR", async () => {
  const { api, git, repos, pulls } = github();
  const file = "efteling-q733234";
  const parkPath = "src/content/parks/" + file + ".json";
  const park = JSON.parse(readFileSync(parkPath, "utf8"));
  delete park.featuredAttractionIds; // Reproduce the pre-contribution state after the PR merges.
  const rides = [
    "baron-1898-q18285730",
    "symbolica-q21516609",
    "pagoda-q2200466",
    "indian-water-lilies-q2124296",
    "dreamflight-q1260226",
    "george-and-the-dragon-q1130871",
  ].map((file) => {
    const path = "src/content/attractions/" + file + ".json";
    const { id, name, parkId } = JSON.parse(readFileSync(path, "utf8"));
    return { path, id, name, parkId };
  });
  const featuredAttractionIds = rides.map((r) => r.id);
  const edit = suggestion.parse({
    ...input,
    collection: "parks",
    file,
    subjectId: park.id,
    name: undefined,
    patches: [{ path: "/featuredAttractionIds", from: null, value: featuredAttractionIds }],
    originalText: "Change the featured attractions to these six.",
    evidence: "This is my preference.",
    photoCaptions: [],
    ownsPhotos: false,
  });
  repos.getContent.mockImplementation(async ({ path, ref }) => {
    expect(ref).toBe("base");
    const file = path === parkPath ? Buffer.from(JSON.stringify(park)) : readFileSync(path);
    return { data: { type: "file", content: file.toString("base64") } };
  });
  await expect(
    publishSuggestion(api, contributor, edit, [], undefined, rides.slice(1)),
  ).rejects.toThrow("featured attraction");
  expect(git.createTree).not.toHaveBeenCalled();
  await publishSuggestion(api, contributor, edit, [], undefined, rides);
  const { tree } = git.createTree.mock.calls[0][0];
  expect(tree).toHaveLength(1);
  expect(tree[0].path).toBe(parkPath);
  expect(JSON.parse(tree[0].content)).toEqual({ ...park, featuredAttractionIds });
  const pr = pulls.create.mock.calls[0][0];
  expect(pr.draft).toBe(false);
  expect(pr.body).toContain(edit.originalText);
  expect(pr.body).toContain(edit.evidence);
  expect(pr.body).toContain(
    "Baron 1898, Symbolica, Pagoda, Indian Water-lilies, Droomvlucht, Joris en de Draak",
  );
});

it("checks submitted patch paths, current values, and the final schema before writing", async () => {
  const { api, git } = github();
  const replacement = { path: "/capacity/seatsPerVehicle", from: 2, value: 4 };
  const proposed = {
    ...input,
    name: undefined,
    photoCaptions: [],
    originalText: "Each vehicle has four seats.",
  };
  const submit = (patch: object) =>
    publishSuggestion(api, contributor, suggestion.parse({ ...proposed, patches: [patch] }), []);
  for (const path of [
    "/id",
    "/slug",
    "/draft",
    "/parkId",
    "/history",
    "/__proto__/name",
    "/featuredAttractionIds",
    "/address/locality",
  ]) {
    expect(suggestion.safeParse({ ...proposed, patches: [{ ...replacement, path }] }).success).toBe(
      false,
    );
  }
  expect(suggestion.safeParse({ ...proposed, patches: [replacement, replacement] }).success).toBe(
    false,
  );
  await expect(submit({ ...replacement, from: 3 })).rejects.toThrow("record changed");
  await expect(submit({ ...replacement, value: -1 })).rejects.toThrow("conflicts");
  expect(git.createTree).not.toHaveBeenCalled();
  await submit(replacement);
  const updated = JSON.parse(git.createTree.mock.calls[0][0].tree[0].content);
  expect(updated).toEqual({ ...record, capacity: { ...record.capacity, seatsPerVehicle: 4 } });
});
