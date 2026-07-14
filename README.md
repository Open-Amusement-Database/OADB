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

Sveltia CMS (Decap-compatible) lives at `/admin`.

### Local Sveltia CMS fork

The CMS is built from a vendored fork in `vendor/sveltia-cms` (based on upstream v0.170.6, commit
`399e2d9`) instead of the npm package. The npm `@sveltia/cms` dependency is kept only for type
declarations; a Vite alias in `astro.config.mjs` points the runtime import at the fork's built
bundle.

The fork adds an open contribution (open authoring) workflow to the GitHub backend, enabled with
`open_authoring: true` in `public/admin/config.yml`:

- Users sign in with GitHub as usual.
- Users with write access commit directly to the repo, as before.
- Users without write access get a fork created for them automatically. Each save is committed to
  a branch on their fork and ends up in a pull request against `main`, to be reviewed and merged
  on GitHub.
- If the contributor already has open pull requests, saving asks whether to add the change to one
  of them or to submit it as a new pull request.

Build the fork with `pnpm cms:build` (run automatically as part of `pnpm build`). After changing
files under `vendor/sveltia-cms/src`, rerun `pnpm cms:build` to refresh the bundle used by
`pnpm dev`. The fork's own tests can be run with `pnpm vitest run` inside `vendor/sveltia-cms`.

The modified fork files are:

- `src/lib/services/backends/git/github/open-authoring.js` (new): fork creation, branch
  preparation, and pull request submission
- `src/lib/services/backends/git/github/commits.js`: commit to the fork branch when open
  authoring is active
- `src/lib/services/backends/git/github/files.js`: replace the collaborator gate with the open
  authoring access check
- `src/lib/services/config/parser/backend.js`: stop warning that `open_authoring` is unsupported
  for the GitHub backend

### Local no-auth mode

Local editing is enabled without OAuth.

1. Terminal A: `pnpm cms:proxy`
2. Terminal B: `pnpm dev`
3. Open [http://localhost:4321/admin](http://localhost:4321/admin)

With `local_backend: true`, saves write directly to local JSON files in this repo.

When editing a destination, district, restaurant, shop, park, or attraction locally, use the
**Upload and attach image** button to create an image record and attach it to the current entry on
save. The modal writes the uploaded file to `public/uploads` and creates draft metadata under
`src/content/images`. Existing images can still be selected through the searchable Image IDs field.
This inline workflow is local-only until the production OAuth/backend integration supports the same
multi-file operation.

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
2. Run `pnpm cms:proxy` and `pnpm dev`, then review records at `/admin` using the Drafts filter.
3. Verify the name, entity type, park linkage, status, address, and sources. Set **Draft** to off and
   save only when the record is ready to publish.
4. Run `pnpm check` before committing the reviewed JSON records.

Avoid bulk publishing the imported dataset: Wikidata's broad classifications can include entities
that are not amusement parks or attractions in OADB's intended sense.

## OAuth in production

Production deployments on Netlify use its built-in GitHub OAuth service, which is compatible with
Sveltia CMS.

- CMS config: `public/admin/config.yml`
- OAuth notes: `oauth/README.md`
