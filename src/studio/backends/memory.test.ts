import { describe, expect, it } from "vitest";
import { ContentConflictError } from "../core/backend";
import { MemoryBackend } from "./memory";

describe("MemoryBackend parity harness", () => {
  it("commits binary, metadata and parent files atomically", async () => {
    const backend = new MemoryBackend({ "src/content/parks/park.json": "{}\n" });
    const snapshot = await backend.connect();
    const parent = snapshot.files[0]!;
    const result = await backend.commit({
      message: "Add image",
      baseRevision: snapshot.revision,
      changes: [
        {
          action: "write",
          path: "public/uploads/image.jpg",
          data: new Uint8Array([1, 2]),
          expectedRevision: null,
        },
        {
          action: "write",
          path: "src/content/images/image.json",
          data: new TextEncoder().encode("{}\n"),
          expectedRevision: null,
        },
        {
          action: "write",
          path: parent.path,
          data: new TextEncoder().encode('{"imageIds":["image"]}\n'),
          expectedRevision: parent.revision,
        },
      ],
    });
    expect(result.files).toHaveLength(3);
  });

  it("leaves every file untouched when any precondition conflicts", async () => {
    const backend = new MemoryBackend({ "a.json": "old", "b.json": "old" });
    const before = await backend.connect();
    await expect(
      backend.commit({
        message: "Atomic update",
        baseRevision: before.revision,
        changes: [
          {
            action: "write",
            path: "a.json",
            data: new TextEncoder().encode("new"),
            expectedRevision: before.files[0]!.revision,
          },
          {
            action: "write",
            path: "b.json",
            data: new TextEncoder().encode("new"),
            expectedRevision: "stale",
          },
        ],
      }),
    ).rejects.toBeInstanceOf(ContentConflictError);
    expect(new TextDecoder().decode((await backend.read("a.json")).data)).toBe("old");
  });
});
