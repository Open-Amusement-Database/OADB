import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createContributionServer } from "../src/contributions/mcp";
import { loadCatalog, type ContributionCatalog } from "../src/contributions/catalog";

const origin = new URL(process.argv[2] ?? "https://oadb.fyi").origin;
let catalog: ContributionCatalog | undefined;
const server = createContributionServer(
  origin,
  async () => (catalog ??= await loadCatalog(origin)),
);
await server.connect(new StdioServerTransport());
