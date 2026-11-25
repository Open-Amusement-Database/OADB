import { beforeEach, describe, expect, it, vi } from "vitest";
import { ContentConflictError } from "../core/backend";
import { FieldGitHubBackend, GitHubBackend } from "./github";

describe("GitHubBackend", () => {
  beforeEach(() => {
    vi.stubGlobal("sessionStorage", {
      getItem: vi.fn(() => "token"),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    });
  });

  it("loads the head and recursive tree", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ object: { sha: "head-1" } }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            tree: [{ path: "src/content/parks/a.json", type: "blob", sha: "blob-1", size: 12 }],
          }),
          { status: 200 },
        ),
      );
    vi.stubGlobal("fetch", fetchMock);
    const snapshot = await new GitHubBackend("owner", "repo").connect();
    expect(snapshot.revision).toBe("head-1");
    expect(snapshot.files[0]?.revision).toBe("blob-1");
  });

  it("reads the signed-in account using the connected token", async () => {
    const backend = new GitHubBackend();
    Object.assign(backend, { token: "account-token" });
    const user = { id: 123, login: "photographer", html_url: "https://github.com/photographer" };
    const fetchMock = vi.fn(async () => Response.json(user));
    vi.stubGlobal("fetch", fetchMock);
    expect(await backend.currentUser()).toEqual(user);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.github.com/user",
      expect.objectContaining({
        headers: expect.objectContaining({ authorization: "Bearer account-token" }),
      }),
    );
  });

  it("sends one atomic createCommitOnBranch mutation", async () => {
    const backend = new GitHubBackend("owner", "repo");
    Object.assign(backend as object, {
      token: "token",
      head: "head-1",
      files: new Map([
        [
          "src/content/parks/a.json",
          { path: "src/content/parks/a.json", revision: "blob-1", size: 2 },
        ],
      ]),
    });
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ data: { createCommitOnBranch: { commit: { oid: "head-2" } } } }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ object: { sha: "head-2" } }), { status: 200 }),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ tree: [] }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await backend.commit({
      message: "Update park",
      baseRevision: "head-1",
      changes: [
        {
          action: "write",
          path: "src/content/parks/a.json",
          data: new TextEncoder().encode("{}"),
          expectedRevision: "blob-1",
        },
      ],
    });
    const body = JSON.parse(String((fetchMock.mock.calls[0]?.[1] as RequestInit).body));
    expect(body.variables.input.expectedHeadOid).toBe("head-1");
    expect(body.variables.input.fileChanges.additions).toHaveLength(1);
  });

  it("shares the content download across concurrent repository reads", async () => {
    const backend = new GitHubBackend("owner", "repo");
    Object.assign(backend, {
      token: "token",
      files: new Map([
        ["src/content/parks/a.json", { path: "src/content/parks/a.json", revision: "a", size: 2 }],
        ["src/content/parks/b.json", { path: "src/content/parks/b.json", revision: "b", size: 2 }],
      ]),
    });
    const fetchMock = vi.fn(async () =>
      Response.json({
        data: {
          repository: {
            b0: { text: '{"id":"a"}' },
            b1: { text: '{"id":"b"}' },
          },
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const results = await Promise.all([
      backend.read("src/content/parks/a.json"),
      backend.read("src/content/parks/b.json"),
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(results.map((result) => JSON.parse(new TextDecoder().decode(result.data)).id)).toEqual([
      "a",
      "b",
    ]);
  });

  it("allows retrying the shared content download after a failed request", async () => {
    const backend = new GitHubBackend("owner", "repo");
    Object.assign(backend, {
      token: "token",
      files: new Map([
        ["src/content/parks/a.json", { path: "src/content/parks/a.json", revision: "a", size: 2 }],
      ]),
    });
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("Network failed"))
      .mockResolvedValueOnce(Response.json({ data: { repository: { b0: { text: "{}" } } } }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(backend.read("src/content/parks/a.json")).rejects.toThrow("Network failed");
    await expect(backend.read("src/content/parks/a.json")).resolves.toMatchObject({
      revision: "a",
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("reads one content file without the tree or the content query", async () => {
    const backend = new GitHubBackend("owner", "repo");
    Object.assign(backend, { token: "token" });
    const fetchMock = vi.fn(async (url: string) => {
      if (String(url).endsWith("/missing.json?ref=main"))
        return new Response("missing", { status: 404 });
      return Response.json({
        type: "file",
        sha: "blob-9",
        size: 2,
        content: btoa("{}"),
      });
    });
    vi.stubGlobal("fetch", fetchMock);
    await expect(backend.readPath("src/content/parks/missing.json")).resolves.toBeUndefined();
    await expect(backend.readPath("src/content/parks/a.json")).resolves.toMatchObject({
      revision: "blob-9",
    });
    expect(fetchMock.mock.calls.map((call) => String(call[0]))).toEqual([
      "https://api.github.com/repos/owner/repo/contents/src/content/parks/missing.json?ref=main",
      "https://api.github.com/repos/owner/repo/contents/src/content/parks/a.json?ref=main",
    ]);
  });

  it("can commit the prepared files without reloading the repository", async () => {
    const backend = new FieldGitHubBackend("owner", "repo");
    Object.assign(backend, {
      token: "token",
      head: "head-1",
      files: new Map([
        [
          "src/content/parks/a.json",
          { path: "src/content/parks/a.json", revision: "blob-1", size: 2 },
        ],
      ]),
    });
    const fetchMock = vi.fn(async (_url: RequestInfo | URL) =>
      Response.json({ data: { createCommitOnBranch: { commit: { oid: "head-2" } } } }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const result = await backend.commit({
      message: "Update park",
      baseRevision: "head-1",
      changes: [
        {
          action: "write",
          path: "src/content/parks/a.json",
          data: new TextEncoder().encode("{}"),
          expectedRevision: "blob-1",
        },
      ],
    });
    expect(result.revision).toBe("head-2");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe("https://api.github.com/graphql");
  });

  it("rejects stale heads before writing", async () => {
    const backend = new GitHubBackend();
    Object.assign(backend as object, { token: "token", head: "new-head", files: new Map() });
    await expect(
      backend.commit({
        message: "Save",
        baseRevision: "old-head",
        changes: [
          { action: "write", path: "a.json", data: new Uint8Array(), expectedRevision: null },
        ],
      }),
    ).rejects.toBeInstanceOf(ContentConflictError);
  });
});
