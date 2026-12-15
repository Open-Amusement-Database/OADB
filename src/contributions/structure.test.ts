import { afterEach, expect, it, vi } from "vitest";
import structure from "../../netlify/functions/structure-suggestion";

const auth = vi.hoisted(() => ({ getUser: vi.fn(), verifyRequestOrigin: vi.fn() }));
vi.mock("@netlify/identity", () => auth);
vi.mock("./profiles", () => ({ profileFor: async () => ({ credit: "Visitor" }) }));
vi.mock("./server-catalog", () => ({
  serverCatalog: async () => ({
    attractions: [{ id: "ride", name: "Ride", parkId: "park", minHeightCm: 90 }],
    organizations: [
      { name: "Vekoma", id: "vekoma", path: "src/content/organizations/vekoma-file.json" },
    ],
  }),
}));
const change =
  "Correct the name to Fast Ride, add Vekoma as manufacturer and set minimum height to 110 cm.";
function run(text = change) {
  return structure(
    new Request("https://oadb.fyi/api/contributions/structure", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ collection: "attractions", subjectId: "ride", change: text }),
    }),
  );
}

const extracted = {
  correctedName: "Fast Ride",
  manufacturerName: "Vekoma",
  minimumHeightCm: 110,
  needsEditor: false,
};
function gateway() {
  vi.stubEnv("NETLIFY_AI_GATEWAY_KEY", "gateway-token");
  vi.stubEnv("NETLIFY_AI_GATEWAY_URL", "https://gateway.example/v1");
  vi.stubEnv("OPENAI_API_KEY", "unrelated-key");
  const fetcher = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () =>
    Response.json({
      id: "resp_test",
      object: "response",
      status: "completed",
      output: [
        {
          type: "message",
          role: "assistant",
          status: "completed",
          content: [{ type: "output_text", text: JSON.stringify(extracted), annotations: [] }],
        },
      ],
    }),
  );
  vi.stubGlobal("fetch", fetcher);
  auth.getUser.mockResolvedValue({ userMetadata: { oadb_credit: "Visitor" } });
  return fetcher;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

it("never spends credits for unsigned, cross-origin or invalid requests or uses the Studio key", async () => {
  const fetcher = gateway();
  auth.getUser.mockResolvedValueOnce(null);
  expect((await run()).status).toBe(401);
  auth.verifyRequestOrigin.mockImplementationOnce(() => {
    throw new Error();
  });
  expect((await run()).status).toBe(403);
  expect((await run(" ")).status).toBe(400);
  vi.stubEnv("NETLIFY_AI_GATEWAY_KEY", "");
  expect((await run()).status).toBe(503);
  expect(fetcher).not.toHaveBeenCalled();
});

it("uses the gateway with a strict schema and resolves names against published data", async () => {
  const fetcher = gateway();
  const response = await run();
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    edits: {
      name: { from: "Ride", to: "Fast Ride" },
      manufacturer: { id: "vekoma", file: "vekoma-file" },
      minimumHeight: { from: 90, to: 110 },
    },
    needsEditor: false,
  });
  const [url, init] = fetcher.mock.calls[0];
  expect(String(url)).toBe("https://gateway.example/v1/responses");
  expect(new Headers(init.headers).get("authorization")).toBe("Bearer gateway-token");
  const request = JSON.parse(String(init.body));
  expect(request).toMatchObject({
    model: "gpt-6-luna",
    store: false,
    text: { format: { strict: true } },
  });
  expect(JSON.parse(request.input)).toEqual({
    collection: "attractions",
    currentName: "Ride",
    change,
  });
});

it("keeps unsupported or invented facts for human review", async () => {
  gateway();
  expect(await (await run("Add an opening date.")).json()).toEqual({
    edits: {},
    needsEditor: true,
  });
  expect(await (await run("The name is Fast Ride.")).json()).toEqual({
    edits: { name: { from: "Ride", to: "Fast Ride" } },
    needsEditor: true,
  });
});
