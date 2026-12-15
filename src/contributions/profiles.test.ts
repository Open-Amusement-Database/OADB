import { afterEach, beforeEach, expect, it, vi } from "vitest";
import profile from "../../netlify/functions/contributor-profile";
import signup from "../../netlify/functions/contributor-signup";
import { receiptKey, listHistory } from "./history";
import { connect, disconnect, members, profileFor } from "./profiles";

const auth = vi.hoisted(() => ({ getUser: vi.fn(), verifyRequestOrigin: vi.fn(), login: vi.fn() }));
vi.mock("@netlify/identity", () => auth);
vi.mock("./github", async (original) => ({
  ...(await original<typeof import("./github")>()),
  githubApp: vi.fn(),
  readProfile: async (_api: unknown, id: string) => ({
    record: { name: id === "github-123" ? "Rider" : "Visitor" },
  }),
}));
const blobs = new Map<string, unknown>();
function put(key: string, value: unknown, options?: { onlyIfNew?: boolean }) {
  if (!options?.onlyIfNew || !blobs.has(key)) blobs.set(key, value);
}
vi.mock("@netlify/blobs", () => ({
  getStore: () => ({
    get: async (key: string) => blobs.get(key) ?? null,
    set: put,
    setJSON: put,
    delete: (key: string) => blobs.delete(key),
    list: async ({ prefix }: { prefix: string }) => ({
      blobs: Array.from(blobs.keys())
        .filter((key) => key.startsWith(prefix))
        .map((key) => ({ key })),
    }),
  }),
}));

const email = {
  id: "email-account",
  provider: "email" as const,
  email: "private@example.org",
  userMetadata: {
    oadb_credit: "Visitor",
    avatar_url: "https://avatars.githubusercontent.com/u/123",
  },
};
const github = {
  id: "github-account",
  provider: "github" as const,
  userMetadata: { oadb_credit: "Rider" },
  pictureUrl: "https://avatars.githubusercontent.com/u/123?v=4",
};
const link = { action: "link", token: "test-oauth-token", password: "example-pass" };
const request = (data?: object) =>
  profile(
    new Request("https://oadb.fyi/api/profile", {
      method: data ? "POST" : "GET",
      body: data && JSON.stringify(data),
    }),
  );
beforeEach(() => {
  blobs.clear();
  auth.getUser.mockResolvedValue(email);
  auth.login.mockResolvedValue(email);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

it("uses the provider's signup avatar only once, never mutable metadata or arbitrary URLs", async () => {
  const deny = vi.fn();
  expect((await profileFor(email)).githubId).toBeUndefined();
  await signup.userValidate({
    user: { ...github, pictureUrl: "https://avatars.githubusercontent.com.evil/u/123" },
    deny,
  });
  expect((await profileFor(github)).githubId).toBeUndefined();
  await signup.userValidate({ user: github, deny });
  expect((await profileFor(github)).githubId).toBe(123);
  await disconnect(github.id, 123);
  await signup.userValidate({ user: github, deny });
  expect((await profileFor(github)).githubId).toBeFalsy();
  expect(await members(123)).toEqual([]);
});

it("requires the signed-in email account's password and a valid GitHub token", async () => {
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  auth.getUser.mockResolvedValueOnce(null);
  expect((await request()).status).toBe(401);
  auth.verifyRequestOrigin.mockImplementationOnce(() => {
    throw new Error();
  });
  expect((await request(link)).status).toBe(403);
  expect((await request({ ...link, githubId: 123 })).status).toBe(400);
  expect((await request({ ...link, password: undefined })).status).toBe(403);
  auth.login.mockRejectedValueOnce(new Error("bad password")).mockResolvedValueOnce(github);
  expect((await request(link)).status).toBe(403);
  expect((await request(link)).status).toBe(403);
  expect(fetcher).not.toHaveBeenCalled();
  fetcher.mockResolvedValueOnce(new Response(null, { status: 401 }));
  expect((await request(link)).status).toBe(502);
  expect(blobs.size).toBe(0);
  fetcher.mockResolvedValueOnce(Response.json({ id: 456, login: "parkvisitor" }));
  expect(await (await request(link)).json()).toMatchObject({ githubId: 456, login: "parkvisitor" });
  expect(fetcher).toHaveBeenLastCalledWith(
    "https://api.github.com/user",
    expect.objectContaining({
      headers: expect.objectContaining({ Authorization: "Bearer " + link.token }),
    }),
  );
  expect((await request(link)).status).toBe(409);
  expect(JSON.stringify([...blobs])).not.toMatch(
    /test-oauth-token|example-pass|private@example.org|email-account/,
  );
});

it("shares credit and history between verified identities and separates them again on unlink", async () => {
  await connect(github.id, { githubId: 123 });
  const first = { number: 10, submittedAt: "2026-03-02", batchKey: "a" };
  blobs.set(receiptKey(email.id, "park", "a"), first);
  blobs.set(receiptKey(github.id, "park", "b"), {
    ...first,
    number: 11,
    submittedAt: "2026-03-03",
  });
  blobs.set("github/123/12", { number: 12, submittedAt: "2026-03-04", title: "PR from a fork" });
  blobs.set("github/456/13", { number: 13, submittedAt: "2026-03-05", title: "Other author" });
  expect(await listHistory(email)).toHaveLength(1);
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: 123, login: "rider" })));
  await request(link);
  expect(await listHistory(email)).toMatchObject([
    { title: "PR from a fork" },
    { entries: [{ number: 11, batchKey: undefined }] },
    { entries: [first] },
  ]);
  expect(await listHistory(email, "park")).toHaveLength(1);
  expect((await profileFor(github)).credit).toBe("Rider");
  expect((await profileFor(email)).credit).toBe("Rider");
  expect((await request({ action: "unlink" })).status).toBe(200);
  expect(await listHistory(email)).toMatchObject([{ entries: [first] }]);
  expect(await listHistory(github)).toHaveLength(2);
  expect((await profileFor(email)).credit).toBe("Visitor");
});
