import type { JsonRecord } from "./entity";
import { DEFAULT_ALLOWED_DATABASES } from "./config";

export interface ComplianceCheck {
  domain: string;
  robotsUrl: string | null;
  termsUrl: string | null;
  decision: "allowed" | "discoveryOnly" | "avoid";
  notes: string;
}

export interface ResearchResult {
  summary: string;
  changes: {
    operation: "add" | "replace" | "remove";
    path: string;
    valueJson: string | null;
    reason: string;
    sourceUrls: string[];
  }[];
  suggestedEntities: {
    collection:
      | "organizations"
      | "destinations"
      | "districts"
      | "restaurants"
      | "shops"
      | "parks"
      | "rideModels"
      | "attractions"
      | "newsItems"
      | "taxonomy";
    entityJson: string;
    reason: string;
    sourceUrls: string[];
  }[];
  relatedEntityChanges: {
    target: string;
    deleteEntity: boolean;
    changes: {
      operation: "add" | "replace" | "remove";
      path: string;
      valueJson: string | null;
      reason: string;
      sourceUrls: string[];
    }[];
    reason: string;
    sourceUrls: string[];
  }[];
  sources: {
    name: string;
    url: string;
    description: string | null;
    category: "official" | "government" | "primary" | "news" | "database" | "other";
  }[];
  complianceChecks: ComplianceCheck[];
  limitations: string[];
}

export const RESEARCH_RESULT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "summary",
    "changes",
    "suggestedEntities",
    "relatedEntityChanges",
    "sources",
    "complianceChecks",
    "limitations",
  ],
  properties: {
    summary: { type: "string" },
    changes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["operation", "path", "valueJson", "reason", "sourceUrls"],
        properties: {
          operation: { type: "string", enum: ["add", "replace", "remove"] },
          path: { type: "string" },
          valueJson: { type: ["string", "null"] },
          reason: { type: "string" },
          sourceUrls: { type: "array", items: { type: "string" } },
        },
      },
    },
    suggestedEntities: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["collection", "entityJson", "reason", "sourceUrls"],
        properties: {
          collection: {
            type: "string",
            enum: [
              "organizations",
              "destinations",
              "districts",
              "restaurants",
              "shops",
              "parks",
              "rideModels",
              "attractions",
              "newsItems",
              "taxonomy",
            ],
          },
          entityJson: { type: "string" },
          reason: { type: "string" },
          sourceUrls: { type: "array", items: { type: "string" } },
        },
      },
    },
    relatedEntityChanges: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["target", "deleteEntity", "changes", "reason", "sourceUrls"],
        properties: {
          target: { type: "string" },
          deleteEntity: { type: "boolean" },
          changes: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["operation", "path", "valueJson", "reason", "sourceUrls"],
              properties: {
                operation: { type: "string", enum: ["add", "replace", "remove"] },
                path: { type: "string" },
                valueJson: { type: ["string", "null"] },
                reason: { type: "string" },
                sourceUrls: { type: "array", items: { type: "string" } },
              },
            },
          },
          reason: { type: "string" },
          sourceUrls: { type: "array", items: { type: "string" } },
        },
      },
    },
    sources: {
      type: "array",
      items: {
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
      },
    },
    complianceChecks: {
      type: "array",
      items: {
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
      },
    },
    limitations: { type: "array", items: { type: "string" } },
  },
} as const;

