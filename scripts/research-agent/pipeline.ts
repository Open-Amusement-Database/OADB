import type { JsonRecord, ResearchSource } from "./entity";
import type { ComplianceCheck } from "./prompt";

export interface ResearchTask {
  id: string;
  title: string;
  objective: string;
  searchGuidance: string[];
}

export interface ResearchPlan {
  summary: string;
  tasks: ResearchTask[];
}

export interface ResearchFinding {
  claim: string;
  details: string;
  sourceUrls: string[];
}

export interface WorkerResearchResult {
  taskId: string;
  summary: string;
  findings: ResearchFinding[];
  sources: ResearchSource[];
  complianceChecks: ComplianceCheck[];
  limitations: string[];
}

const SOURCE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["name", "url", "description", "category"],
  properties: {
    name: { type: "string" },
    url: { type: "string" },
    description: { type: ["string", "null"] },
    category: {
      type: "string",
      enum: ["official", "government", "primary", "news", "database", "other"],
    },
  },
} as const;

const COMPLIANCE_CHECK_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["domain", "robotsUrl", "termsUrl", "decision", "notes"],
  properties: {
    domain: { type: "string" },
    robotsUrl: { type: ["string", "null"] },
    termsUrl: { type: ["string", "null"] },
    decision: { type: "string", enum: ["allowed", "discoveryOnly", "avoid"] },
    notes: { type: "string" },
  },
} as const;

export const RESEARCH_PLAN_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "tasks"],
  properties: {
    summary: { type: "string" },
    tasks: {
      type: "array",
      minItems: 2,
      maxItems: 4,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "title", "objective", "searchGuidance"],
        properties: {
          id: { type: "string", pattern: "^[a-z][a-z0-9-]{1,40}$" },
          title: { type: "string" },
          objective: { type: "string" },
          searchGuidance: {
            type: "array",
            minItems: 1,
            maxItems: 8,
            items: { type: "string" },
          },
        },
      },
    },
  },
} as const;

export const WORKER_RESEARCH_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["taskId", "summary", "findings", "sources", "complianceChecks", "limitations"],
  properties: {
    taskId: { type: "string" },
    summary: { type: "string" },
    findings: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["claim", "details", "sourceUrls"],
        properties: {
          claim: { type: "string" },
          details: { type: "string" },
          sourceUrls: {
            type: "array",
            minItems: 1,
            items: { type: "string" },
          },
        },
      },
    },
    sources: {
      type: "array",
      items: SOURCE_SCHEMA,
    },
    complianceChecks: {
      type: "array",
      items: COMPLIANCE_CHECK_SCHEMA,
    },
    limitations: {
      type: "array",
      items: { type: "string" },
    },
  },
} as const;

export function createResearchPlanPrompt({
  collection,
  entity,
  inquiry,
}: {
  collection: string;
  entity: JsonRecord;
  inquiry: string;
}) {
  return `
You plan focused research for OADB, an open amusement database.

Inquiry:
${inquiry}

Target collection:
${collection}

Current entity:
${JSON.stringify(entity, null, 2)}

Split the inquiry into 2-4 independent research tasks. Each task will be run by a separate web
research worker with no knowledge of the other tasks. Cover distinct concerns such as current
identity and location, ownership/operation, history, attractions or facilities, and classification
only when relevant to this entity and inquiry. When relevant, assign technical details such as
manufacturers, models, dimensions, capacity, construction, and ride changes to a task. Avoid
overlapping tasks. Give each worker concrete official-source and regional enthusiast/trade-press
search guidance. Planning does not itself research or assert facts.
`.trim();
}

export function createWorkerResearchPrompt({
  entityName,
  inquiry,
  task,
}: {
  entityName: string;
  inquiry: string;
  task: ResearchTask;
}) {
  return `
You are one evidence-gathering worker for OADB.

Entity:
${entityName}

Overall inquiry:
${inquiry}

Your task:
${JSON.stringify(task, null, 2)}

Research only this task with web search. Prefer official entity/operator/manufacturer pages,
government records, and primary sources. Return factual findings rather than OADB patches.
Every finding must cite exact URLs included in sources. Do not infer unsupported facts.

For technical details that official sources omit, actively look for reputable enthusiast and trade
publications in the park's country, region, and language. Examples include Looopings for Dutch and
Belgian parks and Blooloop for international industry reporting; find equivalent established local
publications elsewhere. Corroborate consequential claims where practical, clearly identify reported
rather than officially confirmed details, and avoid unsourced forums, social posts, and copied
aggregator articles.

Do not systematically extract online databases or fan databases. Before relying on an online
database, inspect its terms and robots.txt and record the decision. Wikidata is CC0 and
OpenStreetMap is ODbL with attribution, so those two are pre-approved. Treat RCDB as a discovery
lead unless its reuse terms have been checked and permit the use. Treat Google Maps and Google
business listings as discovery-only: never include them in sources or use them as evidence.
Coordinates and administrative hierarchy are supplied separately from OpenStreetMap.
Terms-of-use and robots.txt URLs belong only in complianceChecks; never include them in sources or
use them to support a factual finding about the entity.
`.trim();
}

