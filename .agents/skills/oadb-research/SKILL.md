---
name: oadb-research
description: Research an OADB amusement-industry entity with Codex's native web capabilities, find eligible Wikimedia Commons images, propose precise sourced content, image, and schema changes, apply well-supported changes, and validate the repository. Require explicit user approval for material uncertainty or schema changes. Use for researching or enriching parks, destinations, attractions, organizations, districts, restaurants, shops, or taxonomy in an OADB checkout, including ownership, operation, history, location, status, relationships, technical details, imagery, and useful facts the current schema cannot represent well.
---

# OADB Research

Research OADB entities directly with Codex. Do not run `scripts/research-entity.ts`, call its model pipeline, or request an OpenAI/OpenRouter API key.

Use two phases, with an approval checkpoint only when required:

1. Research and propose without changing files.
2. Apply the proposal unless it contains a major uncertainty that could materially change the data, or a schema change. In either of those cases, wait for explicit user approval of the relevant changes before applying them.

## Establish repository context

- Locate the OADB checkout from the current working directory or a path supplied by the user. Confirm it contains `src/content/schemas.ts`, `src/studio/core/collections.ts`, and `scripts/validate-data.ts`.
- Read the applicable `AGENTS.md` instructions before acting.
- Inspect `git status --short` and preserve all pre-existing user changes. Never overwrite or revert unrelated work.
- Resolve the target against `src/content/<collection>/*.json` by collection/file stem, ID, slug, Wikidata ID, or exact name. If more than one entity matches, ask the user to choose.
- If the target does not exist, research it as a proposed new entity only when the user's request calls for adding it. Otherwise report that no existing record matched.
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
- For ride-model research, use discovery-only databases such as RCDB to identify candidate manufacturer model families and layout/configuration designations, then corroborate each proposed value with eligible manufacturer material, official park material, trade publications, or sufficiently specific independent enthusiast sources. Never add a discovery-only database as an entity source when its reuse terms do not permit database reuse.
- Treat Google Maps and business listings as discovery-only. Do not include them as evidence or OADB sources.
- Keep terms-of-use and `robots.txt` URLs in compliance notes only; never use them to support facts about an entity.
- For park or destination coordinates and administrative hierarchy, prefer the matching OpenStreetMap feature. Preserve the hierarchy from country-level toward local levels and respect country-specific `admin_level` values.

### Wikimedia Commons images

- Search Wikimedia Commons for the researched entity and each related entity proposed for creation or substantive update. Use local-language, alternate, and historical names when useful. Do not force an image proposal when no suitable file exists.
- Inspect each candidate's Commons `File:` page and image metadata through the MediaWiki API. Confirm that the image unambiguously depicts or represents the intended entity and prefer a useful, representative composition over a merely keyword-matching result.
- Treat `src/studio/commons.ts` as authoritative for import eligibility. Propose only files with a named creator, complete license metadata, no additional restrictions, a supported MIME type, an original file no larger than the current upload limit, and a supported Creative Commons or public-domain license. Never propose a non-free file, a thumbnail in place of an ineligible original, or a file whose attribution cannot be preserved.
- Check existing image entities by Commons file-page URL and, when available, SHA-1 before proposing a new image. Reuse an existing image entity instead of downloading a duplicate.
- Record the Commons file-page URL, original download URL, creator attribution, license name and URL, MIME type, dimensions, byte size, SHA-1, description or date context, why it fits the entity, and whether it should be an additional or primary image.
- Use the Commons file page only as the image entity's licensing/provenance source. Do not use it as evidence for unrelated factual changes unless its metadata directly supports the limited claim being made.

### Model proposed data correctly

- Preserve immutable IDs and existing identity. Never propose changing an existing entity's `id` or `draft` flag. New entities use `draft: false` by default; set `draft: true` only when the user specifically requests that the entity remain a draft.
- Represent references with immutable `...Id` or `...Ids` fields already defined by the schema. Store relationships on the child or subject entity and derive reverse relationships.
- Check the repository for an existing referenced entity before proposing a new one. Propose a complete schema-valid entity with a stable kebab-case ID and slug and `draft: false` unless the user specifically requests a draft entity.
- Represent a manufacturer's broad ride-model family as a parent ride model. Represent standardized layouts, configurations, generations, and named variants as child ride models linked through `parentRideModelId`; do not create a child model for each bespoke installation. An attraction using a standard variant references the most specific supported child model. A custom installation in a family that has standardized children references the parent and sets `customConfiguration: true`. A family with no standardized variants is referenced directly without the flag. Leave the mapping unknown or pending when the evidence does not support the correct level of the hierarchy.
- Treat matching track length alone as corroboration, not proof, of a standardized layout. Cross-check the manufacturer, model family, layout geometry or elements, opening context, and other available technical specifications, and report conflicts or residual uncertainty.
- Filter taxonomy references by the taxonomy entry's `kind` and reuse existing entries where possible.
- Keep current state in top-level fields. Put announcements, construction, openings, closures, ownership changes, renames, retracks, train changes, and other historical transitions in chronological `history` entries using the most precise supported `YYYY`, `YYYY-MM`, or `YYYY-MM-DD` date.
- Scope attraction identity to its park. The same attraction name or slug may occur at different parks, but IDs and filenames must remain globally unique.
- For each new image proposal, allocate a UUID, use `/uploads/<uuid>.<supported-extension>` as its path, set `draft: false` unless the user specifically requests the image remain a draft, include complete attribution and license metadata, and add a Wikimedia Commons source record. Propose the corresponding `imageIds` update on the subject entity. Propose `primaryImageId` only when the choice is explicit, the image is suitable as a lead image, and it will also be present in `imageIds`; do not replace an existing primary image without a clear reason.
- Do not download an image during phase 1. Propose an image entity only for a specific eligible Commons file whose original asset, attribution, image record, and subject relationship are all explicitly in scope for phase 2.
- Preserve useful existing information unless reliable evidence shows it is wrong or obsolete.
- Ensure every proposed object and field is accepted by the live Zod schema and all proposed references resolve either to an existing entity or a proposed new entity.
- Add only source records actually used by applied factual changes. Reuse and merge equivalent existing source records instead of duplicating them.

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

