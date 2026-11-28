# OADB (Open Amusement Database)

OADB is an Astro site where all structured data is stored as versioned JSON files in this repository.

## Home hero photos

Images can opt into hero backgrounds with the optional `suitableHeroImage` boolean, editable in
Studio's **Image** tab. Missing or false values are excluded. The initial visual and dimension review
of all 352 images approved 62; decisions and oriented dimensions are in
[`reports/hero-image-review.json`](reports/hero-image-review.json). The flag is editorial approval for
a landscape background, not an automatic dimension check. New or replacement photos need a fresh
composition review before approval.

The home page includes published, approved images with published licenses, excluding NoDerivatives
licenses. A deterministic shuffle seeded by the current **UTC date** picks up to five photos in the
browser. Visitors using the same deployed collection and date see the same set; the selection changes
at midnight UTC, including on pages left open. This needs no Netlify function, database, scheduled
build, or daily deployment. Changes to the approved collection become available with the next normal
site build/deploy. The date comes from the visitor's clock.

Decorative photos crossfade every 15 seconds without carousel controls. Reduced-motion preference
and hidden-tab handling stop automatic rotation. Credits and license links follow the visible photo. Production
uses [Netlify Image CDN](https://docs.netlify.com/build/image-cdn/overview/) to resize only the requested
photos; development and failed CDN requests fall back to the original uploads. Without JavaScript,
the logo, title, search field, and plain background remain available.

## Data structure

Content collections live in `src/content/*` and are validated by Zod in `src/content/schemas.ts`.

- `organizations`: legal and operating entities
- `images`: repository-hosted image metadata referenced by place entities
- `contributors`: reusable image credits with an immutable ID, display name, and public URL
- `destinations`: travel destinations that group parks and can embed accommodations and waterparks,
  classified as `shared-site` or `resort`
- `districts`: admission-free entertainment districts linked to a destination
- `restaurants`: restaurants belonging to exactly one park or entertainment district
- `shops`: shops belonging to exactly one park or entertainment district
- `parks`: parks with location, status, destination, ownership, and operation data
- `rideModels`: manufacturer-specific model families and their child layouts, configurations,
  generations, and named variants
- `attractions`: park-linked attractions, including roller coaster-specific fields
- `shows`: park-linked productions, optionally located at an attraction or in a park region, with sourced performance runs
- `events`: named visitor programmes spanning one or more parks, with sourced runs
- `parkRegions`: named areas within parks, including useful distinct seasonal areas
- `taxonomy`: normalized lookup entries (elements, lift mechanisms, statuses, etc.)

Key model rules:

- `id` is an internal immutable key used for references.
- `slug` is the clean URL key. Attraction slugs are unique within a park and appear under
  `/parks/{parkSlug}/{attractionSlug}`.
  Show slugs are also unique within a park and appear under `/parks/{parkSlug}/shows/{showSlug}`.
- `wikidataId` (optional, `Q...`) can be stored on core entities.
- Relationships are encoded once on the child or subject entity; reverse relationships are derived.
- Content entities other than contributor profiles can list sources with a name and optional URL, description, and `imageId`. Use the
  image reference for physical sources such as signs or ride plaques.
- Content entities other than contributor profiles have a chronological `history` of typed events. Opening, closure, ownership, and
  naming changes belong there; top-level entity fields describe only the current state.
- Historical dates use the most precise supported ISO form available: `YYYY-MM-DD`, `YYYY-MM`, or
  `YYYY`.
- Attractions point to parks through `parkId`; parks and districts point to destinations through
  `destinationId`; child organizations point to parents through `parentOrganizationId`.
- Keep one attraction ID when a physical ride moves. Record the transfer as a `parkId` change
  with the former and destination IDs. Record any change of name or slug on the same event so
  each park can link to its installation. A track that moves independently can have its own record.
- Attach installation photographs to a history event with `imageIds`. A transfer event belongs
  to the destination park. For a photo of the former installation, use a dated event at the former park.
  Top-level attraction photos illustrate the current installation.
- Ride-model families are parent records. A standardized layout, configuration, generation, or
  named variant is a child record linked through `parentRideModelId`. Attractions reference the
  most specific supported model. If the family is known but the variant is not, reference the
  family without a custom flag, including when it has standardized children. A proven bespoke
  installation in a family with standardized variants uses `customConfiguration: true`.
- Multi-course attractions may list named `courses`. Use official course names from available
  sources where possible; otherwise use clear identifiers such as `left`/`right` or color-based
  designations. Courses are embedded descriptions and do not receive independent IDs.
- `attractionType` is optional: `ride`, `activity`, `exhibit`, `theater`, or `movieTheater`.
  Classify the main visitor experience; an interactive scene remains an exhibit. Unknown types
  stay unset. Theaters are venues; their productions live in `shows`, separately from attraction lists.
- Shows require an immutable ID, slug, name and `parkId`. Optional `showFormat` is `live`
  (performers are essential), `automated` (programmed physical figures, fountains or lights), or
  `film` (a screened presentation, including effects). Optional `venueId` references an attraction
  in the same park, including theaters and rides used for entertainment. Venue show lists are derived
  from that link. Alternatively, `enclosingParkRegionId` locates an act in a same-park area. Set at
  most one: a venue supplies its enclosing area. Either reference may be omitted. Optional
  `presentationMode` is `fixed`, `roaming`, or `parade`, independent of the show's format.
- A show is a production at a park. Optional lifecycle `status` is `planned`, `active` or `retired`;
  active means part of the repertoire, not necessarily performing today. Optional `seasonal`
  describes availability without promising an annual return. Ending a run does not retire a show.
- Optional show `runs` contain a `label`, optional `startDate`/`endDate` (including partial dates),
  `status` (`announced` plans or `confirmed` observed runs), and at least one source. A label can
  identify a season whose dates are unknown. Record each documented return on the same production;
  run dates belong here, while general production changes belong in `history`. Runs describe
  engagement periods, not daily showtimes. An elapsed announced date never confirms occurrence.
- Show runs may set either `venueId` or `enclosingParkRegionId`, referencing a location in the show's
  park. A run location replaces the entire show-level location for that engagement; a run area does
  not inherit the default venue. Omitting both uses the show-level default. For a moving production
  with unknown locations in some periods, leave the show-level location unset and locate only the
  supported runs. Keep location evidence in the run's sources. Venue pages derive their show lists,
  date ranges and timing from the runs at that venue; the full production remains on its show page.
- Events represent named time-limited programmes, whether recurring or one-off. Required `parkIds`
  lists participating parks; one programme may cover several parks. Optional `themes` supports
  `winter`, `christmas`, `halloween`, and `music`, in combination. Leave it unset when none applies.
  Reuse one event record across documented returns, with embedded `runs` following the same dated,
  sourced, announced/confirmed structure as show runs; do not create annual edition entities.
- Show runs may reference an `eventId` that includes their park. Source show dates independently:
  event dates do not establish that a show performs for the entire event. Both event and show runs
  accept optional `scheduleNote` and `scheduleUrl` for selected days, exceptions and an official
  calendar. Date windows never imply daily operation.
- Park regions may have sourced `aliases` for seasonal names of the same place. A seasonal retheme
  alone does not create a new geographical area. Use a distinct region when a temporary area has a
  useful separate identity; optional `seasonal` describes its availability. A temporary stage needs
  an attraction record only when its own venue identity/history is useful; otherwise locate acts in
  the region and describe the stage.
- Attractions and park regions may list `eventIds` for events they belong to. Each event must include
  their park. These links support discovery, not dates or participation in every edition. Do not
  associate every permanent ride with an event just because it stays open during it. Shows link to
  events on their runs instead. No reverse lists are stored on events.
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
   - optionally classify `attractionType` and fill supported ride-model and trajectory details
5. Images:
   - add an image record under `src/content/images` with an `id`, an uploaded image path,
     `licenseId`, and either `contributorId` or `attribution` text with an optional `attributionUrl`
   - contributor references use the profile's current name and URL, taking precedence over any
     legacy text credit; profile edits update those credits on the next site build
   - add its ID to a place's `imageIds` array
   - optionally set `primaryImageId` to one of that entity's `imageIds`
6. Run validation:
   - `pnpm validate:data`

## Run locally

- Install deps: `pnpm install`
- Start site: `pnpm dev`
- Run checks: `pnpm check`

`pnpm build` prerenders with three workers. Astro reuses cached attraction pages and park
ride lists when their records and related display data are unchanged. Venues with show
schedules render on every build so their date-sensitive listings stay current. Keep
`node_modules/.astro` between local builds to reuse the cache. Use `pnpm build --force`
to render every page and refresh the cache.

## Research with Codex

Use the repository's [OADB Research skill](.agents/skills/oadb-research/SKILL.md) for targeted
corrections, entity enrichment, or inventory audits. For example:

```text
Use $oadb-research to verify and update the opening dates of Toverland and Bobbejaanland.
```

Supported in-scope edits can be applied directly. Sources and supported alternatives are documented
in the database; consequential modeling decisions are presented with evidence. Markdown files in
`.oadb-agent/research-notes/` hold unresolved research gaps and next steps not already documented in
the database. Notes are pruned as findings are recorded; past reports belong in
`.oadb-agent/research-archive/`. Both directories are local and git-ignored. The skill reads live
schemas and runs `pnpm check` after content or model changes; no API key is needed.

Supporting commands:

- `pnpm location:parks -- --help`: select parks for cached, sequential OSM hierarchy lookups.
  Previews can make network requests but do not write park content. Full sweeps require an explicit
  alternative endpoint. Only one process should use this client/cache at a time.
- `pnpm image:commons -- --help`: inspect or import a Commons original with Studio's eligibility
  and checksum checks. Subject selection and image links remain the researcher's responsibility.

The separate `pnpm research` API pipeline remains as legacy tooling with its own credentials,
prompts, caching, and costs. The Codex skill does not run it, and skill changes do not update its
prompts. `pnpm research:costs` reports its recorded API usage.

## CMS (`/admin`)

OADB Studio is a repository-specific CMS built with vanilla TypeScript and
[Declarative Forms](https://wolfoo2931.github.io/declarative-forms/). It supports all content
collections, searchable ID relationships, nested record modals, Zod and cross-record validation,
guarded deletion, and atomic image upload/attachment.

### Local editing

1. Run `pnpm dev`.
2. Open [http://localhost:4321/admin](http://localhost:4321/admin).
3. Choose **Open local repository** and select this checkout's root directory.

Local editing requires a Chromium-based browser and the File System Access API. Studio verifies the
repository, detects externally changed files, creates backups before writes, and attempts rollback
if a multi-file save fails.

### Attraction locations

Attractions optionally store `location`, `entranceLocation`, and `exitLocation`, each as
`{ "lat": 52.1, "lng": 4.3 }` in decimal degrees. Each point can be set independently.
Coordinates that cite OpenStreetMap are © OpenStreetMap contributors and are available under the
[Open Database License](https://opendatacommons.org/licenses/odbl/1-0/).
The attraction editor's **Locations** tab provides a shared map with three draggable markers,
coordinate inputs, and a clear action. Select a point and click the map to place it. New points
start with the map centered on the parent park, without saving that center as a location.

Studio uses `PUBLIC_MAP_STYLE_URL` when configured, otherwise OpenFreeMap's Liberty street map.
Set `PUBLIC_MAP_SATELLITE_STYLE_URL` to a MapLibre-compatible satellite style JSON URL to enable
the **Map / Satellite** toggle. Its style must include the imagery provider's attribution and
use a browser-safe access token if required. These public URLs are included in the client bundle.
Restart the development server or rebuild the deployment after changing them. Coordinate editing
remains available if imagery cannot load.

For a park-wide pass, choose **Add missing locations** in Studio (or open `/admin/locations`).
Choose a park, place the current attraction's marker, optionally place its entrance and exit,
then choose **Save & next**. Only attractions without a location are queued, including drafts.
**Skip** leaves the record unchanged; skipped attractions can be revisited at the end.
Each save uses the connected repository backend and keeps the map open for the next attraction.
Local location saves validate the attraction and check that its file has not changed externally,
without rereading the rest of the repository. Other local editing workflows retain repository-wide
conflict checks; reconnect to pick up external edits to unrelated records.

### GitHub editing

Choose **Connect GitHub** in a deployed Studio. Authentication uses Netlify's GitHub OAuth service
and the token stays in `sessionStorage`. Editors must have direct write access. Each save creates
one atomic commit on `main`; a changed head is shown as a conflict and is never overwritten.
Open-authoring forks and pull requests are not supported in this version.

Choose **My contributor profile** to edit the public name and URL used for your image credits.
New profiles default to your GitHub username and profile URL. The immutable `github-{account ID}`
identifier keeps the profile linked if your GitHub username changes; saved custom details are
never replaced by GitHub defaults. Profiles have no slug or draft state. Local editors can manage
profiles through the **Contributors** collection.

### Quick photo contributions

Open `/admin/contribute` (bookmark it on your phone), or choose **Contribute photos**
in Studio. On mobile, connect GitHub with an account that can write to this repository.
Choose up to 20 photos, review the GPS-based park suggestions, and assign each photo
to the park itself, a ride, restaurant, or shop. **Use this park for all photos**
speeds up a batch from one visit. Search remains available when GPS is absent.
Hotels and individual pools are not selectable in this first version.

Photos are converted to JPEG, limited to 2400 pixels on the longest side, and stripped
of embedded metadata after reading GPS locally. HEIC/HEIF conversion loads only when
needed. Credit and license apply to the batch. Saving adds the image files, image
records, and subject relationships in one backend commit and preserves primary images.
GitHub uploads default to your contributor profile; your first batch creates the profile in the
same commit if you have not saved it yet. You can select another saved contributor or enter a
manual credit. Image editors also offer a searchable contributor selector. Commons imports keep
the original creator's attribution rather than crediting the person importing the file.

For optional AI subject suggestions, set `OPENAI_API_KEY` in your local `.env` or in
Netlify's runtime environment. `OPENAI_PHOTO_MODEL` defaults to `gpt-6.1-terra` and can
select another image-capable Responses API model supporting structured outputs.
Restart the dev server after changing `.env`; redeploy after configuring Netlify.
The key stays on the server. **Suggest subject with AI** sends the prepared photo and
the selected park's inventory to OpenAI with `store: false`; **Use suggestion** applies
the result for review. Manual assignment works without an API key.

The recognition endpoint is a Netlify function; the rest of the site stays static.
The Astro dev server serves the same handler during local development.
It checks the connected GitHub account's write permission on `frederikcreemers/oadb`
before spending the API allowance. Loopback requests in local development may use it
without GitHub authentication; LAN and production requests require GitHub. If deploying
a fork, update the repository in both the GitHub backend and recognition handler.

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
