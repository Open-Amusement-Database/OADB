import { afterEach, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import structure from "../../netlify/functions/structure-suggestion";

const auth = vi.hoisted(() => ({ getUser: vi.fn(), verifyRequestOrigin: vi.fn() }));
vi.mock("@netlify/identity", () => auth);
vi.mock("./profiles", () => ({ profileFor: async () => ({ credit: "Visitor" }) }));
const parkPath = "src/content/parks/efteling-q733234.json";
const park = JSON.parse(readFileSync(parkPath, "utf8"));
delete park.featuredAttractionIds; // Start from automatic selection even after the PR merges.
const current = {
  id: "ride",
  slug: "ride",
  name: "Ride",
  parkId: "park",
  status: "operating",
  heightRestrictionCm: { min: 90 },
};
const featured = [
  ["Baron 1898", "q18285730", "Baron 1898"],
  ["Symbolica", "q21516609", "Symbolica"],
  ["Pagode", "q2200466", "Pagoda"],
  ["De dansende waterlelies", "q2124296", "Indian Water-lilies"],
  ["Droomvlucht", "q1260226", "Droomvlucht"],
  ["Joris en de Draak", "q1130871", "Joris en de Draak"],
];
vi.mock("./github", async (original) => ({
  ...(await original<typeof import("./github")>()),
  githubApp: vi.fn(),
  readRecord: async (_api: unknown, path: string) => ({
    record: structuredClone(path === parkPath ? park : current),
  }),
}));
vi.mock("./server-catalog", () => ({
  serverCatalog: async () => ({
    parks: [{ id: park.id, name: park.name, path: parkPath }],
    attractions: [
      current,
      ...featured.map(([, id, name]) => ({ id, name, parkId: park.id })),
      { id: "draft", name: "Draft", parkId: park.id, draft: true },
    ],
    organizations: [
      { name: "Vekoma", id: "vekoma", path: "src/content/organizations/vekoma-file.json" },
    ],
  }),
}));
const change =
  "Correct the name to Fast Ride, add Vekoma as manufacturer and set minimum height to 110 cm.";
function run(text = change, isPark = false) {
  return structure(
    new Request("https://oadb.fyi/api/contributions/structure", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        collection: isPark ? "parks" : "attractions",
        subjectId: isPark ? park.id : "ride",
        change: text,
      }),
    }),
  );
}

const extracted = {
  correctedName: "Fast Ride",
  manufacturerName: "Vekoma",
  minimumHeightCm: 110,
  patches: [],
  needsEditor: false,
};
function gateway(result: object = extracted) {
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
          content: [{ type: "output_text", text: JSON.stringify(result), annotations: [] }],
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
  expect(JSON.parse(request.input)).toMatchObject({
    collection: "attractions",
    entity: current,
    schema: { properties: { heightRestrictionCm: expect.anything() } },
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

const proposed = (path: string, value: unknown) => ({
  correctedName: null,
  manufacturerName: null,
  minimumHeightCm: null,
  needsEditor: false,
  patches: [{ path, value }],
});
const selection = featured.map(([mention, id]) => ({ mention, id }));
const requestText =
  "Change the featured attractions to \n\n- " + selection.map((r) => r.mention).join("\n- ");

it("previews PR #20 against the complete park file, its schema and only this park's published rides", async () => {
  const fetcher = gateway(proposed("/featuredAttractionIds", selection));
  const result = await run(requestText, true);
  expect(await result.json()).toEqual({
    edits: {
      patches: [{ path: "/featuredAttractionIds", from: null, value: selection.map((r) => r.id) }],
    },
    needsEditor: false,
  });
  const payload = JSON.parse(JSON.parse(String(fetcher.mock.calls[0][1].body)).input);
  expect(payload.entity).toEqual(park);
  expect(payload.schema.properties.featuredAttractionIds).toBeDefined();
  expect(payload.candidates).toEqual(featured.map(([, id, name]) => ({ id, name })));
});

it.each([null, "draft", "ride", "unknown"])(
  "does not partially replace a list with an unresolved or foreign reference %s",
  async (id) => {
    gateway(
      proposed(
        "/featuredAttractionIds",
        selection.map((r, i) => (i === 2 ? { ...r, id } : r)),
      ),
    );
    expect(await (await run(requestText, true)).json()).toEqual({
      edits: {},
      needsEditor: true,
      featuredChoices: {
        from: null,
        matches: selection.map((r, i) => (i === 2 ? { ...r, id: null } : r)),
      },
    });
  },
);

it("proposes nested updates with original values from the file", async () => {
  gateway(proposed("/trajectory/metrics/heightM", 42));
  expect(await (await run("The ride is 42 m tall.")).json()).toEqual({
    edits: { patches: [{ path: "/trajectory/metrics/heightM", from: null, value: 42 }] },
    needsEditor: false,
  });
});

it.each([
  ["/status", "fictional"],
  ["/capacity/seatsPerVehicle", 32],
  ["/heightRestrictionCm/max", 80],
  ["/areaHectares", 80],
])("returns invalid %s edits to the reviewer", async (path, value) => {
  gateway(proposed(String(path), value));
  expect(await (await run("80 cm")).json()).toEqual({ edits: {}, needsEditor: true });
});

it("rejects a truncated featured list even when the remaining matches are valid", async () => {
  gateway(proposed("/featuredAttractionIds", selection.slice(0, -1)));
  expect(await (await run(requestText, true)).json()).toEqual({
    edits: {},
    needsEditor: true,
    featuredChoices: { from: null, matches: selection },
  });
});

it("recovers a complete replacement from bullets but never turns an addition or mixed request into a replacement", async () => {
  gateway({ ...proposed("/featuredAttractionIds", []), patches: [], needsEditor: true });
  expect(await (await run(requestText, true)).json()).toEqual({
    edits: {},
    needsEditor: true,
    featuredChoices: {
      from: null,
      matches: selection.map((r, i) => (i === 2 || i === 3 ? { ...r, id: null } : r)),
    },
  });
  for (const text of [
    "Add to the featured rides\n- Baron 1898",
    requestText + "\nAlso correct the name.",
  ]) {
    expect(await (await run(text, true)).json()).toEqual({ edits: {}, needsEditor: true });
  }
});
