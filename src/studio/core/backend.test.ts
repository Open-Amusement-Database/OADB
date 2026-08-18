import { describe, expect, it } from "vitest";
import {
  ChangeSetValidationError,
  normalizeContentPath,
  sha256,
  validateChangeSet,
} from "./backend";

const bytes = new TextEncoder().encode("hello");

describe("content paths", () => {
  it("normalizes portable relative paths", () => {
    expect(normalizeContentPath("./src\\content\\parks\\one.json")).toBe(
      "src/content/parks/one.json",
    );
  });

  it.each(["", "/absolute", "../secret", "a/../b", "a//b", "folder/"])("rejects %j", (path) => {
    expect(() => normalizeContentPath(path)).toThrow(ChangeSetValidationError);
  });
});

describe("change sets", () => {
  it("normalizes and validates a write", () => {
    expect(
      validateChangeSet({
        message: "  Update park  ",
        baseRevision: "head",
        changes: [{ action: "write", path: "./park.json", data: bytes, expectedRevision: null }],
      }),
    ).toMatchObject({ message: "Update park", changes: [{ path: "park.json" }] });
  });

  it("rejects duplicate operations", () => {
    expect(() =>
      validateChangeSet({
        message: "Update",
        baseRevision: "head",
        changes: [
          { action: "write", path: "a.json", data: bytes, expectedRevision: null },
          { action: "write", path: "./a.json", data: bytes, expectedRevision: null },
        ],
      }),
    ).toThrow("Duplicate file change");
  });
});

it("creates stable SHA-256 revisions", async () => {
  expect(await sha256(bytes)).toBe(
    "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
  );
});
