import { z } from "zod";
import type { ContributionCatalog } from "./catalog";
import { recordKey } from "./model";
import { checkProposal, getSubject, proposal, target } from "./proposal";

const search = z.strictObject({
  query: z.string().trim().min(1).max(240).describe("Name or stable ID, for example Python"),
  collection: z.enum(["parks", "attractions", "organizations"]).optional(),
  parkId: recordKey.optional().describe("Limit attraction matches to this park ID"),
});

function searchCatalog(data: ContributionCatalog, input: z.infer<typeof search>) {
  const q = input.query.toLowerCase();
  const parks = new Map(data.parks.filter((p) => !p.draft).map((p) => [p.id, p]));
  const results = [];
  for (const collection of ["parks", "attractions", "organizations"] as const) {
    if (input.collection && collection !== input.collection) continue;
    for (const item of data[collection] ?? []) {
      if ("draft" in item && item.draft) continue;
      const parkId = "parkId" in item ? item.parkId : undefined;
      if (input.parkId && input.parkId !== parkId) continue;
      if (parkId && !parks.has(parkId)) continue;
      if (item.id !== q && !item.name.toLowerCase().includes(q)) continue;
      results.push({
        collection,
        id: item.id,
        name: item.name,
        parkId,
        park: parkId ? parks.get(parkId)?.name : undefined,
        locality: "locality" in item ? item.locality : undefined,
      });
    }
  }
  const rank = (r: { id: string; name: string }) =>
    r.id === q ? 0 : r.name.toLowerCase() === q ? 1 : 2;
  results.sort((a, b) => rank(a) - rank(b));
  return { matches: results.slice(0, 20), total: results.length };
}

export function contributionTools(origin: string, load: () => Promise<ContributionCatalog>) {
  function tool<S extends z.ZodObject>(
    name: string,
    description: string,
    schema: S,
    run: (catalog: ContributionCatalog, input: z.output<S>) => object,
  ) {
    return {
      name,
      description,
      schema,
      async execute(raw: unknown) {
        const input = schema.parse(raw);
        return run(await load(), input);
      },
    };
  }
  return [
    tool(
      "search_oadb",
      "Find published parks, attractions and organizations by name or ID. Resolve ambiguous rides by parkId.",
      search,
      searchCatalog,
    ),
    tool(
      "get_oadb_entity",
      "Inspect published name, location and ride details before proposing an edit. The record URL links to the full JSON and sources.",
      target,
      (catalog, input) => {
        const subject = getSubject(catalog, input);
        return {
          ...subject,
          recordUrl: "https://github.com/Open-Amusement-Database/OADB/blob/main/" + subject.path,
        };
      },
    ),
    tool(
      "prepare_contribution",
      "Prepare a sourced edit for a park or attraction. Return the reviewUrl to the contributor to check, sign in and submit. Nothing is published. Only include public information.",
      proposal,
      (catalog, input) => {
        const subject = checkProposal(catalog, input);
        const url = new URL("/contribute", origin);
        url.searchParams.set(input.collection, subject.id);
        // Open a new editor even when the contributor is already viewing this subject.
        url.searchParams.set("prepare", crypto.randomUUID());
        url.hash =
          "suggestion=" +
          encodeURIComponent(JSON.stringify(input)).replaceAll("(", "%28").replaceAll(")", "%29");
        return {
          subject: subject.name,
          reviewUrl: url.href,
          nextStep:
            "Open the link to check the edits, add public credit and submit for review. Nothing has been submitted.",
        };
      },
    ),
  ];
}
