import { createHmac, timingSafeEqual } from "node:crypto";
import { historyStore, type ReviewStatus } from "../../src/contributions/history";

const repository = "Open-Amusement-Database/OADB";

export default async function webhook(request: Request) {
  if (request.method !== "POST")
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  const secret = process.env.OADB_GITHUB_WEBHOOK_SECRET;
  if (!secret) return new Response(null, { status: 503 });
  const signature = request.headers.get("x-hub-signature-256") ?? "";
  const bytes = Buffer.from(await request.arrayBuffer());
  const expected = createHmac("sha256", secret).update(bytes).digest();
  if (
    !/^sha256=[0-9a-f]{64}$/.test(signature) ||
    !timingSafeEqual(expected, Buffer.from(signature.slice(7), "hex"))
  )
    return new Response(null, { status: 401 });

  const done = new Response(null, { status: 204 });
  if (request.headers.get("x-github-event") !== "pull_request") return done;
  let event;
  try {
    event = JSON.parse(bytes.toString("utf8"));
  } catch {
    return new Response(null, { status: 400 });
  }
  const pull = event?.pull_request;
  if (
    !["opened", "edited", "closed", "reopened"].includes(event?.action) ||
    event.repository?.full_name !== repository ||
    event.repository.private === true ||
    pull?.base?.ref !== "main" ||
    !Number.isSafeInteger(pull.number) ||
    !Number.isFinite(Date.parse(pull.updated_at))
  )
    return done;

  const app =
    pull.head?.repo?.full_name === repository &&
    /^contributions\/[a-f0-9]{32}$/.test(pull.head.ref);
  if (app) {
    if (!["closed", "reopened"].includes(event.action)) return done;
  } else if (
    pull.user?.type !== "User" ||
    !Number.isSafeInteger(pull.user.id) ||
    typeof pull.title !== "string" ||
    !Number.isFinite(Date.parse(pull.created_at))
  )
    return done;

  const status: ReviewStatus = pull.merged
    ? "merged"
    : event.action === "closed" || pull.state === "closed"
      ? "closed"
      : "pending";
  const updatedAt = Date.parse(pull.updated_at);
  const store = historyStore();
  // For forks the author is pull.user, not the person who merged or edited the PR.
  const key = app ? "reviews/" + pull.number : "github/" + pull.user.id + "/" + pull.number;
  const record = app
    ? { status, updatedAt }
    : {
        status,
        updatedAt,
        number: pull.number,
        title: pull.title,
        submittedAt: pull.created_at,
        url: "https://github.com/" + repository + "/pull/" + pull.number,
      };
  // A redelivery can arrive after a reopen. Never roll back a newer decision.
  const current = await store.getWithMetadata(key, { type: "json" });
  if (current && (current.data.status === "merged" || current.data.updatedAt > updatedAt))
    return done;
  const result = await store.setJSON(
    key,
    record,
    current ? { onlyIfMatch: current.etag } : { onlyIfNew: true },
  );
  return result.modified ? done : new Response(null, { status: 409 });
}

export const config = { path: "/api/contributions/webhook" };
