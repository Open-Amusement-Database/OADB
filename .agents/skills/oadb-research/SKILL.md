---
name: oadb-research
description: Research an OADB amusement-industry entity with Codex's native web capabilities, propose precise sourced content and schema changes, wait for explicit user approval, and then apply only the approved changes and validate the repository. Use for researching or enriching parks, destinations, attractions, organizations, districts, restaurants, shops, or taxonomy in an OADB checkout, including ownership, operation, history, location, status, relationships, technical details, and useful facts the current schema cannot represent well.
---

# OADB Research

Research OADB entities directly with Codex. Do not run `scripts/research-entity.ts`, call its model pipeline, or request an OpenAI/OpenRouter API key.

Always use two phases:

1. Research and propose without changing files.
2. Apply only after the user explicitly approves the visible proposal.

## Establish repository context

- Locate the OADB checkout from the current working directory or a path supplied by the user. Confirm it contains `src/content/schemas.ts`, `src/studio/core/collections.ts`, and `scripts/validate-data.ts`.
- Read the applicable `AGENTS.md` instructions before acting.
- Inspect `git status --short` and preserve all pre-existing user changes. Never overwrite or revert unrelated work.
- Resolve the target against `src/content/<collection>/*.json` by collection/file stem, ID, slug, Wikidata ID, or exact name. If more than one entity matches, ask the user to choose.
- If the target does not exist, research it as a proposed new draft entity only when the user's request calls for adding it. Otherwise report that no existing record matched.
- Read the target JSON, the relevant exported schema in `src/content/schemas.ts`, the matching collection metadata and relationships in `src/studio/core/collections.ts`, and related records needed to understand identity and references. Treat the live repository as authoritative; do not copy a static schema into the skill.

## Phase 1: research and propose

Do not modify any repository file during this phase, including source records or temporary proposal files.

### Research evidence

- Use Codex's native web research tools. Search in the entity's country and relevant local language when useful.
- Prefer official entity, operator, owner, manufacturer, government, and other primary sources.
- Use established regional enthusiast or trade publications for technical details omitted by primary sources. Identify reported details as such and corroborate consequential claims where practical.
- Do not infer unsupported facts or fill fields from general knowledge. Record uncertainty, conflicts, and gaps as limitations.
- Cite the exact HTTP(S) page supporting every factual proposed change. A homepage is insufficient when a more specific supporting page exists.
- Do not systematically extract fan or online databases. Before using an online database as evidence, inspect its reuse terms and `robots.txt`; report the decision. Treat Wikidata (CC0) and OpenStreetMap (ODbL with attribution) as pre-approved. Treat RCDB as discovery-only unless its reuse terms have been checked and permit the proposed use.
- Treat Google Maps and business listings as discovery-only. Do not include them as evidence or OADB sources.
- Keep terms-of-use and `robots.txt` URLs in compliance notes only; never use them to support facts about an entity.
- For park or destination coordinates and administrative hierarchy, prefer the matching OpenStreetMap feature. Preserve the hierarchy from country-level toward local levels and respect country-specific `admin_level` values.

### Model proposed data correctly

- Preserve immutable IDs and existing identity. Never propose changing an existing entity's `id` or `draft` flag.
- Represent references with immutable `...Id` or `...Ids` fields already defined by the schema. Store relationships on the child or subject entity and derive reverse relationships.
- Check the repository for an existing referenced entity before proposing a new one. Propose a complete schema-valid entity with a stable kebab-case ID and slug and `draft: true` when a missing relationship genuinely requires it.
- Filter taxonomy references by the taxonomy entry's `kind` and reuse existing entries where possible.
- Keep current state in top-level fields. Put announcements, construction, openings, closures, ownership changes, renames, retracks, train changes, and other historical transitions in chronological `history` entries using the most precise supported `YYYY`, `YYYY-MM`, or `YYYY-MM-DD` date.
- Scope attraction identity to its park. The same attraction name or slug may occur at different parks, but IDs and filenames must remain globally unique.
- Do not propose an image entity unless an actual repository image asset and its required attribution are in scope.
- Preserve useful existing information unless reliable evidence shows it is wrong or obsolete.
- Ensure every proposed object and field is accepted by the live Zod schema and all proposed references resolve either to an existing entity or a proposed new entity.
- Add only source records actually used by approved factual changes. Reuse and merge equivalent existing source records instead of duplicating them.

