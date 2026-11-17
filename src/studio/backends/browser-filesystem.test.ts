import { describe, expect, it, vi } from "vitest";
import {
  BrowserFileSystemBackend,
  repositoryHandlePermission,
  requestRepositoryHandlePermission,
} from "./browser-filesystem";
import { ContentConflictError } from "../core/backend";

class FakeFile {
  constructor(public data = new Uint8Array()) {}
  getFile() {
    return Promise.resolve(new File([Uint8Array.from(this.data)], "file"));
  }
  async createWritable() {
    return {
      write: async (data: Uint8Array) => {
        this.data = Uint8Array.from(data);
      },
      close: async () => undefined,
    };
  }
}

class FakeDirectory {
  kind = "directory" as const;
  entriesMap = new Map<string, FakeDirectory | FakeFile>();
  async getDirectoryHandle(name: string, options?: { create?: boolean }) {
    const existing = this.entriesMap.get(name);
    if (existing instanceof FakeDirectory) return existing;
    if (options?.create) {
      const directory = new FakeDirectory();
      this.entriesMap.set(name, directory);
      return directory;
    }
    throw new DOMException("Missing", "NotFoundError");
  }
  async getFileHandle(name: string, options?: { create?: boolean }) {
    const existing = this.entriesMap.get(name);
    if (existing instanceof FakeFile) return existing;
    if (options?.create) {
      const file = new FakeFile();
      this.entriesMap.set(name, file);
      return file;
    }
    throw new DOMException("Missing", "NotFoundError");
  }
  async removeEntry(name: string) {
    if (!this.entriesMap.delete(name)) throw new DOMException("Missing", "NotFoundError");
  }
  async *entries() {
    yield* this.entriesMap.entries();
  }
}

function fixture() {
  const root = new FakeDirectory();
  root.entriesMap.set(".git", new FakeDirectory());
  const src = new FakeDirectory();
  const content = new FakeDirectory();
  const parks = new FakeDirectory();
  parks.entriesMap.set("one.json", new FakeFile(new TextEncoder().encode('{"id":"one"}\n')));
  content.entriesMap.set("parks", parks);
  src.entriesMap.set("content", content);
  root.entriesMap.set("src", src);
  return root;
}

