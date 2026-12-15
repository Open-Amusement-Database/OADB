import { getUser, login, verifyRequestOrigin } from "@netlify/identity";
import { z } from "zod";
import { connect, disconnect, profileFor, linkFor } from "../../src/contributions/profiles";
import { nameChange, changeName } from "../../src/contributions/display-name";
import { ContributionError, profileId, hasStatus } from "../../src/contributions/github";

const action = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("link"),
    token: z.string().regex(/^[A-Za-z0-9_-]{10,512}$/),
    password: z.string().max(4096).optional(),
  }),
  z.strictObject({ action: z.literal("unlink") }),
  nameChange,
]);

const headers = { "Cache-Control": "private, no-store" };
function error(message: string, status = 400) {
  return Response.json({ error: message }, { status, headers });
}

export default async function profile(request: Request) {
  try {
    return await handle(request);
  } catch (reason) {
    if (reason instanceof ContributionError) return error(reason.message, reason.status);
    if (hasStatus(reason, 409) || hasStatus(reason, 422))
      return error("GitHub couldn’t save that profile. Reload and try again.", 409);
    return error("The profile service is unavailable. Try again later.", 503);
  }
}

async function handle(request: Request) {
  if (!["GET", "POST"].includes(request.method)) return new Response(null, { status: 405 });
  if (request.method === "POST") {
    try {
      verifyRequestOrigin(request);
    } catch {
      return error("Open your OADB profile to make changes.", 403);
    }
  }
  const user = await getUser();
  if (!user) return error("Sign in to manage your profile.", 401);
  if (request.method === "GET") return Response.json(await profileFor(user), { headers });
  const parsed = action.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return error("Invalid profile request.");
  const data = parsed.data;

  const current = await linkFor(user);
  if (data.action === "credit") {
    const result = await changeName(profileId(user.id, current?.githubId), data);
    return Response.json({ ...current, ...result }, { headers });
  }
  if (data.action === "link") {
    if (current?.githubId) return error("Unlink the current GitHub account first.", 409);
    if (user.provider !== "github") {
      if (!user.email || !data.password) return error("Enter your OADB password.", 403);
      const authenticated = await login(user.email, data.password).catch(() => null);
      if (authenticated?.id !== user.id)
        return error("Check your OADB password and try again.", 403);
    }
    // Never use a submitted username, avatar or account ID as proof of ownership.
    const response = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: "Bearer " + data.token,
        Accept: "application/vnd.github+json",
        "User-Agent": "OADB",
      },
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    }).catch(() => null);
    if (!response?.ok)
      return error("GitHub couldn’t verify the account. Try connecting again.", 502);
    const account = z
      .object({ id: z.number().int().positive(), login: z.string().min(1) })
      .safeParse(await response.json().catch(() => null));
    if (!account.success) return error("GitHub did not return a valid account.", 502);
    await connect(user.id, { githubId: account.data.id, login: account.data.login });
  } else if (current?.githubId) {
    await disconnect(user.id, current.githubId);
  }
  return Response.json(await profileFor(user), { headers });
}
export const config = { path: "/api/profile" };
