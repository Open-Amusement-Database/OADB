# Contributing to OADB

Thank you for helping grow the Open Amusement Database! Every park record, sourced historical date, photograph, and code improvement helps build a better shared foundation for the amusement park community.

## Ways to contribute

- **Suggest a correction** from the bottom of a park or attraction page. Describe missing attractions on the park page. For a missing park, [open an issue](https://github.com/Open-Amusement-Database/OADB/issues) or email `frederikcreemers+oadb@gmail.com`.
- **Share photos and coordinates** from [Contribute](https://oadb.fyi/contribute). Tap **I'm at a park**, choose a nearby park or search by name, then pick the park or a ride. At each spot, open the matching location panel and tap **Use my location**. Check GPS accuracy. You can also use the map or enter coordinates.
- **Work with an agent** using [your GitHub fork](#with-a-github-account) or [a review link](#without-a-github-account).
- **Edit the dataset directly** with [OADB Studio](#editing-data-with-oadb-studio-recommended) or [JSON](#editing-json-files-directly). For site improvements, see [code and schema changes](#contributing-code-and-schema-changes).

Use your own words and check that OADB may redistribute what you share under [its licenses](LICENSE.md#contributions). Cite the exact page supporting each claim or describe what you observed, where and when. Upload only your own photos through the public form and confirm you can release them under CC BY 4.0. Suggestions, evidence, photos and public credit appear on GitHub.

## Contributing with an agent

Try asking your agent to “Check whether Python at Efteling lists Vekoma as a manufacturer. Verify the claim, cite the source and show me the proposed edit.”

First identify the park and ride. Check existing data, including the ride model and history. A train supplier can differ from the original ride manufacturer. If the record already reflects the evidence, explain what you found and stop. If the match or evidence is ambiguous, resolve that before proposing an edit.

### With a GitHub account

Ask your agent to walk you through these steps. Sign in to GitHub yourself. Keep credentials out of chat.

1. [Fork OADB](https://github.com/Open-Amusement-Database/OADB/fork) or sync your existing fork. Clone the fork, start a branch from current upstream `main` and run `pnpm install`.
2. Have the agent locate the actual files under `src/content/`. Match records by immutable ID and parent park. File names can differ from IDs. Follow the [modeling guidelines](#data-modeling-guidelines) and edit the structured JSON directly. For a manufacturer addition, append the verified organization's ID to the attraction's `manufacturerIds`, preserve other entries and add supporting `sources`.
3. Run `pnpm check`. Review the diff, citations and any uncertainties together. Commit only the intended files.
4. With the contributor's approval, push the branch to their fork and open a draft pull request targeting [Open-Amusement-Database/OADB](https://github.com/Open-Amusement-Database/OADB) on `main`. On GitHub, choose **Compare across forks** and select the fork's branch. Summarize the changes, link the evidence and report validation results. Return the PR link to the contributor.

### Without a GitHub account

Choose one connection. All three expose the same tools.

- **Remote MCP** — Add `https://oadb.fyi/mcp` as a Streamable HTTP server in your agent's connector settings. Choose no authentication.
- **WebMCP** — Open [OADB](https://oadb.fyi/contribute) in a compatible browser and ask your browser agent to use the page's tools.
- **Local MCP** — In a checkout with dependencies installed, configure a stdio client to run `pnpm --dir /absolute/path/to/OADB --silent mcp`. This reads the public site. Pass a local dev origin as the last argument to test against your own build.

#### Preparing a suggestion

1. Call `search_oadb` with the park name. Use its ID as `parkId` when searching for a ride. Search `organizations` separately to resolve a manufacturer.
2. Call `get_oadb_entity` with `collection` and `subjectId`. Inspect the linked full record and verify claims independently. Never invent evidence or claim a personal visit on the contributor's behalf.
3. Call `prepare_contribution` with the same target, `evidence` and the proposed fields. Supported edits include `correctedName`, `addManufacturerId`, `location`, `entranceLocation` and `exitLocation`. Points use decimal degrees as `{"lat": 52.1, "lng": 4.3}`. Use `change` for other requests that need an editor.
4. Return the complete `reviewUrl`, including everything after `#`. Explain what will change. Anyone with the link can read the proposal. Leave account sign-in, credit, photo licensing and submission to the contributor.

#### Reviewing a suggestion

Open the link to edit the suggestion. Choose your public name once during account setup. Sign in or register with email, check the proposed changes, then choose **Submit for review**. OADB uses AI to extract edits from freeform suggestions after sign-in. You can send your original wording instead. Photos and locations have a separate form with direct submission. Stay in the same browser for email confirmation so OADB can restore the local draft. The OADB GitHub App opens a PR with your credit. Preparing a link alone sends nothing to GitHub.

## Scope: what belongs in OADB

### In scope

- **Permanent amusement and theme parks:** Fixed venues with a substantial offering of mechanical passenger rides, including indoor parks and family ride parks.
- **Seasonal, planned, and historical parks:** Permanent parks that open seasonally, upcoming parks under development, and former amusement parks that have closed.
- **Mixed venues with a mechanical ride area:** Parks combining a dedicated mechanical amusement area with animals, wildlife, models, indoor play, or water attractions (such as Bellewaerde or Serengeti-Park).
- **Associated resort amenities:** For qualifying parks or resorts, OADB documents rides, shows, seasonal events, themed regions, restaurants, shops, accommodations, entertainment districts, and resort waterparks.

### Not included

- **Temporary fairs and travelling carnivals:** Funfairs, city fairs, and travelling shows where attractions are brought in temporarily, even if they return to a dedicated event ground every year.
- **Water-only parks, swimming pools, and spas:** Standalone waterparks, pools, and spas without a substantial mechanical ride offering (waterparks belonging to a qualifying resort can still be listed under that destination).
- **Standalone zoos, aquariums, and other venues:** Zoos, aquariums, gardens, museums, playgrounds, sports or climbing venues, and show-only parks without a mechanical amusement area. An incidental visitor train, single small carousel, or lone simulator does not qualify an unrelated venue.

## Editing data with OADB Studio (recommended)

OADB Studio is the easiest way to edit records safely because it validates schemas, cross-record links, and file conflicts as you work.

### Local workflow

1. Fork and clone `https://github.com/Open-Amusement-Database/OADB`.
2. Install dependencies and start the dev server:
   ```bash
   pnpm install
   pnpm dev
   ```
3. Open [http://localhost:4321/admin](http://localhost:4321/admin) in a Chromium-based browser (required for the File System Access API).
4. Choose **Open local repository** and select your checkout's root directory.
5. Make your edits and save. Studio detects externally modified files, creates backups before writing, and attempts rollback if a multi-file save fails.
6. Run `pnpm check` to verify types and cross-record data integrity.
7. Commit your changes and open a pull request.

### Key Studio workflows

- **Adding attraction coordinates:** Open an attraction's **Locations** tab to place `location`, `entranceLocation`, and `exitLocation` on a map (`{ "lat": 52.1, "lng": 4.3 }` in decimal degrees). For a park-wide pass, choose **Add missing locations** (or open `/admin/locations`), pick a park, place markers, and use **Save & next** or **Skip**.
- **Quick photo contributions:** Open `/admin/contribute` to batch-upload up to 20 photos at once. Studio reads GPS coordinates locally to suggest nearby parks, strips embedded metadata, converts images to JPEG (up to 2400 px on the longest side), and writes the image files, image records, and subject links in one save.
- **Contributor profiles:** Manage your public display name and URL via the **Contributors** collection locally (or **My contributor profile** when connected through GitHub).
- **GitHub OAuth editing (maintainers):** Deployed Studio instances support **Connect GitHub** via Netlify's OAuth service (tokens stay in `sessionStorage`, and saves commit atomically to `main`). This requires direct repository write access; external contributors should use the local workflow and submit a pull request.

## Editing JSON files directly

If you prefer editing JSON directly in your editor:

1. Create or update JSON files under `src/content/*`.
2. Keep every `id` immutable and globally unique (along with its filename stem), and provide a clean `slug`.
3. Link child records using parent IDs (for example `parkId` on attractions or `destinationId` on parks).
4. For images, add a record under `src/content/images/` with `id`, uploaded image path, `licenseId`, and either `contributorId` or `attribution` (plus optional `attributionUrl`), then reference the image `id` in the subject entity's `imageIds` (and optionally `primaryImageId`).
5. Run `pnpm validate:data` (or `pnpm check`) before committing.

## Data modeling guidelines

All schemas are defined in [`src/content/schemas.ts`](src/content/schemas.ts). Follow these conventions so the dataset stays consistent and machine-readable.

### IDs, slugs, and relationships

- **`id`:** An internal immutable key used for references. Never change an existing entity's `id`.
- **`slug`:** Clean URL key. Attraction slugs are unique within a park (`/parks/{parkSlug}/{attractionSlug}`), and show slugs are unique within a park (`/parks/{parkSlug}/shows/{showSlug}`).
- **`wikidataId`:** Optional Wikidata QID (`Q...`) on core entities.
- **One-way references:** Store relationships once on the child or subject entity; reverse relationships are derived automatically:
  - Attractions point to parks via `parkId`.
  - Parks and entertainment districts point to destinations via `destinationId`.
  - Child organizations point to parent organizations via `parentOrganizationId`.
  - Restaurants and shops set exactly one of `parkId` or `districtId` (the two are mutually exclusive).

### Sources and history

- **Sources:** All content entities except contributor profiles can list `sources` with a `name` and optional `url`, `description`, or `imageId` (for physical sources like park signs or ride plaques).
- **Current state vs. `history`:** Top-level entity fields represent only the **current** state. Record openings, closures, renames, ownership changes, and transfers in the chronological `history` array.
- **Date precision:** Use the most precise supported ISO format available: `YYYY-MM-DD`, `YYYY-MM`, or `YYYY`. Do not invent exact days or months when only the year is documented.

### Attractions, relocations, and ride models

- **Relocations:** Keep one attraction `id` when a physical ride moves to another park. Record the transfer as a `parkId` change (with former and destination IDs) and include any name or slug change on the same history event so each park links to its installation. A track that moves independently may have its own record.
- **Installation photos:** Top-level `imageIds` illustrate the current installation. Attach photos of former installations to dated `history` events at the former park (a transfer event itself belongs to the destination park).
- **Ride models:** Manufacturer model families are parent records in `rideModels`. Standardized layouts, configurations, generations, and named variants are child records linked via `parentRideModelId`. Link attractions to the most specific supported model:
  - If the family is known but the specific variant is not, reference the parent family without setting `customConfiguration` (even if the family has standardized children).
  - Set `customConfiguration: true` only for a proven bespoke installation within a family that has standardized variants.
- **Multi-course attractions:** List named `courses` embedded on the attraction (using official course names where documented, or clear labels like `left`/`right` or color designations). Courses do not receive independent IDs.
- **`attractionType`:** Optional classification (`ride`, `activity`, `exhibit`, `theater`, or `movieTheater`) reflecting the main visitor experience (for example, an interactive scene remains an `exhibit`). Leave unset if unknown. Theaters are venues whose productions live in `shows`, separate from attraction lists.

### Shows, events, and park regions

- **Shows:** Require `id`, `slug`, `name`, and `parkId`. Optional fields include `showFormat` (`live`, `automated`, or `film`), `presentationMode` (`fixed`, `roaming`, or `parade`), `status` (`planned`, `active`, or `retired`, where `active` means part of the repertoire rather than performing today), and `seasonal`. Set at most one of `venueId` (a same-park attraction such as a theater or ride) or `enclosingParkRegionId`.
- **Show `runs`:** Represent engagement periods (not daily showtimes) with `label`, optional `startDate`/`endDate`, `status` (`announced` or `confirmed`; an elapsed announced date never confirms occurrence), optional `eventId` (source show dates independently from event dates), optional `scheduleNote`/`scheduleUrl`, and at least one source. A run-level `venueId` or `enclosingParkRegionId` replaces the show-level default location for that engagement.
- **Events:** Named time-limited programmes spanning one or more parks via `parkIds`, with optional `themes` (`winter`, `christmas`, `halloween`, `music`) and embedded `runs`. Reuse one event record across documented returns rather than creating annual edition entities. Attractions and park regions may list `eventIds` for event-specific discovery (do not tag permanent rides just because they stay open during an event).
- **Park regions:** Use sourced `aliases` for seasonal names of the same geographic place. Create a distinct region (with optional `seasonal`) only when a temporary area has a useful separate identity. Temporary stages only need an attraction record if their own venue identity or history is useful.

### Parks, destinations, and images

- **Parks:** Require `address` and `status`. Optional fields include `geo`, `administrativeHierarchy` (country-specific OpenStreetMap `admin_level` entries ordered from country toward the most local boundary), `destinationId`, `ownership`, and `operation`.
- **Destinations:** Classified as `shared-site` or `resort`. May embed `ownership`, `operation`, accommodations (`hotel`, `holiday-village`, `campsite`), and waterparks (name and website).
- **Images:** Reference a `contributorId` (which overrides legacy text credits) or provide `attribution` text and optional `attributionUrl`. Wikimedia Commons imports must retain the original creator's attribution rather than crediting the importer. The optional `suitableHeroImage` boolean marks editorially reviewed landscape photos eligible for the home-page hero background (requires a published, non-NoDerivatives license and a visual composition review).

## Reviewing drafts and research tooling

### Reviewing Wikidata drafts

Parks, destinations, and attractions imported from Wikidata start with `draft: true` so unreviewed entries do not appear publicly.

1. Run `pnpm dev` and open `/admin`.
2. Filter records by **Drafts**.
3. Verify the entity name, type, park linkage, status, address, and sources.
4. Turn **Draft** off and save only when the record is ready to publish.

Avoid bulk-publishing raw Wikidata imports, as Wikidata's classifications can include venues outside OADB's scope.

### Research and import scripts

- `pnpm location:parks -- --help`: Run cached, sequential OpenStreetMap administrative hierarchy lookups for parks. Follow the [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/) and run only one process at a time.
- `pnpm image:commons -- --help`: Inspect or import a Wikimedia Commons original using Studio's license eligibility and checksum checks.
- `pnpm init:wikidata`: Bulk-import parks, destinations, and attractions from Wikidata SPARQL (see [`scripts/init-from-wikidata.ts`](scripts/init-from-wikidata.ts) for flags such as `--countries`, `--page-size`, `--skip-attractions`, `--nominatim-url`, and `--nominatim-delay-ms`). Writes failures to `.oadb-agent/reports/wikidata-ingest-report.json` and merges into matching records while preserving existing draft/published state.
- `pnpm draft:wikidata`: Mark Wikidata-imported parks, destinations, and attractions as drafts.

### AI-assisted research

When using Codex or an AI coding assistant for targeted corrections, entity enrichment, or park inventory audits, point it to the repository's [OADB Research skill](.agents/skills/oadb-research/SKILL.md). Unresolved research gaps and local notes belong in `.oadb-agent/research-notes/` (git-ignored).

## Contributing code and schema changes

### Content model changes

When adding or modifying content fields:

1. Update the exported Zod schema in [`src/content/schemas.ts`](src/content/schemas.ts).
2. Update the collection registry in [`src/studio/core/collections.ts`](src/studio/core/collections.ts):
   - Represent entity references as immutable `...Id` or `...Ids` fields and add them to `relationships`.
   - Keep relationships on the child or subject entity; derive reverse relationships.
   - Provide helpful `titleFields` and `searchFields`.
   - Filter taxonomy relations by `kind`.
3. Update [`scripts/validate-data.ts`](scripts/validate-data.ts) if introducing a new reference type or cross-record rule.

### Verification commands

Run checks locally before opening a pull request (GitHub Actions runs `pnpm check` on every push and PR):

- `pnpm check` (runs `astro check` and `pnpm validate:data`)
- `pnpm lint` and `pnpm format`
- `pnpm test:studio` (Studio unit tests)
- `pnpm test:studio:browser` (Playwright browser tests)
- `pnpm build` (recommended when modifying Astro pages, layouts, or config)

## Pull request checklist

- [ ] New or changed facts include reliable sources (and images carry valid licenses and attributions).
- [ ] Immutable `id` values, `slug` uniqueness, and child-to-parent relationships follow the modeling guidelines.
- [ ] Raw Wikidata drafts are reviewed individually rather than bulk-published.
- [ ] `pnpm check` passes locally with no errors.
- [ ] Code or schema changes include updated Studio registry entries, validation, linting, and tests where applicable.
