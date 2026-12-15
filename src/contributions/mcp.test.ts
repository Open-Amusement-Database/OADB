import { expect, it, vi } from "vitest";
import mcp from "../../netlify/functions/mcp";
import { proposalFromHash } from "./proposal";

const origin = "http://localhost:4321";
const catalog = {
  parks: [{ id: "park", name: "A Park" }],
  attractions: [
    { id: "ride", name: "Python", parkId: "park", path: "src/content/attractions/ride.json" },
    { id: "hidden", name: "Python", parkId: "park", draft: true },
  ],
  organizations: [{ id: "vekoma", name: "Vekoma" }],
};
const target = { collection: "attractions", subjectId: "ride" };

async function rpc(method: string, params: object) {
  const request = new Request(origin + "/mcp", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const response = await mcp(request);
  expect(response.status).toBe(200);
  return (await response.json()).result;
}

it("negotiates stateless MCP and exposes only public read and preparation tools", async () => {
  const init = await rpc("initialize", {
    protocolVersion: "2025-11-25",
    capabilities: {},
    clientInfo: { name: "test", version: "1" },
  });
  expect(init.serverInfo.name).toBe("oadb");
  const { tools } = await rpc("tools/list", {});
  expect(tools.map((tool: { name: string }) => tool.name)).toEqual([
    "search_oadb",
    "get_oadb_entity",
    "prepare_contribution",
  ]);
  expect(tools[2].inputSchema.required).toContain("evidence");
  expect((await mcp(new Request(origin + "/mcp"))).status).toBe(405);
  expect(
    (
      await mcp(
        new Request(origin + "/mcp", {
          method: "POST",
          headers: { origin: "https://another.example" },
        }),
      )
    ).status,
  ).toBe(403);
});

it("resolves published subjects and returns an editable, sourced suggestion link", async () => {
  const fetchCatalog = vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async () => Response.json(catalog));
  try {
    const call = (name: string, args: object) => rpc("tools/call", { name, arguments: args });
    const result = await call("search_oadb", { query: "python", parkId: "park" });
    expect(result.structuredContent.matches).toMatchObject([{ id: "ride", park: "A Park" }]);
    expect((await call("get_oadb_entity", target)).structuredContent.name).toBe("Python");
    const proposal = {
      ...target,
      addManufacturerId: "vekoma",
      evidence: "Park guide, p. 2 — été & #5",
      exitLocation: { lat: 52, lng: 5 },
    };
    const prepared = await call("prepare_contribution", proposal);
    const url = new URL(prepared.structuredContent.reviewUrl);
    expect(url.origin + url.pathname).toBe(origin + "/contribute");
    expect(url.searchParams.get("attractions")).toBe("ride");
    expect(proposalFromHash(url.hash)).toEqual(proposal);
    for (const invalid of [
      { evidence: " " },
      { credit: "Agent" },
      { subjectId: "hidden" },
      { exitLocation: { lat: 95, lng: 0 } },
      { addManufacturerId: "unknown" },
      { collection: "parks", subjectId: "park" },
    ]) {
      expect((await call("prepare_contribution", { ...proposal, ...invalid })).isError).toBe(true);
    }
    expect(() => proposalFromHash("#suggestion=%")).toThrow("Invalid suggestion link");
    for (const [url] of fetchCatalog.mock.calls)
      expect(String(url)).toBe(origin + "/contribution-data.json");
  } finally {
    fetchCatalog.mockRestore();
  }
});