describe("BrowserFileSystemBackend", () => {
  it("checks and requests read-write permission for remembered handles", async () => {
    const handle = {
      queryPermission: async (options: { mode: string }) =>
        options.mode === "readwrite" ? ("prompt" as const) : ("denied" as const),
      requestPermission: async (options: { mode: string }) =>
        options.mode === "readwrite" ? ("granted" as const) : ("denied" as const),
    } as unknown as FileSystemDirectoryHandle;

    await expect(repositoryHandlePermission(handle)).resolves.toBe("prompt");
    await expect(requestRepositoryHandlePermission(handle)).resolves.toBe("granted");
  });

  it("falls back safely when permission methods are unavailable", async () => {
    const handle = {} as FileSystemDirectoryHandle;
    await expect(repositoryHandlePermission(handle)).resolves.toBe("prompt");
    await expect(requestRepositoryHandlePermission(handle)).resolves.toBe("denied");
  });

  it("loads, writes, and deletes repository files", async () => {
    const backend = new BrowserFileSystemBackend(fixture() as unknown as FileSystemDirectoryHandle);
    const snapshot = await backend.connect();
    const existing = snapshot.files[0];
    const result = await backend.commit({
      message: "Update",
      baseRevision: snapshot.revision,
      changes: [
        { action: "delete", path: existing.path, expectedRevision: existing.revision },
        {
          action: "write",
          path: "src/content/parks/two.json",
          data: new TextEncoder().encode("{}\n"),
          expectedRevision: null,
        },
      ],
    });
    expect(result.files.map(({ path }) => path)).toEqual(["src/content/parks/two.json"]);
  });

  it("detects external changes", async () => {
    const root = fixture();
    const backend = new BrowserFileSystemBackend(root as unknown as FileSystemDirectoryHandle);
    const snapshot = await backend.connect();
    const parks = await (
      await (await root.getDirectoryHandle("src")).getDirectoryHandle("content")
    ).getDirectoryHandle("parks");
    parks.entriesMap.set("external.json", new FakeFile(new TextEncoder().encode("{}")));
    await expect(
      backend.commit({
        message: "Update",
        baseRevision: snapshot.revision,
        changes: [
          {
            action: "write",
            path: "src/content/parks/new.json",
            data: new Uint8Array(),
            expectedRevision: null,
          },
        ],
      }),
    ).rejects.toBeInstanceOf(ContentConflictError);
  });

  it("saves successive file-scoped edits without scanning or reading unrelated files", async () => {
    const root = fixture();
    const parks = await (
      await (await root.getDirectoryHandle("src")).getDirectoryHandle("content")
    ).getDirectoryHandle("parks");
    const unrelated = new FakeFile(new TextEncoder().encode('{"id":"other"}'));
    parks.entriesMap.set("other.json", unrelated);
    const backend = new BrowserFileSystemBackend(root as unknown as FileSystemDirectoryHandle);
    let snapshot = await backend.connect();
    const list = vi.spyOn(backend, "list");
    const readUnrelated = vi.spyOn(unrelated, "getFile");
    const target = parks.entriesMap.get("one.json") as FakeFile;
    const readTarget = vi.spyOn(target, "getFile");

    for (const latitude of [52, 53]) {
      const existing = snapshot.files.find((file) => file.path.endsWith("/one.json"))!;
      snapshot = await backend.commit(
        {
          message: "Set location",
          baseRevision: snapshot.revision,
          changes: [
            {
              action: "write",
              path: existing.path,
              expectedRevision: existing.revision,
              data: new TextEncoder().encode(
                JSON.stringify({ id: "one", location: { lat: latitude, lng: 4 } }),
              ),
            },
          ],
        },
        { conflictScope: "changed-files" },
      );
    }
    expect(list).not.toHaveBeenCalled();
    expect(readUnrelated).not.toHaveBeenCalled();
    expect(readTarget).toHaveBeenCalledTimes(2);
    expect(JSON.parse(new TextDecoder().decode(target.data)).location.lat).toBe(53);
    // The incremental manifest agrees with a fresh scan when nothing else changed.
    expect(await backend.connect()).toEqual(snapshot);
  });

  it("rejects file-scoped saves when the target was edited externally", async () => {
    const root = fixture();
    const backend = new BrowserFileSystemBackend(root as unknown as FileSystemDirectoryHandle);
    const snapshot = await backend.connect();
    const parks = await (
      await (await root.getDirectoryHandle("src")).getDirectoryHandle("content")
    ).getDirectoryHandle("parks");
    const target = parks.entriesMap.get("one.json") as FakeFile;
    const external = new TextEncoder().encode('{"id":"one","name":"External edit"}');
    target.data = external;
    await expect(
      backend.commit(
        {
          message: "Set location",
          baseRevision: snapshot.revision,
          changes: [
            {
              action: "write",
              path: snapshot.files[0].path,
              expectedRevision: snapshot.files[0].revision,
              data: new TextEncoder().encode("{}"),
            },
          ],
        },
        { conflictScope: "changed-files" },
      ),
    ).rejects.toBeInstanceOf(ContentConflictError);
    expect(target.data).toEqual(external);
  });

  it("allows unrelated external edits for file-scoped saves without weakening later ordinary saves", async () => {
    const root = fixture();
    const backend = new BrowserFileSystemBackend(root as unknown as FileSystemDirectoryHandle);
    const snapshot = await backend.connect();
    const parks = await (
      await (await root.getDirectoryHandle("src")).getDirectoryHandle("content")
    ).getDirectoryHandle("parks");
    const unrelated = new FakeFile(new TextEncoder().encode('{"id":"external"}'));
    parks.entriesMap.set("external.json", unrelated);
    const result = await backend.commit(
      {
        message: "Set location",
        baseRevision: snapshot.revision,
        changes: [
          {
            action: "write",
            path: snapshot.files[0].path,
            expectedRevision: snapshot.files[0].revision,
            data: new TextEncoder().encode('{"id":"one","location":{"lat":52,"lng":4}}'),
          },
        ],
      },
      { conflictScope: "changed-files" },
    );
    await expect(
      backend.commit({
        message: "Ordinary edit",
        baseRevision: result.revision,
        changes: [
          {
            action: "write",
            path: result.files[0].path,
            expectedRevision: result.files[0].revision,
            data: new TextEncoder().encode("{}"),
          },
        ],
      }),
    ).rejects.toBeInstanceOf(ContentConflictError);
    expect(new TextDecoder().decode(unrelated.data)).toBe('{"id":"external"}');
  });
});
