import { resolve } from "node:path";
import { readFile } from "node:fs/promises";
import type { Config } from "@netlify/functions";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createContributionServer } from "../../src/contributions/mcp";
import { loadCatalog, type ContributionCatalog } from "../../src/contributions/catalog";

// Cache only this deploy's immutable public snapshot. Sessions and drafts stay out of MCP.
let snapshot: Promise<ContributionCatalog> | undefined;
function loadSnapshot() {
  return (snapshot ??= readFile(resolve("dist/contribution-data.json"), "utf8")
    .then((text) => JSON.parse(text))
    .catch(() => {
      snapshot = undefined;
      throw new Error("Contribution catalog unavailable.");
    }));
}

export default async function mcp(request: Request) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin !== null && origin !== url.origin)
    return new Response("Invalid origin", { status: 403 });
  if (request.method !== "POST")
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  if (Number(request.headers.get("content-length")) > 65536)
    return new Response(null, { status: 413 });
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  const server = createContributionServer(
    url.origin,
    local ? () => loadCatalog(url.origin) : loadSnapshot,
  );
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await server.connect(transport);
  try {
    return await transport.handleRequest(request);
  } finally {
    await server.close();
  }
}

export const config: Config = {
  path: "/mcp",
  rateLimit: { windowSize: 60, windowLimit: 100, aggregateBy: ["ip", "domain"] },
};
