import { beforeEach, expect, it, vi } from "vitest";
import history from "../../netlify/functions/contribution-history";
import submit from "../../netlify/functions/submit-contribution";
import { receiptKey } from "./history";

const mocks = vi.hoisted(() => ({
  user: vi.fn(),
  publish: vi.fn(),
  blobs: new Map<string, unknown>(),
}));
vi.mock("@netlify/identity", () => ({ getUser: mocks.user, verifyRequestOrigin: vi.fn() }));
vi.mock("@netlify/blobs", () => ({
  getStore: () => ({
    list: async ({ prefix }: { prefix: string }) => ({
      blobs: Array.from(mocks.blobs.keys())
        .filter((key) => key.startsWith(prefix))
        .map((key) => ({ key })),
    }),
    get: async (key: string) => mocks.blobs.get(key) ?? null,
    setJSON: async (key: string, value: unknown) => mocks.blobs.set(key, value),
  }),
}));
vi.mock("./publish", async (original) => ({
  ...(await original<typeof import("./publish")>()),
  githubApp: vi.fn(),
  publishSuggestion: mocks.publish,
}));
vi.mock("./server-catalog", () => ({
  serverCatalog: async () => ({
    parks: [
      { id: "park", name: "Park" },
      { id: "other", name: "Other Park" },
    ],
    attractions: [{ id: "ride", name: "Ride", parkId: "park" }],
  }),
}));

const user = { id: "private-user", userMetadata: { oadb_credit: "Visitor" }, invitedAt: "today" };
const input = {
  draftId: "a8b5cc3b-eb7a-406e-8938-01380622df14",
  collection: "attractions",
  file: "ride",
  subjectId: "ride",
  evidence: "I saw this on site.",
  photoCaptions: [],
  ownsPhotos: false,
  exitPin: { from: null, to: { lat: 51.123, lng: 4.567 } },
};
function send(value: object) {
  const body = new FormData();
  body.set("suggestion", JSON.stringify(value));
  return submit(new Request("https://oadb.fyi/api/contributions", { method: "POST", body }));
}
const request = new Request("https://oadb.fyi/api/contributions/history?userId=private-user");
const url = "https://github.com/Open-Amusement-Database/OADB/pull/42";
beforeEach(() => {
  mocks.blobs.clear();
  mocks.user.mockReturnValue(user);
  mocks.publish.mockReset().mockResolvedValue({ number: 42, html_url: url });
});

it("keeps a minimal private receipt per submission and returns the same link on retry", async () => {
  expect(await (await send(input)).json()).toEqual({ url });
  expect(await (await send(input)).json()).toEqual({ url });
  expect(mocks.publish).toHaveBeenCalledOnce();
  expect(mocks.blobs.size).toBe(1);
  expect(JSON.stringify([...mocks.blobs])).not.toMatch(/private-user|on site|51.123|4.567/);
  const response = await history(request);
  expect(response.headers.get("Cache-Control")).toContain("no-store");
  expect(await response.json()).toMatchObject([
    {
      status: "pending",
      entries: [
        { parkName: "Park", subject: "Ride", locations: ["Exit location"], number: 42, url },
      ],
    },
  ]);
  mocks.user.mockReturnValue({ id: "other-user" });
  expect(await (await history(request)).json()).toEqual([]);
  mocks.user.mockReturnValue(null);
  expect((await history(request)).status).toBe(401);
});

it("groups submissions by pull request and shows the latest activity first", async () => {
  const receipt = { number: 2, submittedAt: "2026-03-01", subject: "First" };
  mocks.blobs.set(receiptKey(user.id, "park", "1"), receipt);
  mocks.blobs.set(receiptKey(user.id, "park", "2"), {
    ...receipt,
    number: 3,
    submittedAt: "2026-03-02",
  });
  mocks.blobs.set(receiptKey(user.id, "park", "3"), {
    ...receipt,
    subject: "Last",
    submittedAt: "2026-03-03",
  });
  mocks.blobs.set("reviews/2", { status: "merged" });
  expect(await (await history(request)).json()).toMatchObject([
    { status: "merged", entries: [{ subject: "First" }, { subject: "Last" }] },
    { status: "pending", entries: [{ number: 3 }] },
  ]);
});
