import { beforeEach, describe, expect, it, vi } from "vitest";
import { ContentConflictError } from "../core/backend";
import { GitHubBackend } from "./github";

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
