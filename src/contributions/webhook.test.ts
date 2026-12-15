import { createHmac } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import webhook from "../../netlify/functions/contribution-webhook";

const store = vi.hoisted(() => ({ setJSON: vi.fn(), getWithMetadata: vi.fn() }));
vi.mock("@netlify/blobs", () => ({ getStore: () => store }));
const repository = { full_name: "Open-Amusement-Database/OADB" };
const pull = {
  head: { ref: "contributions/" + "a".repeat(32), repo: repository },
  base: { ref: "main" },
  number: 42,
  updated_at: "2026-03-01T10:00:00Z",
};
function deliver(action = "closed", pr = pull, secret = "secret", event = "pull_request") {
  const body = JSON.stringify({ action, repository, pull_request: pr });
  return webhook(
    new Request("https://oadb.fyi/api/contributions/webhook", {
      method: "POST",
      body,
      headers: {
        "x-github-event": event,
        "x-hub-signature-256": "sha256=" + createHmac("sha256", secret).update(body).digest("hex"),
      },
    }),
  );
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

it("accepts only signed events for OADB contribution branches", async () => {
  vi.stubEnv("OADB_GITHUB_WEBHOOK_SECRET", "");
  expect((await deliver()).status).toBe(503);
  vi.stubEnv("OADB_GITHUB_WEBHOOK_SECRET", "secret");
  expect((await deliver("closed", pull, "incorrect")).status).toBe(401);
  expect((await deliver("closed", pull, "secret", "ping")).status).toBe(204);
  await deliver("closed", { ...pull, head: { ...pull.head, repo: { full_name: "fork/OADB" } } });
  await deliver("closed", { ...pull, head: { ...pull.head, ref: "other" } });
  await deliver("synchronize");
  expect(store.getWithMetadata).not.toHaveBeenCalled();
  expect(store.setJSON).not.toHaveBeenCalled();
});

it("distinguishes merges from closures and ignores older deliveries after reopening", async () => {
  vi.stubEnv("OADB_GITHUB_WEBHOOK_SECRET", "secret");
  store.setJSON.mockResolvedValue({ modified: true });
  const updatedAt = Date.parse(pull.updated_at);
  const merged = { ...pull, merged: true };
  expect((await deliver("closed", merged)).status).toBe(204);
  expect(store.setJSON).toHaveBeenLastCalledWith(
    "reviews/42",
    { status: "merged", updatedAt },
    { onlyIfNew: true },
  );
  await deliver();
  expect(store.setJSON).toHaveBeenLastCalledWith(
    "reviews/42",
    { status: "closed", updatedAt },
    { onlyIfNew: true },
  );
  store.getWithMetadata.mockResolvedValue({ data: { updatedAt }, etag: "v1" });
  await deliver("reopened");
  expect(store.setJSON).toHaveBeenLastCalledWith(
    "reviews/42",
    { status: "pending", updatedAt },
    { onlyIfMatch: "v1" },
  );
  store.getWithMetadata.mockResolvedValue({ data: { updatedAt: updatedAt + 1000 } });
  await deliver();
  expect(store.setJSON).toHaveBeenCalledTimes(3);
});

it("records fork PRs under the GitHub author and ignores other bots", async () => {
  vi.stubEnv("OADB_GITHUB_WEBHOOK_SECRET", "secret");
  store.setJSON.mockResolvedValue({ modified: true });
  const manual = {
    ...pull,
    title: "Add missing ride",
    user: { id: 123, type: "User" },
    created_at: "2026-03-01T09:00:00Z",
    head: { ref: "new-ride", repo: { full_name: "fork/OADB" } },
  };
  await deliver("opened", manual);
  expect(store.setJSON).toHaveBeenLastCalledWith(
    "github/123/42",
    expect.objectContaining({
      title: manual.title,
      submittedAt: manual.created_at,
      status: "pending",
      url: "https://github.com/Open-Amusement-Database/OADB/pull/42",
    }),
    { onlyIfNew: true },
  );
  const merged = { ...manual, merged: true };
  await deliver("closed", merged);
  expect(store.setJSON).toHaveBeenLastCalledWith(
    "github/123/42",
    expect.objectContaining({ status: "merged" }),
    { onlyIfNew: true },
  );
  const bot = { ...manual, user: { id: 123, type: "Bot" } };
  await deliver("opened", bot);
  expect(store.setJSON).toHaveBeenCalledTimes(2);
});
