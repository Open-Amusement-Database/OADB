import { loadSearchIndex } from "../../src/lib/load-search-index";
import { searchEntries } from "../../src/lib/search";

export default async function autocomplete(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.trim();
  const limit = Number(url.searchParams.get("limit") ?? 8);
  if (!query || query.length > 100 || (limit !== 8 && limit !== 30)) {
    return Response.json(
      { error: "Use 1–100 characters and a limit of 8 or 30." },
      { status: 400 },
    );
  }

  const index = await loadSearchIndex(url);
  const { matches, total } = searchEntries(index, query, { limit });
  const results = matches.map(({ name, url, type, context }) => ({ name, url, type, context }));
  return Response.json(
    { results, total },
    {
      headers: {
        "Cache-Control": "public, max-age=300",
        "Netlify-CDN-Cache-Control": "public, s-maxage=86400",
        "Netlify-Vary": "query=q|limit",
      },
    },
  );
}

export const config = {
  path: "/api/autocomplete",
  method: "GET",
  rateLimit: {
    action: "rate_limit",
    aggregateBy: ["ip", "domain"],
    windowLimit: 300,
    windowSize: 60,
  },
};
