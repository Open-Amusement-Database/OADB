import type { APIRoute } from "astro";

const TYPE_TO_QID: Record<string, string> = {
  organization: "Q43229",
  resort: "Q1207283",
  park: "Q194195",
  attraction: "Q570116",
};

const SPARQL_ENDPOINT = "https://query.wikidata.org/sparql";

function escapeSparqlLiteral(input: string): string {
  return input.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function buildQuery(searchTerm: string, type: string, limit: number): string {
  const escaped = escapeSparqlLiteral(searchTerm);
  const typeClause = TYPE_TO_QID[type]
    ? `?item wdt:P31/wdt:P279* wd:${TYPE_TO_QID[type]} .`
    : "";

  return `
PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX schema: <http://schema.org/>

SELECT DISTINCT ?item ?itemLabel ?description WHERE {
  ${typeClause}
  ?item rdfs:label ?itemLabel .
  FILTER(LANG(?itemLabel) = "en")
  FILTER(CONTAINS(LCASE(?itemLabel), LCASE("${escaped}")))
  OPTIONAL {
    ?item schema:description ?description .
    FILTER(LANG(?description) = "en")
  }
  FILTER(STRSTARTS(STR(?item), "http://www.wikidata.org/entity/Q"))
}
LIMIT ${limit}
`;
}

export const GET: APIRoute = async ({ request }) => {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  const type = (url.searchParams.get("type") ?? "").trim().toLowerCase();
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit") ?? "10"), 1), 25);

  if (!q) {
    return new Response(JSON.stringify({ error: "Missing query parameter 'q'" }), {
      status: 400,
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  }

  const query = buildQuery(q, type, limit);
  const endpointUrl = `${SPARQL_ENDPOINT}?format=json&query=${encodeURIComponent(query)}`;

  const response = await fetch(endpointUrl, {
    headers: {
      accept: "application/sparql-results+json",
      "user-agent": "oadb/0.1 (+https://github.com/example/oadb)",
    },
  });

  if (!response.ok) {
    const text = await response.text();
    return new Response(JSON.stringify({ error: "Wikidata request failed", detail: text }), {
      status: 502,
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  }

  const payload = (await response.json()) as {
    results?: { bindings?: Array<Record<string, { value: string }>> };
  };

  const items = (payload.results?.bindings ?? []).map((binding) => {
    const uri = binding.item?.value ?? "";
    const qid = uri.split("/").pop() ?? "";
    return {
      qid,
      uri,
      label: binding.itemLabel?.value ?? qid,
      description: binding.description?.value ?? "",
    };
  });

  return new Response(JSON.stringify({ items, queryInfo: { q, type, limit } }), {
    headers: { "content-type": "application/json; charset=utf-8" },
  });
};