export function createResearchPrompt({
  collection,
  entity,
  inquiry,
  contentSchema,
  repositoryIndex,
  openStreetMapLocation,
  researchBriefs,
}: {
  collection: string;
  entity: JsonRecord;
  inquiry: string;
  contentSchema: string;
  repositoryIndex: unknown;
  openStreetMapLocation?: unknown;
  researchBriefs: unknown;
}) {
  return `
You are the research and data-maintenance agent for OADB, an open amusement database.

Research inquiry:
${inquiry}

Target collection:
${collection}

Current entity JSON:
${JSON.stringify(entity, null, 2)}

OADB content schema source (the authoritative data model):
${contentSchema}

Compact index of existing OADB entities:
${JSON.stringify(repositoryIndex)}

OpenStreetMap location lookup (when available):
${JSON.stringify(openStreetMapLocation ?? null)}

Completed research briefs:
${JSON.stringify(researchBriefs, null, 2)}

Research and evidence rules:
1. Synthesize only the supplied research briefs; web research has already been completed. Prefer
   official and primary evidence and corroborated claims.
2. Return a source for every factual change. A change's sourceUrls must identify the exact sources
   supporting it, and every URL must also appear in the top-level sources list.
3. Do not systematically extract data from online databases or fan databases. Treat sites such as
   RCDB as discovery leads by default, not as authoritative reusable datasets.
4. Before relying on any online database, require a worker brief that inspected its terms of use and
   robots.txt. Preserve that complianceChecks entry. If reuse is prohibited or unclear, do not
   include the database in sources and rely on corroboration elsewhere.
   Terms and robots URLs are compliance metadata only: never put them in sources or sourceUrls for
   factual entity changes.
   Exception: these databases are pre-approved and do not require a compliance check:
   ${Object.entries(DEFAULT_ALLOWED_DATABASES)
     .map(([domain, reason]) => `${domain} (${reason})`)
     .join(", ")}.
5. This is one entity inquiry, not bulk collection or scraping. Do not propose unrelated changes.
6. Keep current state on the entity. Reserve history for significant milestones such as openings,
   closures, ownership transfers, renames, retracks and confirmed train changes. Distinguish a
   material announcement from implementation. For a verified observation, construction preview,
   routine service notice or promotion, suggest a separate newsItems record. Photos of alternate
   seats backstage support news. A later change to trains in service belongs in history.
   Check the index for the same report before proposing news. Use one immutable ID in subject,
   the supported report or observation date, a factual description and a named HTTP(S) source.
   Keep the same report out of history and leave current fields unchanged.
7. Do not invent facts or fill fields from assumptions. Report uncertainty under limitations.
8. Date fields accept YYYY, YYYY-MM, or YYYY-MM-DD. Always prefer the most precise date supported
   by evidence; use reduced precision rather than omitting a well-supported event.
9. If a supported relationship needs an OADB entity that does not exist, suggest creating it.
   Typical examples are an owner/operator organization or a destination grouping parks,
   entertainment districts, accommodations, and waterparks. Do not omit a relationship merely
   because the referenced entity is currently missing.
10. Inspect the repository index for related, duplicate, or misclassified records. For example,
    waterparks belonging to a resort/shared site are embedded in a destination's waterparks array,
    not represented as standalone park or attraction entities. Propose a complete migration when
    evidence supports one rather than leaving duplicate records behind.
11. For parks and destinations, use the supplied OpenStreetMap lookup to maintain geo and the full
    administrativeHierarchy. Preserve its order from the country-level area toward local levels;
    admin_level numbering is country-specific.
    Replace the legacy administrativeRegionLevel1 field when the hierarchy is available.
12. Reputable enthusiast and trade publications may support technical details omitted by primary
    sources. Prefer established regional publications, corroborate consequential claims when
    practical, and distinguish reported details from official confirmation.

Patch rules:
- Return RFC 6901 JSON Pointer paths relative to the entity.
- Use "add" for missing object properties or appending with "/array/-", "replace" only for existing
  values, and "remove" only when evidence shows an existing value is wrong or obsolete.
- valueJson must be a JSON-encoded string containing the value, or null for remove.
- Never change /id, /draft, or /sources. The program merges the returned sources automatically.
- Only propose values accepted by the supplied TypeScript/Zod schema.
- Keep history oldest-to-newest. Record sourced state transitions in changes using schema-valid
  dot-separated field paths and oldValue/newValue. Omit unknown values; null means a field was
  absent. Use a title and description for narrative events and physical changes without a matching
  field. Keep the latest known state on the main record; research corrections are not historical events.

Suggested-entity rules:
- Put each proposed related entity in suggestedEntities as complete JSON accepted by its collection
  schema. Encode that object in entityJson.
- entityJson must contain ordinary parseable JSON with double-quoted keys and values. Omit an entity
  rather than returning partial, truncated, placeholder, or otherwise malformed JSON.
- New entities need a stable unique id and draft set to true. Include a slug except for newsItems.
- Attraction identity is scoped by parkId. Same display name at different parks are different
  entities and may reuse the same slug; public URLs are scoped under the park slug.
- Prefer relatedEntityChanges when the repository index already contains the entity. If a suggested
  file nevertheless matches an existing identity, the program resolves it as an update or no-op.
  Attraction identity matches by id, wikidataId, or name plus parkId; colliding attraction files get
  a park-qualified id while the slug stays the park-local URL key.
- Update an existing attraction through relatedEntityChanges, not a suggested entity. Describe
  physical route guidance and propulsion in trajectory without assigning a ride category.
- Do not suggest image entities because a repository image file cannot be created through research.
- sourceUrls must support the entity. The program adds their source records automatically.
- Normal target patches may reference a suggested entity's exact id, allowing both files to be
  validated and written together.

Related-entity rules:
- Use relatedEntityChanges to update or delete an existing entity other than the research target.
- target must be an unambiguous collection/id from the repository index, for example
  "parks/q55116138".
- Set deleteEntity true only when the record is clearly duplicate or misclassified and its useful
  information is represented by target changes or a suggested entity. Use an empty changes array
  for deletions.
- Deleting a standalone waterpark park record automatically deletes attractions that reference it;
  those attractions are not represented inside an embedded destination waterpark.
- For updates, set deleteEntity false and provide patches using the same patch rules.
- All related edits and deletions are shown for review and applied atomically with validation.

Return a concise research summary, proposed patches, sources, compliance checks, and limitations.
`.trim();
}
