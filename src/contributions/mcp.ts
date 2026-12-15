import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { contributionTools } from "./tools";
import type { ContributionCatalog } from "./catalog";

export function createContributionServer(origin: string, load: () => Promise<ContributionCatalog>) {
  const server = new McpServer({ name: "oadb", version: "1.0.0" });
  for (const { name, description, schema, execute } of contributionTools(origin, load)) {
    server.registerTool(
      name,
      {
        description,
        inputSchema: schema,
        annotations: { readOnlyHint: true, destructiveHint: false },
      },
      async (args: unknown) => {
        const result = await execute(args);
        return {
          content: [{ type: "text" as const, text: JSON.stringify(result) }],
          structuredContent: { ...result },
        };
      },
    );
  }
  return server;
}
