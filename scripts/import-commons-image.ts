import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { imagesSchema } from "../src/content/schemas";
import { importCommonsImage } from "../src/studio/commons";

export async function importCommonsRecord(input: string, apply = false, root = process.cwd()) {
  const imported = await importCommonsImage(input);
  const directory = path.join(root, "src/content/images");
  // Verify the reference before writing either half of the import.
  const license = JSON.parse(
    await readFile(
      path.join(root, "src/content/licenses", `${imported.metadata.licenseId}.json`),
      "utf8",
    ),
  );
  if (license.id !== imported.metadata.licenseId)
    throw new Error("The imported license does not resolve to a local record.");
  for (const name of (await readdir(directory)).filter((name) => name.endsWith(".json")).sort()) {
    const record = imagesSchema.parse(
      JSON.parse(await readFile(path.join(directory, name), "utf8")),
    );
    const samePage =
      record.attributionUrl === imported.metadata.attributionUrl ||
      record.sources.some((source) => source.url === imported.metadata.attributionUrl);
    const asset = path.join(
      root,
      "public",
      record.path.replace(/^public\//, "").replace(/^\//, ""),
    );
    let bytes: Buffer;
    try {
      // Skip multi-megabyte reads for originals that cannot possibly match.
      if (!samePage && (await stat(asset)).size !== imported.file.size) continue;
      bytes = await readFile(asset);
    } catch (error) {
      if (samePage)
        throw new Error(
          `Existing image ${record.id} has an unreadable asset; repair it before reuse.`,
          { cause: error },
        );
      if ((error as NodeJS.ErrnoException).code === "ENOENT") continue;
      throw error;
    }
    const sameBytes = createHash("sha1").update(bytes).digest("hex") === imported.sha1;
    if (samePage && !sameBytes)
      throw new Error(
        `Commons original changed for ${record.id}; review the existing image before replacing it.`,
      );
    if (samePage || sameBytes) {
      if (
        record.licenseId !== imported.metadata.licenseId ||
        record.attribution !== imported.metadata.attribution
      )
        throw new Error(
          `Attribution or license differs for ${record.id}; review the existing metadata before reuse.`,
        );
      return {
        action: "reuse",
        id: record.id,
        path: record.path,
        source: imported.metadata.attributionUrl,
        sha1: imported.sha1,
      };
    }
  }
  const id = randomUUID();
  const extension = path.extname(imported.file.name);
  const record = imagesSchema.parse({
    id,
    draft: false,
    path: `/uploads/${id}${extension}`,
    ...imported.metadata,
  });
  if (apply) {
    const asset = path.join(root, "public", record.path.slice(1));
    await mkdir(path.dirname(asset), { recursive: true });
    await writeFile(asset, new Uint8Array(await imported.file.arrayBuffer()), { flag: "wx" });
    try {
      await writeFile(path.join(directory, `${id}.json`), `${JSON.stringify(record, null, 2)}\n`, {
        flag: "wx",
      });
    } catch (error) {
      await unlink(asset);
      throw error;
    }
  }
  return {
    action: apply ? "created" : "preview",
    id,
    record,
    source: imported.metadata.attributionUrl,
    sha1: imported.sha1,
    width: imported.width,
    height: imported.height,
    bytes: imported.file.size,
  };
}

export async function importCommonsBatch(inputs: string[], apply = false, root = process.cwd()) {
  const results = [];
  for (const input of inputs) {
    try {
      const result = await importCommonsRecord(input, apply, root);
      results.push({
        input, action: result.action, id: result.id, source: result.source,
        path: result.path ?? result.record?.path,
      });
    } catch (error) {
      results.push({ input, error: error instanceof Error ? error.message : String(error) });
    }
  }
  return results;
}

async function main() {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2).filter((arg) => arg !== "--"),
    allowPositionals: true,
    options: {
      apply: { type: "boolean", default: false },
      help: { type: "boolean", default: false },
    },
  });
  if (values.help) {
    console.log(
      "Usage: pnpm image:commons -- '<File: title or Commons file-page URL>' [...] [--apply]\nDefault: download and verify in memory; no repository writes.\n--apply: reuse an existing image or create its record and original asset. Subject links are not changed. Multiple inputs return a JSON array and exit nonzero on any failure.",
    );
    return;
  }
  if (!positionals.length)
    throw new Error("Provide a Commons File: title or file-page URL. See --help.");
  if (positionals.length > 1) {
    const results = await importCommonsBatch(positionals, values.apply);
    console.log(JSON.stringify(results, null, 2));
    if (results.some((r) => "error" in r)) process.exitCode = 1;
    return;
  }
  console.log(JSON.stringify(await importCommonsRecord(positionals[0], values.apply), null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