### Identify schema gaps

Do not discard useful, well-supported information merely because the current schema cannot represent it cleanly. Evaluate a schema change when research uncovers such information.

- First verify that no existing field, history event, relationship, taxonomy entry, or related entity models the fact accurately. Do not overload a semantically different field or hide structured data in free-text notes.
- Suggest a schema change only when the information is relevant to OADB, supported by reliable evidence, and likely useful beyond a single incidental fact. Prefer the smallest reusable extension over an entity-specific special case.
- Distinguish inability to represent a fact from lack of evidence. Never expand the schema to legitimize speculative or weakly sourced data.
- Check analogous records and common domain cases to determine appropriate cardinality, optionality, units, date precision, discriminators, and whether the value belongs on the subject or a related entity.
- Model entity references as immutable `...Id` or `...Ids` values. Add them to the collection registry's `relationships`, filter taxonomy relationships by `kind`, and preserve child/subject-side storage with derived reverse relationships.
- For a new collection, include useful `titleFields` and `searchFields`. For a new reference type, include the required `scripts/validate-data.ts` validation work.
- Consider compatibility with existing records. Prefer optional additions unless evidence and a concrete migration justify making a field required. Identify migrations, defaults, or backfills explicitly; do not silently reinterpret existing values.
- Keep schema proposals separate from ordinary content proposals so the user can approve them independently. If the user rejects a schema change, retain the unsupported fact under limitations rather than forcing it into the current model.

### Present the proposal

Present a self-contained proposal before asking for approval. Include:

- The researched entity and a concise findings summary.
- Every affected file, labeled `create`, `update`, or `delete`.
- Each exact field change with its current value and proposed value. Show complete JSON for new entities and enough surrounding JSON to make array/history edits unambiguous.
- The reason and supporting source URL(s) for each factual change.
- Any related-entity changes or deletions and why they are necessary.
- Any proposed schema extension, in a separate section, including the information it enables, why existing fields are inadequate, the exact field shape and semantics, affected collections/entity types, relationship behavior, validation rules, compatibility or migration impact, and the content changes that depend on it.
- Every implementation file required by a schema proposal, including at least `src/content/schemas.ts` and `src/studio/core/collections.ts`, plus `scripts/validate-data.ts` when introducing a reference type and any affected tests or content files.
- Compliance notes for any database assessed.
- Limitations, conflicting evidence, and deliberately omitted claims.

End by explicitly asking the user to approve all changes, approve a subset, request revisions, or reject the proposal. Stop without editing. Do not interpret silence or a request for more research as approval.

## Phase 2: apply an approved proposal

Proceed only when the user explicitly approves the proposal or a clearly identified subset. A general request made before seeing the proposal, such as "research and update this park," does not replace this approval step.

1. Re-read `git status --short` and every affected file. If an affected value changed since the proposal, stop and present a revised proposal; do not overwrite it.
2. Apply exactly the approved changes. Preserve formatting conventions, unrelated fields, and unrelated working-tree changes.
3. Merge the approved source records into each affected entity. Do not add sources for rejected or omitted changes.
4. Apply an approved schema proposal before its dependent content updates. Update the exported Zod schema in `src/content/schemas.ts` and the TypeScript collection registry in `src/studio/core/collections.ts`; add relationships, taxonomy `kind` filters, `titleFields`, `searchFields`, and `scripts/validate-data.ts` handling where applicable. Add or update focused tests for new model or registry behavior. Treat any additional semantic change not shown in the proposal as requiring fresh approval.
5. Run `pnpm check` from the repository root.
6. If validation fails, correct only mechanical issues clearly within the approved proposal. If correction requires a new semantic change, restore only this skill's edits while preserving pre-existing work, then present the required revised proposal for approval.
7. Review the final diff for scope, valid references, source support, and accidental changes.
8. Report the files changed, validation result, applied subset, and any approved proposal item that could not be applied. Do not commit or push unless the user separately asks.

If the user approves only part of the proposal, apply that subset only when it remains internally valid. Explain dependencies and request a revised choice when a selected change requires an unapproved related entity or reference.
