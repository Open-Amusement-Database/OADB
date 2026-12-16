import { execFile } from "node:child_process";
import { resolve } from "node:path";
import { pageSize } from "../../src/lib/query";

const maxBytes = 8192;
const headers = { "Cache-Control": "no-store" };
function error(message: string, status = 400) {
  return Response.json({ error: message }, { status, headers });
}

export default async function query(request: Request) {
  if (request.method !== "POST") return error("Use POST.", 405);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return error("Send a JSON request.", 415);
  }
  if (!request.body) return error("Enter a query.");
  let input;
  try {
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return error("Keep the request under 8 KiB.", 413);
      }
      chunks.push(value);
    }
    input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return error("Invalid JSON request.");
  }
  const sql = typeof input?.sql === "string" ? input.sql.trim().replace(/;$/, "").trim() : "";
  const offset = input?.offset ?? 0;
  if (!/^(select|with)\b/i.test(sql) || sql.includes("\0"))
    return error("Enter a single SELECT or WITH query.");
  if (!Number.isSafeInteger(offset) || offset < 0 || offset > 100_000)
    return error("Invalid row offset.");

  // Bound download batches independently of the 50-row on-screen pages.
  const download = input.download === true;
  const runner = resolve("scripts/query-runner.mjs");
  const database = resolve("generated/query.sqlite");
  return new Promise<Response>((respond) => {
    const child = execFile(
      process.execPath,
      [
        "--permission",
        "--allow-fs-read=" + runner,
        "--allow-fs-read=" + database,
        "--max-old-space-size=48",
        runner,
        database,
      ],
      {
        env: {},
        timeout: 1500,
        killSignal: "SIGKILL",
        maxBuffer: (download ? 1152 : 320) * 1024,
      },
      (failure, stdout) => {
        if (failure?.killed)
          return respond(error("Query stopped after 1.5 seconds. Narrow your search.", 408));
        if (failure) return respond(error("Query unavailable or resource limit reached.", 503));
        try {
          const result = JSON.parse(stdout);
          respond(result.error ? error(result.error) : Response.json(result, { headers }));
        } catch {
          respond(error("Could not read the query results.", 503));
        }
      },
    );
    child.stdin?.on("error", () => respond(error("Could not start the query.", 503)));
    child.stdin?.end(JSON.stringify({ sql, offset, limit: download ? 5000 : pageSize, download }));
  });
}

export const config = {
  path: "/api/query",
  method: "POST",
  rateLimit: {
    action: "rate_limit",
    aggregateBy: ["ip", "domain"],
    windowLimit: 30,
    windowSize: 60,
  },
};
