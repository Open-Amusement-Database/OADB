import { getUser } from "@netlify/identity";
import { recordKey } from "../../src/contributions/model";
import { isToday, listHistory } from "../../src/contributions/history";

export default async function history(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  if (request.method !== "GET")
    return new Response(null, { status: 405, headers: { Allow: "GET" } });
  const user = await getUser();
  if (!user) return new Response(null, { status: 401, headers });
  const params = new URL(request.url).searchParams;
  if (!params.has("parkId")) return Response.json(await listHistory(user), { headers });
  const park = recordKey.safeParse(params.get("parkId"));
  if (!park.success) return new Response(null, { status: 400, headers });
  const history = await listHistory(user, park.data);
  const options = history.flatMap((item) => {
    if (!("entries" in item)) return [];
    const { status, entries } = item;
    const first = entries[0];
    if (
      status !== "pending" ||
      !first.batchKey ||
      !isToday(first.submittedAt, params.get("timeZone") ?? "")
    )
      return [];
    return [
      { key: first.batchKey, number: first.number, subject: first.subject, count: entries.length },
    ];
  });
  return Response.json(options, { headers });
}

export const config = { path: "/api/contributions/history" };
