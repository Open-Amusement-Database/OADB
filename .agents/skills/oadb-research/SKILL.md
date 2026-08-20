---
name: oadb-research
description: Research and enrich OADB amusement-industry entities with sourced facts, eligible Wikimedia Commons images, relationships, ride-model classifications, and reusable schema proposals. Use for parks and their operators, locations, histories, inventories, and amenities; attractions and their manufacturers, model families, variants, technical details, and status; or cross-entity audits in an OADB checkout. Apply well-supported changes, but require explicit approval for material uncertainty or schema changes.
---

# OADB Research

Research directly with Codex. Do not run `scripts/research-entity.ts`, call its model pipeline, or request an OpenAI/OpenRouter API key.

## Route the research

Read the branch reference before researching:

- Parks, destinations, districts, operators, ownership, location, history, attraction inventories, restaurants, shops, and other park-estate entities: [park research](references/park-research.md).
- Attractions, manufacturers, ride types, ride-model families, standardized variants, custom installations, technical details, and model audits: [ride research](references/ride-research.md).
- Park inventory or portfolio audits that classify attractions: read both references.

Keep this file as the source of truth for repository handling, evidence eligibility, proposal gates, images, and application. Keep branch-specific discovery and classification in its reference.

## Establish repository context

1. Locate the checkout and confirm `src/content/schemas.ts`, `src/studio/core/collections.ts`, and `scripts/validate-data.ts` exist.
2. Read applicable `AGENTS.md` instructions and inspect `git status --short`. Preserve pre-existing changes.
3. Resolve each target against `src/content/<collection>/*.json` by file stem, ID, slug, Wikidata ID, or exact name. Ask the user to choose only when multiple records still match.
4. Read the target JSON, its live Zod schema, collection registry entry and relationships, and the related records needed to understand identity and references. Treat the live repository as authoritative.
5. Research a missing entity as a proposed new record only when the request calls for adding it; otherwise report no match.

## Delegated apply-or-escalate mode

Use this mode only when a coordinator explicitly authorizes research workers to edit files. The coordinator assigns bounded entities and exclusive file ownership before research begins; assign an existing shared organization, image, taxonomy, or other related file to at most one worker.

A worker may proceed directly from research to application for its owned files when all of these conditions hold:

- Entity identity and request scope are unambiguous.
- Every applicable branch-reference completeness lane has a recorded result.
- Proposed values have exact eligible source URLs and reliable sources do not materially conflict.
- The live schema represents the facts without overloading fields or inventing semantics.
- Every entity reference resolves to an existing entity or a complete new entity owned by that worker.
- The change does not delete or merge entities and requires no schema, registry, or validation change.

Apply an internally valid supported subset and leave review-gated values untouched. Escalate ambiguous identities, scope decisions, material conflicts, required missing information, incomplete related entities, deletion or merge proposals, schema gaps, Commons eligibility uncertainty, and shared-file collisions. This direct-write mode replaces the Phase 1 handoff only for the worker's qualifying owned subset; all evidence, modeling, image, validation, and approval rules still apply.

Workers do not stage, commit, branch, merge, create or remove worktrees, or otherwise change Git state. Return a compact report with:

- `DONE`: assigned entity IDs, exact files changed, related entities created or updated, checks performed, and explicit `notFound` or `notApplicable` limitations.
- `REVIEW REQUIRED`: entity, issue, current and candidate values, exact source URLs, recommended decision, and files intentionally left unchanged.

The coordinator waits for every worker, verifies that each changed file has exactly one owner, inspects the complete diff and every review item, runs repository-wide validation, and reports unresolved decisions. Reapply none of the workers' completed edits.

## Phase 1: research and propose

Outside explicitly authorized delegated apply-or-escalate mode, do not modify repository files, including temporary proposal files, during this phase.

### Evidence

- Search in relevant local languages and under current, former, and alternate names.
- Prefer official entity, operator, owner, manufacturer, government, and other primary sources. Use established regional enthusiast or trade publications for technical details primary sources omit; label reported details and corroborate consequential claims where practical.
- Cite the exact HTTP(S) page supporting every factual change. A homepage is insufficient when a specific page exists.
- Treat Wikidata (CC0) and OpenStreetMap (ODbL with attribution) as pre-approved. Before systematically extracting any other online database, inspect its reuse terms and `robots.txt` and record the decision. A restricted database may guide discovery but must not become an OADB source or the sole evidence for a copied value.
- Treat Google Maps and business listings as discovery-only. Keep terms and `robots.txt` URLs in compliance notes, not entity sources.
- Record unsupported facts, conflicts, and gaps as limitations. Evidence absence is a result; never fill it from general knowledge.

