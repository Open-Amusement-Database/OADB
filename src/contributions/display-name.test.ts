import { afterEach, beforeEach, expect, it, vi } from "vitest";
import profile from "../../netlify/functions/contributor-profile";
import { identityKey } from "./profiles";
import { profileId } from "./github";

const auth = vi.hoisted(() => ({ getUser: vi.fn(), verifyRequestOrigin: vi.fn(), login: vi.fn() }));
vi.mock("@netlify/identity", () => auth);
const repos = { getContent: vi.fn(), createOrUpdateFileContents: vi.fn(), getCommit: vi.fn() };
const git = { createTree: vi.fn(), createCommit: vi.fn(), createRef: vi.fn() };
const pulls = { create: vi.fn(), list: vi.fn() };
vi.mock("./github", async (original) => ({
  ...(await original<typeof import("./github")>()),
  githubApp: () => ({ rest: { repos, git, pulls } }),
}));
const blobs = new Map<string, { data: unknown; etag: string }>();
let revision = 0;
vi.mock("@netlify/blobs", () => ({
  getStore: () => ({
    get: async (key: string) => blobs.get(key)?.data ?? null,
    getWithMetadata: async (key: string) => blobs.get(key) ?? null,
    setJSON: async (
      key: string,
      data: unknown,
      options: { onlyIfMatch?: string; onlyIfNew?: boolean },
    ) => {
      const current = blobs.get(key);
      if (options.onlyIfNew ? !!current : options.onlyIfMatch !== current?.etag)
        return { modified: false };
      const etag = String(++revision);
      blobs.set(key, { data, etag });
      return { modified: true, etag };
    },
  }),
}));

const account = {
  id: "private-login",
  email: "private@example.org",
  userMetadata: { oadb_credit: "Untrusted" },
};
const id = profileId(account.id);
const existing = { id, name: "Old", url: "https://example.org/profile" };
const file = (record = existing, sha = "old-version") => ({
  data: { type: "file", sha, content: Buffer.from(JSON.stringify(record)).toString("base64") },
});
const verdict = (choice: string) =>
  Response.json({
    model: "jev-latest",
    answers: { moderation: { type: "choice", choice } },
    usage: {},
  });
const gateway = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
function send(name?: string, reviewSlot?: number, extra?: object) {
  return profile(
    new Request(
      "https://oadb.fyi/api/profile",
      name === undefined
        ? undefined
        : {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "credit", name, reviewSlot, ...extra }),
          },
    ),
  );
}

beforeEach(() => {
  blobs.clear();
  auth.getUser.mockResolvedValue(account);
  vi.stubGlobal("fetch", gateway);
  vi.stubEnv("TYPESAFE_API_KEY", "gateway-key");
  vi.stubEnv("TYPESAFE_BASE_URL", "https://gateway.example/typesafe");
  gateway.mockImplementation(async () => verdict("Allow"));
  repos.getContent.mockResolvedValue(file());
});
afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("checks just the proposed name via Netlify Jev and commits one validated file against its version", async () => {
  expect(await (await send("  Éloïse ")).json()).toEqual({ credit: "Éloïse" });
  const [url, init] = gateway.mock.calls[0];
  expect(String(url)).toBe("https://gateway.example/typesafe/v1/systemone");
  expect(new Headers(init.headers).get("authorization")).toBe("Bearer gateway-key");
  const payload = JSON.parse(String(init.body));
  expect(payload).toMatchObject({
    model: "jev-latest",
    state: { username: "Éloïse" },
    questions: {
      moderation: {
        type: "choice",
        criteria: {
          Allow: "Clearly acceptable.",
          Reject: "Clearly offensive.",
          Review: "Ambiguous or potentially offensive.",
        },
      },
    },
  });
  expect(payload.questions.moderation.instructions).toContain(
    "Allow innocent names containing coincidental offensive substrings.",
  );
  expect(JSON.stringify(payload)).not.toContain("private");
  const write = repos.createOrUpdateFileContents.mock.calls[0][0];
  expect(write).toMatchObject({
    branch: "main",
    sha: "old-version",
    path: "src/content/contributors/" + id + ".json",
  });
  expect(JSON.parse(Buffer.from(write.content, "base64").toString())).toEqual({
    ...existing,
    name: "Éloïse",
  });
  expect(pulls.create).not.toHaveBeenCalled();
});

it("moderates first names too and ignores edited Identity names or forged profile IDs", async () => {
  repos.getContent.mockRejectedValue(Object.assign(new Error(), { status: 404 }));
  expect(await (await send()).json()).toEqual({ credit: "" });
  expect((await send("A", undefined, { id: "github-456" })).status).toBe(400);
  const githubId = 123;
  blobs.set("links/" + identityKey(account.id), { data: { githubId }, etag: "v1" });
  expect(await (await send("First")).json()).toMatchObject({ githubId, credit: "First" });
  const write = repos.createOrUpdateFileContents.mock.calls[0][0];
  expect(write.path).toBe("src/content/contributors/github-123.json");
  expect(JSON.parse(Buffer.from(write.content, "base64").toString())).toEqual({
    id: "github-123",
    name: "First",
    url: "https://oadb.fyi/contributors/github-123",
  });
  expect(gateway).toHaveBeenCalledOnce();
});

