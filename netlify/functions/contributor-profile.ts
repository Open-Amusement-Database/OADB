import { getUser, login, verifyRequestOrigin } from "@netlify/identity";
import { z } from "zod";
import { connect, disconnect, profileFor, profileStore } from "../../src/contributions/profiles";
import { publicCredit } from "../../src/contributions/credit";

const action = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("link"),
    token: z.string().regex(/^[A-Za-z0-9_-]{10,512}$/),
    password: z.string().max(4096).optional(),
  }),
  z.strictObject({ action: z.literal("unlink") }),
  z.strictObject({ action: z.literal("credit") }),
]);

const headers = { "Cache-Control": "private, no-store" };
function error(message: string, status = 400) {
  return Response.json({ error: message }, { status, headers });
}

export default async function profile(request: Request) {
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
  const current = await profileFor(user);
  if (request.method === "GET") return Response.json(current, { headers });
  const parsed = action.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return error("Invalid profile request.");
  const data = parsed.data;

  if (data.action === "link") {
    if (current.githubId) return error("Unlink the current GitHub account first.", 409);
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
    const credit = publicCredit(user);
    if (credit) await profileStore().set("names/" + account.data.id, credit, { onlyIfNew: true });
  } else if (data.action === "unlink") {
    if (current.githubId) await disconnect(user.id, current.githubId);
  } else if (current.githubId) {
    // The local name stays with this login when it leaves a shared profile.
    const name = publicCredit(user);
    if (!name) return error("Choose a public name first.");
    await profileStore().set("names/" + current.githubId, name);
  }
  return Response.json(await profileFor(user), { headers });
}
export const config = { path: "/api/profile" };
