import { beforeEach, expect, it, vi } from "vitest";
import history from "../../netlify/functions/contribution-history";
import submit from "../../netlify/functions/submit-contribution";
import { isToday, receiptKey } from "./history";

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
vi.mock("./github", async (original) => ({
  ...(await original<typeof import("./github")>()),
  githubApp: vi.fn(),
  readProfile: async () => ({ record: { name: "Visitor" } }),
}));
vi.mock("./publish", async (original) => ({
  ...(await original<typeof import("./publish")>()),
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
function send(value: object, appendTo?: string) {
  const body = new FormData();
  body.set("suggestion", JSON.stringify(value));
  if (appendTo) {
    body.set("appendTo", appendTo);
    body.set("timeZone", "Europe/Amsterdam");
  }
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
  expect(await (await send(input)).json()).toMatchObject({ url });
  expect(await (await send(input)).json()).toMatchObject({ url });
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

async function pending(parkId = "park") {
  return (
    await history(new Request(request.url + "&parkId=" + parkId + "&timeZone=Europe/Amsterdam"))
  ).json();
}

it("only offers this account’s pending media for the selected park and appends once", async () => {
  await send(input);
  const [{ key }] = await pending();
  expect(await pending("other")).toEqual([]);
  const next = { ...input, exitPin: undefined, ridePin: input.exitPin };
  const otherPark = {
    ...input,
    collection: "parks",
    subjectId: "other",
    file: "other",
    exitPin: undefined,
    pin: input.exitPin,
  };
  expect((await send(otherPark, key)).status).toBe(409);
  expect((await send({ ...next, change: "A written edit" }, key)).status).toBe(400);
  mocks.user.mockReturnValueOnce({ ...user, id: "another" });
  expect((await send(next, key)).status).toBe(409);
  expect(await (await send(next, key)).json()).toEqual({ url, appended: true });
  expect(mocks.publish.mock.lastCall?.[4]).toEqual({
    key,
    number: 42,
    parkId: "park",
    parkName: "Park",
  });
  await send(next, key);
  expect(mocks.publish).toHaveBeenCalledTimes(2);
  expect(await pending()).toEqual([{ key, number: 42, subject: "Ride", count: 2 }]);
  mocks.blobs.set("reviews/42", { status: "closed" });
  expect(await pending()).toEqual([]);
});

it("keeps written suggestions and a new day's entries separate", async () => {
  await send({ ...input, exitPin: undefined, change: "A written suggestion." });
  expect(await pending()).toEqual([]);
  const key = "a".repeat(32);
  mocks.blobs.set(receiptKey(user.id, "park", key), {
    number: 20,
    parkId: "park",
    batchKey: key,
    submittedAt: "2001-01-01T10:00:00Z",
  });
  expect(await pending()).toEqual([]);
  await send(input, key);
  expect(mocks.publish.mock.lastCall?.[4]).toBeUndefined();
});

it("uses the contributor's calendar day at midnight", () => {
  vi.useFakeTimers();
  try {
    vi.setSystemTime(new Date("2026-03-01T23:05:00Z"));
    expect(isToday("2026-03-01T22:55:00Z", "Europe/Amsterdam")).toBe(false);
    expect(isToday("2026-03-01T22:55:00Z", "UTC")).toBe(true);
    expect(isToday("2026-03-01T22:55:00Z", "invalid")).toBe(false);
  } finally {
    vi.useRealTimers();
  }
});
