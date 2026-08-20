# OADB (Open Amusement Database)

OADB is an Astro site where all structured data is stored as versioned JSON files in this repository.

## Data structure

Content collections live in `src/content/*` and are validated by Zod in `src/content/config.ts`.

- `organizations`: legal and operating entities
- `images`: repository-hosted image metadata referenced by place entities
- `destinations`: travel destinations that group parks and can embed accommodations and waterparks,
  classified as `shared-site` or `resort`
- `districts`: admission-free entertainment districts linked to a destination
- `restaurants`: restaurants belonging to exactly one park or entertainment district
- `shops`: shops belonging to exactly one park or entertainment district
- `parks`: parks with location, status, destination, ownership, and operation data
- `rideModels`: manufacturer-specific model families and their child layouts, configurations,
  generations, and named variants
- `attractions`: park-linked attractions, including roller coaster-specific fields
- `taxonomy`: normalized lookup entries (elements, lift mechanisms, statuses, etc.)

Key model rules:

- `id` is an internal immutable key used for references.
- `slug` is the clean URL key. Attraction slugs are unique within a park and appear under
  `/parks/{parkSlug}/{attractionSlug}`.
- `wikidataId` (optional, `Q...`) can be stored on core entities.
- Relationships are encoded once on the child or subject entity; reverse relationships are derived.
- Every entity can list sources with a name and optional URL, description, and `imageId`. Use the
  image reference for physical sources such as signs or ride plaques.
- Every entity has a chronological `history` of typed events. Opening, closure, ownership, and
  naming changes belong there; top-level entity fields describe only the current state.
- Historical dates use the most precise supported ISO form available: `YYYY-MM-DD`, `YYYY-MM`, or
  `YYYY`.
- Attractions point to parks through `parkId`; parks and districts point to destinations through
  `destinationId`; child organizations point to parents through `parentOrganizationId`.
- Ride-model families are parent records. A standardized layout, configuration, generation, or
  named variant is a child record linked through `parentRideModelId`. Attractions reference the
  most specific child model. A custom installation references the parent with
  `customConfiguration: true`; a direct unflagged family reference is used only when that family
  has no standardized children.
- Multi-course attractions may list named `courses`. Use official course names from available
  sources where possible; otherwise use clear identifiers such as `left`/`right` or color-based
  designations. Courses are embedded descriptions and do not receive independent IDs.
- Restaurants and shops set exactly one of `parkId` or `districtId`; the two parent references are
  mutually exclusive.
- Parks and destinations embed `ownership` and `operation` records referencing organizations.
- Destination accommodations contain a name, website, and type (`hotel`, `holiday-village`, or
  `campsite`); destination waterparks contain a name and website.

## Add new parks and attractions

1. Add or update JSON files under `src/content/*`.
2. Keep `id` stable and set a unique `slug`. Attraction slugs may repeat across parks; attraction
   `id` values and filenames must stay globally unique.
3. For a new park:
   - create file in `src/content/parks`
   - set required `address` and `status`
   - optionally set `geo` and `administrativeHierarchy`; hierarchy entries use country-specific OSM
     `admin_level` values and are ordered from the country-level area toward the most local boundary
   - optionally set `destinationId` to the parent destination
   - add `ownership` / `operation` records if known
4. For a new attraction:
   - create file in `src/content/attractions`
   - set `parkId` to a valid park `id`
   - if `type = rollerCoaster`, fill `coaster` details as available
5. Images:
   - add an image record under `src/content/images` with an `id`, an uploaded image path,
     attribution, and optional attribution/license URLs and license name
   - add its ID to a place's `imageIds` array
   - optionally set `primaryImageId` to one of that entity's `imageIds`
6. Run validation:
   - `pnpm validate:data`

## Run locally

- Install deps: `pnpm install`
- Start site: `pnpm dev`
- Run checks: `pnpm check`

## Research agent

Use the GPT-5.6 Terra research agent to investigate one entity and propose sourced updates:

```sh
pnpm research -- parks/efteling "Find official opening and ownership history"
```

