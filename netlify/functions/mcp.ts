import type { Config } from "@netlify/functions";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createContributionServer } from "../../src/contributions/mcp";
import { serverCatalog } from "../../src/contributions/server-catalog";

export default async function mcp(request: Request) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin !== null && origin !== url.origin)
    return new Response("Invalid origin", { status: 403 });
  if (request.method !== "POST")
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  if (Number(request.headers.get("content-length")) > 65536)
    return new Response(null, { status: 413 });
  const server = createContributionServer(url.origin, () => serverCatalog(url));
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
