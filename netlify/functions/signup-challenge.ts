import { createChallenge } from "../../src/contributions/verification";

export default async function signupChallenge(request: Request) {
  if (!process.env.OADB_POW_SECRET) return new Response(null, { status: 503 });
  const body = await request.json().catch(() => null);
  const email = body?.email;
  if (typeof email !== "string" || email.length > 320 || !email.includes("@"))
    return new Response(null, { status: 400 });
  return Response.json(createChallenge("signup", email.trim().toLowerCase()), {
    headers: { "Cache-Control": "no-store" },
  });
}

export const config = {
  path: "/api/signup-challenge",
  method: "POST",
  rateLimit: {
    action: "rate_limit",
    aggregateBy: ["ip", "domain"],
    windowLimit: 30,
    windowSize: 60,
  },
};