The entity argument accepts a collection/file stem, ID, slug, or exact name. Omit the inquiry to be
prompted interactively. The agent shows its proposed JSON Pointer changes and sources, then asks
before writing. Pass `--yes` only when running it in a controlled non-interactive environment.
While the response streams, the command reports completed web searches and prints a short progress
heartbeat every 15 seconds. If OpenAI returns a token rate limit, it honors the advertised reset
delay and retries up to five times.
Research runs use a staged pipeline: a planner creates two to four independent tasks, up to two
workers research those tasks in parallel with small prompts, and a final model turns their saved
evidence into schema-valid changes. Completed plans, worker briefs, consulted URLs, and final
proposals are cached under `.oadb-agent/research-runs`. Repeating the same inquiry against unchanged
entity data resumes those artifacts instead of discarding completed work.
If a worker response is incomplete, the pipeline preserves its partial output and consulted URLs,
then gives a recovery worker up to two attempts and three additional searches per attempt to fill
remaining gaps. That recovery state is also resumed on a later run. Content-filtered text is
discarded and retried once with a clean prompt; if filtering repeats, the task is recorded as a
limitation so the remaining pipeline can finish.
When a relationship requires a missing organization, destination, or other entity, the agent can
also propose complete draft entities and reference their IDs from the target. All proposed files
are reviewed together and kept only when `pnpm check` passes; failures roll back the target and
remove newly created files. Suggestions matching an existing identity are resolved as updates or
no-ops rather than failing on the filename. Attraction identity is scoped by park, so same-name rides
at different parks can share a slug while the program assigns a distinct id/filename when needed. A
compact repository index also lets the agent identify related,
duplicate, or misclassified records and propose atomic updates or deletions. This supports
migrations such as replacing standalone park/attraction records for a waterpark with an embedded
destination waterpark.

On first use, the CLI prompts for an OpenAI API key using a masked input and stores it with
user-only permissions at `~/.config/oadb/openai-api-key` (or under `$XDG_CONFIG_HOME`). Set
`OPENAI_API_KEY` to avoid storing a key. The key is never written into this repository.

The agent uses the Responses API with `gpt-5.6-terra` and its built-in web search. Its research
policy prioritizes official and primary sources, requires citations for each proposed change, and
requires an explicit terms/robots assessment before an online database can be used as a source.
Workers also seek established regional enthusiast and trade publications for technical details
that primary sources omit, while distinguishing reported details and corroborating important claims.
Databases such as RCDB are treated as discovery leads by default, not systematically extracted.
Wikidata is explicitly allowed because its structured data is published under CC0. OpenStreetMap
location data is allowed under ODbL with attribution.

Ride-model research treats model families and standardized variants as a hierarchy. Candidate
layouts found in discovery-only databases must be corroborated with manufacturer, park, trade, or
sufficiently specific independent sources. It must compare more than track length before assigning
an attraction to a standardized child model; bespoke installations use the parent model and the
explicit custom-configuration flag.

For parks and destinations, the research command performs one cached, rate-limited Nominatim lookup
before calling OpenAI. It proposes the coordinates of the matching OSM feature and its complete
country-specific administrative hierarchy alongside the other researched changes. Cached responses
live under `.oadb-agent/`.

Each initial worker is bounded to six built-in search calls and 6,000 generated tokens; bounded
recovery attempts apply only to incomplete workers. Planning and final synthesis do not use web
search. The pipeline checks a conservative maximum before each unsaved stage, tracks actual
estimated cost across resumed stages, and stops at the shared $5 inquiry limit.
Per-stage token/tool usage and estimated cost are appended to `.oadb-agent/costs.jsonl`, which is
ignored by Git. Pricing and pipeline limits live in `scripts/research-agent/config.ts`. Run
`pnpm research:costs` to print cumulative estimated spend and the ten most recent API stages.

## CMS (`/admin`)

