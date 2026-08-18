import { describe, expect, it } from "vitest";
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
});