### Model proposed data correctly

- Preserve immutable IDs, existing identity, and existing `draft` flags. New entities use stable kebab-case IDs/slugs and `draft: false` unless the user requests a draft.
- Represent references through schema-defined immutable `...Id` or `...Ids` fields. Store relationships on the child or subject entity and derive reverse relationships.
- Reuse existing related and taxonomy entities where possible; filter taxonomy references by `kind`. Create only complete, schema-valid related entities.
- Keep current state in top-level fields. Put announcements, construction, openings, closures, ownership changes, renames, retracks, train changes, and other transitions in chronological `history` entries with the most precise supported date.
- Preserve useful existing information unless reliable evidence shows it is wrong or obsolete.
- Ensure every proposed object passes the live schema and every reference resolves to an existing or proposed entity.
- Add only source records used by applied factual changes. Reuse and merge equivalent sources.

### Wikimedia Commons images

- Search Commons for each entity receiving a substantive update, using alternate and historical names where useful. A missing suitable image is an acceptable result.
- Inspect the `File:` page and MediaWiki API metadata. Apply `src/studio/commons.ts` eligibility exactly: unambiguous subject, named creator, complete license metadata, no extra restrictions, supported MIME type and license, and an original within the upload limit.
- Check existing image entities by Commons file-page URL and SHA-1. Reuse matches.
- Record file-page and original URLs, creator, license and URL, MIME type, dimensions, byte size, SHA-1, date/context, subject fit, and whether the image should be additional or primary.
- Use the Commons page only for image provenance unless its metadata directly supports a limited factual claim.
- In phase 1, propose but do not download: allocate a UUID, `/uploads/<uuid>.<extension>`, complete image JSON, Commons source, `imageIds`, and an explicit `primaryImageId` change only when justified. A primary image must also appear in `imageIds`; never replace an existing primary image without a clear reason.

### Identify schema gaps

Propose a schema change only for relevant, reliable, reusable information that no existing field, history event, relationship, taxonomy entry, or related entity represents accurately. Keep evidence gaps separate from representation gaps.

- Prefer the smallest reusable extension and optional additions unless a concrete migration justifies a required field.
- Check analogous records for cardinality, optionality, units, date precision, discriminators, ownership, and migration impact.
- For references, use immutable IDs, collection relationships, taxonomy `kind` filters, subject-side storage, and validation in `scripts/validate-data.ts`. New collections need useful `titleFields` and `searchFields`.
- Keep schema proposals separate from content changes. If rejected, retain the fact under limitations instead of overloading another field.

### Present and gate the proposal

Present a self-contained proposal that accounts for every in-scope entity and includes:

- Findings and every affected file labeled `create`, `update`, or `delete`.
- Exact current and proposed field values; complete JSON for new entities and unambiguous context for array/history edits.
- Reasons and source URLs for factual changes, plus related-entity dependencies.
- Commons candidates, close-alternative rejection reasons, a preview/file-page link, asset path, image JSON, and subject image edits.
- Schema proposals in a separate section: enabled information, inadequacy of current modeling, exact shape and semantics, relationships, validation, compatibility/migration impact, dependent content, and every implementation file.
- Database compliance notes, conflicts, limitations, deliberately omitted claims, and unresolved entities.

Routine, well-supported changes may proceed. A schema change or material uncertainty that could change a value is **gated**: ask the user to approve the identified subset, then stop without editing it. Silence and requests for more research are not approval.

## Phase 2: apply the proposal or approved subset

1. Re-read `git status --short` and affected files. If an affected value changed, present a revised proposal.
2. Apply only the proposed routine changes and explicitly approved gated changes. Preserve formatting and unrelated work.
3. Before importing each Commons image, re-query metadata and verify eligibility, byte length, and SHA-1. Save the original to `public/uploads/<uuid>.<extension>`, create its complete non-draft image record unless requested otherwise, and apply only proposed subject links. Stop if material metadata changed; never substitute another image silently.
4. Merge sources used by applied factual changes. Keep image licensing on the image entity.
5. Apply approved schema work before dependent content. Update schemas, collection metadata/relationships, reference validation, and focused tests. Any new semantic choice is gated again.
6. Run `pnpm check`. Correct mechanical failures within scope; gate any semantic correction.
7. Review the final diff for scope, valid references, evidence, source records, assets, and image metadata.
8. Report changed files, assets, validation, applied subset, and unapplied items. Commit or push only when separately requested.

Partial approval may be applied only when the subset remains internally valid; explain dependencies that require a revised choice.