OADB Studio is a repository-specific CMS built with vanilla TypeScript and
[Declarative Forms](https://wolfoo2931.github.io/declarative-forms/). It supports all nine content
collections, searchable ID relationships, nested record modals, Zod and cross-record validation,
guarded deletion, and atomic image upload/attachment.

### Local editing

1. Run `pnpm dev`.
2. Open [http://localhost:4321/admin](http://localhost:4321/admin).
3. Choose **Open local repository** and select this checkout's root directory.

Local editing requires a Chromium-based browser and the File System Access API. Studio verifies the
repository, detects externally changed files, creates backups before writes, and attempts rollback
if a multi-file save fails.

### GitHub editing

Choose **Connect GitHub** in a deployed Studio. Authentication uses Netlify's GitHub OAuth service
and the token stays in `sessionStorage`. Editors must have direct write access. Each save creates
one atomic commit on `main`; a changed head is shown as a conflict and is never overwritten.
Open-authoring forks and pull requests are not supported in this version.

### Wikidata lookup endpoint

Admin-side lookup endpoint:

- `GET /admin/api/wikidata?q=<search>&type=<organization|destination|park|attraction>&limit=<1-25>`

Example:

- `/admin/api/wikidata?q=efteling&type=park`

### Bulk Wikidata import

`pnpm init:wikidata` now tries to ingest a global list of parks/destinations and linked attractions from Wikidata SPARQL. Wikidata resort records become destinations with `kind: "resort"`.

- It prints progress per fetched page.
- It keeps going when individual entities fail to ingest.
- It writes a failure report to `reports/wikidata-ingest-report.json`.
- It uses cursor-style pagination by ordered Wikidata QID (instead of deep `OFFSET` scans).

Optional flags:

- `--page-size=250`
- `--max-park-pages=10`
- `--max-attraction-pages=50`
- `--detail-batch-size=40`
- `--attraction-concurrency=4`
- `--skip-attractions`
- `--countries=DE,US` (ISO alpha-2 codes or Wikidata QIDs; useful for targeted retries)
- `--skip-administrative-regions` (skips OpenStreetMap location enrichment)
- `--nominatim-url=https://nominatim.example.com` (use a self-hosted or provider endpoint)
- `--nominatim-delay-ms=15000` (minimum delay between uncached requests)

Notes:

- parks/destinations are now queried by country partitions to reduce large global-query timeouts.
- parks and destinations use cached Nominatim lookups for OSM feature coordinates and the full
  country-specific administrative hierarchy.
- the default public Nominatim endpoint is deliberately single-threaded and limited to one uncached
  request every 15 seconds for bulk imports. Keep the cache, follow the
  [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/), and use a
  self-hosted or suitable provider endpoint for recurring or larger imports.
- attractions are fetched per park with bounded concurrency.
- if a park/attraction/region has no English/default label, the importer performs a fallback query and uses an available label from any language.
- imported Wikidata IDs/files are no longer prefixed with `wd-`.
- when a matching record already exists (`wikidataId`, `id`, or slug match), the importer merges new data into the existing file instead of deleting/recreating generated files.
- newly imported parks, destinations, and attractions are drafts. Rerunning the importer preserves an
  existing record's explicit draft/published state.

### Review and publish imported data

Raw Wikidata records should be reviewed before they appear publicly:

1. Run `pnpm draft:wikidata` once after upgrading an older checkout; this marks all existing
   Wikidata-imported parks, destinations, and attractions as drafts.
2. Run `pnpm dev`, open `/admin`, choose the local repository, and review records using the Drafts filter.
3. Verify the name, entity type, park linkage, status, address, and sources. Set **Draft** to off and
   save only when the record is ready to publish.
4. Run `pnpm check` before committing the reviewed JSON records.

Avoid bulk publishing the imported dataset: Wikidata's broad classifications can include entities
that are not amusement parks or attractions in OADB's intended sense.

## OAuth in production

Production deployments use Netlify's built-in GitHub OAuth service through OADB Studio.

- Studio collection registry: `src/studio/core/collections.ts`
- OAuth notes: `oauth/README.md`
