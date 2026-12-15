# Contributing to OADB

You can contribute on [oadb.fyi](https://oadb.fyi/contribute/) with an email address. If you prefer to work on GitHub, you can edit the data or code in a fork and open a pull request.

## Ways to contribute

- Choose **Suggest changes** at the bottom of a park or attraction page to correct a record. Describe missing attractions on the park page. For a missing park or a feature request, [open an issue](https://github.com/Open-Amusement-Database/OADB/issues) or email `frederikcreemers+oadb@gmail.com`.
- **Share photos and coordinates** from [Contribute](https://oadb.fyi/contribute). Tap **I'm at a park**, choose a nearby park or search by name, then pick the park or a ride. At each spot, open the matching location panel and tap **Use my location**. Check GPS accuracy. You can also use the map or enter coordinates.
- **Work with an agent** using [your GitHub fork](#with-a-github-account) or [a review link](#without-a-github-account).
- **Edit the dataset directly** with [OADB Studio](#editing-data-with-oadb-studio-recommended) or [JSON](#editing-json-files-directly). For site improvements, see [code and schema changes](#contributing-code-and-schema-changes).

Use your own words and check that OADB may redistribute what you share under [its licenses](LICENSE.md#contributions). Cite the exact page supporting each claim or describe what you observed, where and when. Upload only your own photos through the public form and confirm you can release them under CC BY 4.0. Suggestions, evidence, photos and public credit appear on GitHub.

See [how public contributions work](src/contributions/README.md) for saved drafts, adding photos to a pending contribution, managing your public name and tracking a submission.

## Contributing with an agent

Try asking your agent to “Check whether Python at Efteling lists Vekoma as a manufacturer. Verify the claim, cite the source and show me the proposed edit.”

First identify the park and ride. Check existing data, including the ride model and history. A train supplier can differ from the original ride manufacturer. If the record already reflects the evidence, explain what you found and stop. If the match or evidence is ambiguous, resolve that before proposing an edit.

### With a GitHub account

Ask your agent to walk you through these steps. Sign in to GitHub yourself. Keep credentials out of chat.

1. [Fork OADB](https://github.com/Open-Amusement-Database/OADB/fork) or sync your existing fork. Clone the fork, start a branch from current upstream `main` and [install the dependencies](#running-oadb-locally).
2. Have the agent locate the actual files under `src/content/`. Match records by immutable ID and parent park. File names can differ from IDs. Follow the [modeling guidelines](src/content/README.md#data-modeling-guidelines) and edit the structured JSON directly. For a manufacturer addition, append the verified organization's ID to the attraction's `manufacturerIds`, preserve other entries and add supporting `sources`.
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

## Running OADB locally

Use Node.js 22.12 or newer and pnpm 10 or newer. [Fork OADB](https://github.com/Open-Amusement-Database/OADB/fork),
clone your fork and run these commands from the repository root.

```sh
pnpm install
pnpm dev
```

Open [the local site](http://localhost:4321) or follow the URL printed by Astro.
For account callbacks, the GitHub App and AI Gateway, see [deployment setup](src/contributions/README.md#deployment).

## Editing data with OADB Studio (recommended)

After [starting the site](#running-oadb-locally), open [Studio](http://localhost:4321/admin) in a
Chromium-based browser. Choose **Open local repository** and select your checkout's root directory.
Studio checks your edits and linked records as you work. The [Studio guide](src/studio/README.md)
covers batch photo uploads, map editing, contributor credits and GitHub access for maintainers.

## Editing JSON files directly

1. Find the record in [the dataset](src/content/README.md). Check its ID and parent park.
2. Follow the [data modeling guidelines](src/content/README.md#data-modeling-guidelines) for IDs,
   relationships, dated changes and photo credits. Copy the structure of a related record when adding a new one.
3. Run `pnpm validate:data` to check the JSON and its references, then review the diff.

## Reviewing drafts and research tooling

### Reviewing Wikidata drafts

Parks, destinations, and attractions imported from Wikidata start with `draft: true` so unreviewed entries do not appear publicly.

1. Run `pnpm dev` and open `/admin`.
2. Filter records by **Drafts**.
3. Verify the entity name, type, park linkage, status, address, and sources.
4. Turn **Draft** off and save only when the record is ready to publish.

Avoid bulk-publishing raw Wikidata imports, as Wikidata's classifications can include venues outside OADB's scope.

### Research and import scripts

Use [Park Desk](scripts/park-desk/README.md) to coordinate local park research and handoffs with `pnpm research:desk`.

- `pnpm location:parks -- --help`: Run cached, sequential OpenStreetMap administrative hierarchy lookups for parks. Follow the [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/) and run only one process at a time.
- `pnpm image:commons -- --help`: Inspect or import a Wikimedia Commons original using Studio's license eligibility and checksum checks.
- `pnpm init:wikidata`: Bulk-import parks, destinations, and attractions from Wikidata SPARQL (see [`scripts/init-from-wikidata.ts`](scripts/init-from-wikidata.ts) for flags such as `--countries`, `--page-size`, `--skip-attractions`, `--nominatim-url`, and `--nominatim-delay-ms`). Writes failures to `.oadb-agent/reports/wikidata-ingest-report.json` and merges into matching records while preserving existing draft/published state.
- `pnpm draft:wikidata`: Mark Wikidata-imported parks, destinations, and attractions as drafts.

### AI-assisted research

When using Codex or an AI coding assistant for targeted corrections, entity enrichment, or park inventory audits, point it to the repository's [OADB Research skill](.agents/skills/oadb-research/SKILL.md). Unresolved research gaps and local notes belong in `.oadb-agent/research-notes/` (git-ignored).

## Contributing code and schema changes

[Run the site locally](#running-oadb-locally) to work on the Astro pages. For editor changes,
see [Studio](src/studio/README.md). For the submission flow, account linking or agent tools,
see [public contributions](src/contributions/README.md).

### Content model changes

When adding or modifying content fields, check the [data model](src/content/README.md#data-modeling-guidelines) and update the following files.

1. Update the exported Zod schema in [`src/content/schemas.ts`](src/content/schemas.ts).
2. Update the collection registry in [`src/studio/core/collections.ts`](src/studio/core/collections.ts):
   - Represent entity references as immutable `...Id` or `...Ids` fields and add them to `relationships`.
   - Keep relationships on the child or subject entity and derive reverse relationships.
   - Provide helpful `titleFields` and `searchFields`.
   - Filter taxonomy relations by `kind`.
3. Update [`scripts/validate-data.ts`](scripts/validate-data.ts) if introducing a new reference type or cross-record rule.

### Verification commands

Run `pnpm check` before opening a pull request. Choose additional checks for the parts you changed.

- `pnpm check` runs `astro check` and `pnpm validate:data`.
- `pnpm lint` checks for code issues. `pnpm format` runs Prettier across the repository. Review the diff for unrelated changes.
- `pnpm test:studio` (Studio unit tests)
- `pnpm test:studio:browser` (Playwright browser tests)
- `pnpm exec vitest run src/contributions` (public contributions and agent tools)
- `pnpm build` builds the site after page, layout or configuration changes. Pass `--force` for a full rebuild. Use `pnpm preview` to inspect the result locally.

## Pull request checklist

- [ ] New or changed facts include reliable sources (and images carry valid licenses and attributions).
- [ ] Immutable `id` values, `slug` uniqueness, and child-to-parent relationships follow the modeling guidelines.
- [ ] Raw Wikidata drafts are reviewed individually rather than bulk-published.
- [ ] `pnpm check` passes locally with no errors.
- [ ] Code or schema changes include updated Studio registry entries, validation, linting, and tests where applicable.