export function createWorkerRecoveryPrompt({
  entityName,
  inquiry,
  task,
  partialOutputs,
  consultedUrls,
}: {
  entityName: string;
  inquiry: string;
  task: ResearchTask;
  partialOutputs: string[];
  consultedUrls: string[];
}) {
  return `
You are recovering an OADB research task whose previous worker ran out of time, output tokens, or
tool calls before returning a complete result.

Entity:
${entityName}

Overall inquiry:
${inquiry}

Original task:
${JSON.stringify(task, null, 2)}

Partial output retained from previous attempts:
${partialOutputs.length > 0 ? partialOutputs.join("\n\n--- NEXT ATTEMPT ---\n\n") : "(No usable structured output was produced.)"}

URLs consulted by previous attempts:
${consultedUrls.length > 0 ? consultedUrls.join("\n") : "(None recorded.)"}

Return one complete result for the original task. Preserve useful sourced findings from the partial
output, but do not treat malformed or unfinished text as fact. Identify what remains uncovered and
use web search only for those gaps. It is acceptable to report remaining gaps in limitations rather
than repeatedly broadening the research. Every finding must cite an exact HTTP(S) URL from either
the retained material or your own searches. Apply the same source-quality and database-compliance
rules as the original worker: prefer official and primary sources; use reputable enthusiast or trade
sources for technical details; never use Google Maps, terms-of-use pages, or robots.txt as factual
evidence.
`.trim();
}

function getSearchTerms(entity: JsonRecord, workers: WorkerResearchResult[]) {
  const stopWords = new Set([
    "amusement",
    "attraction",
    "attractions",
    "company",
    "current",
    "details",
    "entity",
    "history",
    "information",
    "official",
    "opening",
    "operator",
    "organization",
    "ownership",
    "public",
    "research",
    "source",
    "sources",
    "supported",
    "theme",
    "waterpark",
    "website",
  ]);
  const text = [
    entity.name,
    entity.id,
    entity.slug,
    ...workers.flatMap(({ findings }) =>
      findings.flatMap(({ claim, details }) => [claim, details]),
    ),
  ]
    .filter((value): value is string => typeof value === "string")
    .join(" ")
    .toLowerCase();

  return new Set(
    text
      .split(/[^a-z0-9À-ž]+/u)
      .map((term) => term.trim())
      .filter((term) => term.length >= 4 && !stopWords.has(term)),
  );
}

export function getRelevantEntityIndex(
  repositoryIndex: unknown[],
  entity: JsonRecord,
  workers: WorkerResearchResult[],
) {
  const terms = getSearchTerms(entity, workers);
  const relationshipIds = new Set(
    [
      entity.id,
      entity.parkId,
      entity.destinationId,
      entity.parentOrganizationId,
      ...(Array.isArray(entity.ownership)
        ? entity.ownership.map((item) =>
            item && typeof item === "object" ? (item as JsonRecord).organizationId : undefined,
          )
        : []),
    ].filter((value): value is string => typeof value === "string"),
  );

  return repositoryIndex
    .filter((row) => {
      if (!row || typeof row !== "object") {
        return false;
      }
      const record = row as JsonRecord;
      if (record.collection === "newsItems" && record.subject && typeof record.subject === "object")
        return Object.values(record.subject).some((id) => relationshipIds.has(id));
      if (
        [record.id, record.parkId, record.destinationId, record.parentOrganizationId].some(
          (value) => typeof value === "string" && relationshipIds.has(value),
        )
      ) {
        return true;
      }
      const searchable = [record.name, record.id, record.slug, record.waterparkNames]
        .flat()
        .filter((value): value is string => typeof value === "string")
        .join(" ")
        .toLowerCase();
      return [...terms].some((term) => searchable.includes(term));
    })
    .slice(0, 300);
}