it("skips unchanged names and blocks unsigned, cross-origin and invalid requests before spending", async () => {
  expect((await send("Old")).status).toBe(200);
  auth.getUser.mockResolvedValueOnce(null);
  expect((await send("Visitor")).status).toBe(401);
  auth.verifyRequestOrigin.mockImplementationOnce(() => {
    throw new Error();
  });
  expect((await send("Visitor")).status).toBe(403);
  expect((await send("  ")).status).toBe(400);
  expect((await send("A\nB")).status).toBe(400);
  vi.stubEnv("TYPESAFE_BASE_URL", "");
  expect((await send("Visitor")).status).toBe(503);
  expect(gateway).not.toHaveBeenCalled();
  expect(blobs.size).toBe(0);
});

it("never publishes rejected names or invalid responses and never retries failed Jev calls", async () => {
  gateway
    .mockResolvedValueOnce(verdict("Reject"))
    .mockResolvedValueOnce(verdict("unexpected"))
    .mockResolvedValueOnce(new Response(null, { status: 503 }));
  expect((await send("Bad")).status).toBe(422);
  expect((await send("Bad", 1)).status).toBe(409);
  expect((await send("Invalid")).status).toBe(503);
  expect((await send("Failure")).status).toBe(503);
  expect(gateway).toHaveBeenCalledTimes(3);
  expect(repos.createOrUpdateFileContents).not.toHaveBeenCalled();
  expect(git.createRef).not.toHaveBeenCalled();
});

it("opens a public review PR only after an explicit request for the same name, account and version", async () => {
  gateway.mockResolvedValueOnce(verdict("Review"));
  const name = "Ambiguous";
  expect(await (await send(name)).json()).toEqual({ credit: "Old", reviewSlot: 1 });
  expect(JSON.stringify([...blobs])).not.toContain(name);
  expect(git.createRef).not.toHaveBeenCalled();
  expect((await send("Different", 1)).status).toBe(409);
  auth.getUser.mockResolvedValueOnce({ id: "other" });
  repos.getContent.mockResolvedValueOnce(file({ ...existing, id: profileId("other") }));
  expect((await send(name, 1)).status).toBe(409);
  repos.getContent.mockResolvedValueOnce(file(existing, "changed"));
  expect((await send(name, 1)).status).toBe(409);
  const url = "https://github.com/Open-Amusement-Database/OADB/pull/42";
  repos.getCommit.mockResolvedValue({
    data: { sha: "main-head", commit: { tree: { sha: "base" } } },
  });
  git.createTree.mockResolvedValue({ data: { sha: "tree" } });
  git.createCommit.mockResolvedValue({ data: { sha: "commit" } });
  pulls.list.mockResolvedValueOnce({ data: [] }).mockResolvedValue({ data: [{ html_url: url }] });
  pulls.create.mockResolvedValue({ data: { html_url: url } });
  for (let retry = 0; retry < 2; retry++) {
    expect(await (await send(name, 1)).json()).toEqual({ credit: "Old", reviewUrl: url });
  }
  expect(pulls.create).toHaveBeenCalledOnce();
  expect(pulls.create).toHaveBeenCalledWith(
    expect.objectContaining({ base: "main", head: expect.stringMatching(/^name-reviews\//) }),
  );
  expect(gateway).toHaveBeenCalledOnce();
  expect(git.createRef).toHaveBeenCalledOnce();
  expect(repos.createOrUpdateFileContents).not.toHaveBeenCalled();
  pulls.list.mockResolvedValueOnce({ data: [{ state: "closed", html_url: url }] });
  expect((await send(name, 1)).status).toBe(409);
  repos.getContent.mockResolvedValue(file({ ...existing, name }));
  expect(await (await send()).json()).toEqual({ credit: name });
});

it("expires review consent at midnight UTC without calling Jev again or publishing a name", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-03-01T23:59:59Z"));
  gateway.mockResolvedValueOnce(verdict("Review"));
  expect(await (await send("Unclear")).json()).toEqual({ credit: "Old", reviewSlot: 1 });
  vi.setSystemTime(new Date("2026-03-02T00:00:00Z"));
  expect((await send("Unclear", 1)).status).toBe(409);
  expect(gateway).toHaveBeenCalledOnce();
  expect(git.createRef).not.toHaveBeenCalled();
  expect(repos.createOrUpdateFileContents).not.toHaveBeenCalled();
});

it("limits concurrent checks across linked identities and reuses slots on the next UTC day", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-03-01T23:59:59Z"));
  const users = [account, { id: "second" }];
  for (const user of users)
    blobs.set("links/" + identityKey(user.id), { data: { githubId: 123 }, etag: "link" });
  repos.getContent.mockResolvedValue(file({ ...existing, id: "github-123" }));
  gateway.mockImplementation(async () => verdict("Reject"));
  const calls = Array.from({ length: 10 }, (_, i) => {
    auth.getUser.mockResolvedValueOnce(users[i % 2]);
    return send("Attempt " + i);
  });
  const responses = await Promise.all(calls);
  expect(responses.filter((r) => r.status === 429)).toHaveLength(5);
  expect(gateway).toHaveBeenCalledTimes(5);
  vi.setSystemTime(new Date("2026-03-02T00:00:00Z"));
  expect((await send("Tomorrow")).status).toBe(422);
  expect(gateway).toHaveBeenCalledTimes(6);
  expect(blobs.size).toBe(7);
});