### Present the proposal and determine whether approval is required

Present a self-contained proposal and clearly distinguish routine changes from gated changes. Include:

- The researched entity and a concise findings summary.
- Every affected file, labeled `create`, `update`, or `delete`.
- Each exact field change with its current value and proposed value. Show complete JSON for new entities and enough surrounding JSON to make array/history edits unambiguous.
- The reason and supporting source URL(s) for each factual change.
- Any related-entity changes or deletions and why they are necessary.
- A separate Wikimedia Commons image section listing every candidate considered, rejection reasons for close alternatives, and the exact proposed candidate changes: asset path, complete new image JSON, `imageIds` edit, and any `primaryImageId` edit. Include a preview or direct file-page link so the user can judge the image.
- Any proposed schema extension, in a separate section, including the information it enables, why existing fields are inadequate, the exact field shape and semantics, affected collections/entity types, relationship behavior, validation rules, compatibility or migration impact, and the content changes that depend on it. A schema extension always requires explicit approval before implementation.
- Every implementation file required by a schema proposal, including at least `src/content/schemas.ts` and `src/studio/core/collections.ts`, plus `scripts/validate-data.ts` when introducing a reference type and any affected tests or content files.
- Compliance notes for any database assessed.
- Limitations, conflicting evidence, and deliberately omitted claims. Clearly identify any major uncertainty that could materially change a proposed value; such uncertainty requires explicit approval before applying the affected changes.

If the proposal contains a major uncertainty or schema extension, end by asking the user to approve all or a clearly identified subset, request revisions, or reject it, then stop without editing the gated changes. Do not interpret silence or a request for more research as approval. Otherwise, proceed to apply the well-supported proposal without waiting for an additional approval message.

## Phase 2: apply the proposal or approved subset

Proceed with well-supported content and image changes after the proposal. For changes involving a major uncertainty or schema extension, proceed only when the user explicitly approves the proposal or a clearly identified subset. The user's original request authorizes routine, well-supported changes; it does not authorize gated changes merely because it predates the proposal.

1. Re-read `git status --short` and every affected file. If an affected value changed since the proposal, stop and present a revised proposal; do not overwrite it.
2. Apply exactly the proposed changes, or only the explicitly approved subset when the proposal contains gated changes. Preserve formatting conventions, unrelated fields, and unrelated working-tree changes.
3. For every proposed or approved Commons image, re-query the file metadata immediately before importing it. Stop and present a revised proposal if the file, attribution, license, restrictions, MIME type, size, SHA-1, or other proposed metadata changed; never silently substitute a different image.
4. Import each still-eligible original using the acceptance and verification behavior in `src/studio/commons.ts`: download the original bytes, verify byte length and SHA-1, preserve the supported extension, and save it at `public/uploads/<uuid>.<extension>`. Create `src/content/images/<uuid>.json` with the UUID, `draft: false` unless the user specifically requested a draft image, `/uploads/...` path, creator attribution, Commons file-page attribution URL, license metadata, Commons source record, and empty `history`. Add the image UUID to the subject's `imageIds` and set `primaryImageId` only when proposed or approved. Do not duplicate an asset or image entity already present.
5. Merge the factual source records for applied changes into each affected entity. Do not add sources for rejected or omitted changes; image licensing/provenance belongs on the image entity.
6. When a schema proposal was explicitly approved, apply it before its dependent content updates. Update the exported Zod schema in `src/content/schemas.ts` and the TypeScript collection registry in `src/studio/core/collections.ts`; add relationships, taxonomy `kind` filters, `titleFields`, `searchFields`, and `scripts/validate-data.ts` handling where applicable. Add or update focused tests for new model or registry behavior. Treat any additional semantic change not shown in the proposal as requiring fresh approval.
7. Run `pnpm check` from the repository root.
8. If validation fails, correct only mechanical issues clearly within the proposal or approved subset. If correction requires a new semantic change, restore only this skill's edits while preserving pre-existing work, then present the required revised proposal for approval.
9. Review the final diff for scope, valid references, source support, downloaded asset presence, image metadata, and accidental changes.
10. Report the files changed, downloaded assets, validation result, applied subset, and any proposal item that could not be applied. Do not commit or push unless the user separately asks.

If the user approves only part of the proposal, apply that subset only when it remains internally valid. Explain dependencies and request a revised choice when a selected change requires an unapproved related entity or reference.
