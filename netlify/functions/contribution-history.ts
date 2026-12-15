import { getUser } from "@netlify/identity";
import { listHistory } from "../../src/contributions/history";

export default async function history(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  if (request.method !== "GET")
    return new Response(null, { status: 405, headers: { Allow: "GET" } });
  const user = await getUser();
  if (!user) return new Response(null, { status: 401, headers });
  return Response.json(await listHistory(user.id), { headers });
}

export const config = { path: "/api/contributions/history" };
