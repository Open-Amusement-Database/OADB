import { createHash } from "node:crypto";
import { mkdtemp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { importCommonsImage } from "../src/studio/commons";
import { imagesSchema } from "../src/content/schemas";
import { importCommonsBatch, importCommonsRecord } from "./import-commons-image";

vi.mock("../src/studio/commons", () => ({ importCommonsImage: vi.fn() }));

describe("Commons repository imports", () => {
  let root: string;
  const bytes = new TextEncoder().encode("verified image bytes");
  const metadata = {
    attribution: "Example photographer",
    attributionUrl: "https://commons.wikimedia.org/wiki/File:Example.jpg",
    licenseId: "cc-by-4-0",
    sources: [
      {
        name: "Commons",
        url: "https://commons.wikimedia.org/wiki/File:Example.jpg",
        description: "Image provenance",
      },
    ],
  };
  beforeEach(async () => {
    root = await mkdtemp(path.join(tmpdir(), "oadb-commons-test-"));
    await mkdir(path.join(root, "src/content/images"), { recursive: true });
    await mkdir(path.join(root, "src/content/licenses"), { recursive: true });
    await writeFile(
      path.join(root, "src/content/licenses/cc-by-4-0.json"),
      JSON.stringify({ id: "cc-by-4-0" }),
    );
    vi.mocked(importCommonsImage).mockResolvedValue({
      file: new File([bytes], "example.jpg", { type: "image/jpeg" }),
      title: "File:Example.jpg",
      width: 100,
      height: 100,
      sha1: createHash("sha1").update(bytes).digest("hex"),
      licenseName: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
      metadata,
    });
  });
  afterEach(async () => {
    vi.clearAllMocks();
    await rm(root, { recursive: true, force: true });
  });

  it("previews a schema-valid record without writing records or assets", async () => {
    const result = await importCommonsRecord("File:Example.jpg", false, root);
    expect(result.action).toBe("preview");
    expect(imagesSchema.safeParse("record" in result ? result.record : undefined).success).toBe(
      true,
    );
    expect(await readdir(path.join(root, "src/content/images"))).toEqual([]);
    await expect(readdir(path.join(root, "public"))).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("keeps batch failures separate and reuses a record created earlier in the batch", async () => {
    vi.mocked(importCommonsImage).mockRejectedValueOnce(new Error("unsupported license"));
    const results = await importCommonsBatch(
      ["File:Other.jpg", "File:Example.jpg", "File:Example.jpg"], true, root,
    );
    expect(results).toMatchObject([
      { error: "unsupported license" },
      { action: "created" },
      { action: "reuse" },
    ]);
    expect(results[1].id).toBe(results[2].id);
    expect(results[1].path).toBe(results[2].path);
    expect(await readdir(path.join(root, "public/uploads"))).toHaveLength(1);
  });

  it("creates the original and record once, then reuses the same image", async () => {
    const first = await importCommonsRecord("File:Example.jpg", true, root);
    const record = imagesSchema.parse(
      JSON.parse(await readFile(path.join(root, "src/content/images", `${first.id}.json`), "utf8")),
    );
    expect(await readFile(path.join(root, "public", record.path.slice(1)))).toEqual(
      Buffer.from(bytes),
    );
    expect(record.draft).toBe(false);
    expect(await importCommonsRecord("File:Example.jpg", true, root)).toMatchObject({
      action: "reuse",
      id: first.id,
    });
    expect(await readdir(path.join(root, "src/content/images"))).toHaveLength(1);
    expect(await readdir(path.join(root, "public/uploads"))).toHaveLength(1);
  });

  it("reuses identical bytes discovered through a different file page", async () => {
    const first = await importCommonsRecord("File:Example.jpg", true, root);
    const imported = await importCommonsImage("File:Example.jpg");
    vi.mocked(importCommonsImage).mockResolvedValue({
      ...imported,
      metadata: {
        ...metadata,
        attributionUrl: "https://commons.wikimedia.org/wiki/File:Renamed.jpg",
        sources: [],
      },
    });
    expect(await importCommonsRecord("File:Renamed.jpg", true, root)).toMatchObject({
      action: "reuse",
      id: first.id,
    });
  });

  it("does not silently replace a changed original or create a dangling license reference", async () => {
    const first = await importCommonsRecord("File:Example.jpg", true, root);
    const record = JSON.parse(
      await readFile(path.join(root, "src/content/images", `${first.id}.json`), "utf8"),
    );
    await writeFile(path.join(root, "public", record.path.slice(1)), "different bytes");
    await expect(importCommonsRecord("File:Example.jpg", true, root)).rejects.toThrow(
      "original changed",
    );
    await rm(path.join(root, "src/content/licenses/cc-by-4-0.json"));
    await expect(importCommonsRecord("File:Example.jpg", true, root)).rejects.toThrow();
    expect(await readdir(path.join(root, "src/content/images"))).toHaveLength(1);
  });
});
