# OADB (Open Amusement Database)

OADB is an open-source, community-maintained database of amusement parks, attractions, shows, events, and park history around the world. It is built with [Astro](https://astro.build/) and stores all structured data as versioned, [Zod](https://zod.dev/)-validated JSON files right in this repository.

## Help improve OADB

- **Found a mistake?** Choose **Suggest changes** at the bottom of a park or attraction page. Include a source. You can sign in with email when you submit.
- **Visiting a park?** Open [Contribute](https://oadb.fyi/contribute) and tap **I'm at a park** to share photos or mark rides, entrances and exits.
- **Working with an AI agent?** [With GitHub](CONTRIBUTING.md#with-a-github-account), have it prepare a sourced change in your fork. [Without GitHub](CONTRIBUTING.md#without-a-github-account), connect the agent to `https://oadb.fyi/mcp` or use WebMCP and review the suggestion on OADB.

## Why OADB exists

Enthusiast projects such as coaster trackers, trip planners, wait-time dashboards, park maps, and historical archives often end up rebuilding the same lists of parks, rides, manufacturers, and dates from scratch. OADB provides a shared, machine-readable dataset with stable IDs and documented sources so developers, researchers, and fans can focus on building tools and sharing verified information.

## Scope

OADB documents permanent amusement and theme parks around the world, including operating, seasonal, planned, and historical parks, as well as mixed venues with a dedicated mechanical ride area (and their associated attractions, shows, events, park regions, dining, shops, and resort amenities).

Temporary travelling fairs, standalone waterparks or swimming pools without a substantial mechanical ride offering, and standalone zoos, aquariums, or museums without a mechanical amusement area are out of scope. See [`CONTRIBUTING.md`](CONTRIBUTING.md#scope-what-belongs-in-oadb) for details.

## Dataset overview

Content collections live under `src/content/*`. They are validated by Zod schemas in [`src/content/schemas.ts`](src/content/schemas.ts) and registered for the editor in [`src/studio/core/collections.ts`](src/studio/core/collections.ts).

| Category | Collections |
| --- | --- |
| Places & areas | `parks`, `destinations`, `districts`, `parkRegions` |
| Experiences & venues | `attractions`, `shows`, `events`, `restaurants`, `shops` |
| Industry & models | `rideModels`, `organizations` |
| Media & lookups | `images`, `contributors`, `licenses`, `taxonomy` |

### Using the data and attribution

- **Structured records:** All JSON entities live in `src/content/*` and can be read directly or consumed through builds.
- **Photos:** Each photograph carries its own license and attribution stored in `src/content/images/` (linking to `licenses` and `contributors`).
- **Coordinates:** Coordinates citing OpenStreetMap are © OpenStreetMap contributors and are available under the [Open Database License (ODbL)](https://opendatacommons.org/licenses/odbl/1-0/).

### Querying parks and attractions

Open `/query` to combine filters, sort results, or edit the generated SQLite query. The SQL editor lists the columns and includes examples. Join `attractions.park_id` to `parks.id`. A relocated attraction keeps its ID and has a row for each park where it was installed. Park counts include historical installations.

`pnpm build` generates `generated/query.sqlite` from published records when Astro renders the page. The JSON files remain the source of truth. In development, open `/query` once after starting `pnpm dev` to generate the snapshot before calling the API.

```sh
curl -X POST http://localhost:4321/api/query \
  -H 'Content-Type: application/json' \
  -d '{"sql":"SELECT country, count(*) AS parks FROM parks GROUP BY country ORDER BY parks DESC, country","offset":0}'
```

The response contains `columns`, an array of `rows` in column order and a boolean `more`. Use a stable `ORDER BY` and increment `offset` by 50 for each subsequent page. The endpoint accepts one read-only `SELECT` or `WITH` query, allows 8 KiB per request, and stops the SQLite process after 1.5 seconds. Each page allows up to 50 rows, 32 columns and 256 KiB of result data. Netlify rate limiting is configured for 30 requests per minute per IP and domain.

## Getting started

### Prerequisites

- Node.js 22+
- `pnpm` 10+

### Quick start

```bash
pnpm install
pnpm dev
```

Open [http://localhost:4321](http://localhost:4321) to browse the site locally, and run `pnpm check` before committing changes.

### Common commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the local Astro dev server and OADB Studio |
| `pnpm build` | Build the static site (uses incremental build cache in `node_modules/.astro`; pass `--force` to rebuild all pages) |
| `pnpm preview` | Preview the built site locally |
| `pnpm check` | Run `astro check` and `pnpm validate:data` |
| `pnpm validate:data` | Validate all JSON records and cross-record references |
| `pnpm lint` | Run ESLint across the repository |
| `pnpm format` | Format files with Prettier |
| `pnpm research:desk` | Launch [Park Desk](scripts/park-desk/README.md) for local ACP park research and handoff |
| `pnpm test:studio` | Run OADB Studio unit tests (Vitest) |
| `pnpm test:studio:browser` | Run OADB Studio browser tests (Playwright) |

## OADB Studio (`/admin`)

OADB includes a built-in browser CMS built with vanilla TypeScript and [Declarative Forms](https://wolfoo2931.github.io/declarative-forms/). It supports all 15 collections, searchable ID relationships, nested records, Zod and cross-record validation, guarded deletion, and image uploads.

- **`/admin`:** Full repository editor. Run `pnpm dev`, open [http://localhost:4321/admin](http://localhost:4321/admin) in a Chromium-based browser, and choose **Open local repository** (uses the File System Access API). On deployed builds, maintainers with repository write access can sign in with GitHub via Netlify OAuth (see [`oauth/README.md`](oauth/README.md)).
- **`/admin/contribute`:** Mobile-friendly batch photo uploader with local GPS park suggestions, JPEG conversion, EXIF stripping, and optional AI subject suggestions.
- **`/admin/locations`:** Map workflow for placing missing attraction, entrance, and exit coordinates park by park.

### Optional environment variables

- `PUBLIC_MAP_STYLE_URL`: Custom MapLibre style JSON URL (defaults to OpenFreeMap Liberty).
- `PUBLIC_MAP_SATELLITE_STYLE_URL`: MapLibre-compatible satellite style JSON URL to enable the **Map / Satellite** toggle in location editors.
- `OPENAI_API_KEY`: Server-only key (never prefix with `PUBLIC_`) to enable **Suggest subject with AI** in `/admin/contribute`. Manual photo assignment works without an API key.
- `OPENAI_PHOTO_MODEL`: Optional Responses API model override for photo recognition (defaults to `gpt-6.1-terra`).

See [`.env.example`](.env.example) for a template. Restart the dev server (or redeploy) after changing environment variables.

## Public contributions

Choose **Suggest changes** at the bottom of a published park or current attraction page.
Describe any missing or incorrect information and how you know. You can also correct the name,
update a park location, mark a ride, entrance or exit, and attach original photos.
**Photos & locations** opens a separate form with direct submission and no extra preview.
**Save on this device** keeps the draft and prepared photos in IndexedDB.
Reopen it from `/contribute` in the same browser. **Review suggestion** saves the draft and shows
the proposed edits and evidence. Photos and coordinates upload only when you submit. Each submission supports eight photos and 3 MB of prepared
JPEGs in total. The photos are published under CC BY 4.0.

The Netlify function verifies the contributor's Netlify Identity session. The OADB GitHub App
writes the changes against a snapshot of main, creates a contribution branch and opens a PR.
GitHub sign-in uses Netlify Identity. Every PR is authored by the app and credits the contributor's
chosen public name and OADB profile. Account setup saves the name in Netlify Identity user metadata (`oadb_credit`). The server reads it from the signed-in account. Account emails stay out of the repository. CI validates the
data on the PR. A retry of the same submission recovers the original PR.

Written suggestions open draft PRs so an editor can apply the change before merging. When the
submission contains only a written suggestion, remove the temporary JSON note in `.contributions/`
after updating the record. OADB applies name corrections, pins, manufacturer additions and photos to the branch automatically.

### Agent tools

The [agent contribution guide](CONTRIBUTING.md#contributing-with-an-agent) covers setup, examples and the two submission paths.
WebMCP, the local stdio server and the Netlify function at `/mcp` share [three read-only tools](src/contributions/tools.ts).
The build generates `/contribution-data.json` from published records. Netlify bundles this snapshot with the function.
The tools require no account or additional secrets. Submission still requires the contributor's OADB session.

For local development, run `pnpm dev`, then point an MCP client at `http://localhost:4321/mcp` or use
`pnpm --silent mcp http://localhost:4321` for stdio. Substitute the actual dev origin.
Run `pnpm exec vitest run src/contributions` for the protocol and publishing tests.

### Deployment

To enable submissions on a Netlify deployment:

- Enable Netlify Identity on the project. Enable email confirmation for open registration and
  optionally enable GitHub under external providers. Invite-only users can accept their
  invitation on the account page by choosing a password. Guests who sign in or confirm their
  email in the same browser return to their saved suggestion for a final review.
- Set `OADB_POW_SECRET` for Netlify Functions to a random 32-byte key encoded as hex. Use a
  separate key per deploy context. The browser solves a small proof of work in a worker on
  email signup or the first GitHub submission. Invitations bypass the check. The Identity
  hook verifies the proof against the signup email. For GitHub, the submission function
  verifies it against the authenticated user ID and saves the verification flag in the
  `contributor-verification` Blobs store. The server signs the purpose, data, timestamp, salt
  and solution with HMAC-SHA256. A proof can be retried for the same purpose and data for
  five minutes. No challenge records are stored.
- Install a GitHub App on this repository with **Contents: read and write** and **Pull requests:
  read and write**. Set `OADB_GITHUB_APP_ID`, `OADB_GITHUB_INSTALLATION_ID` and
  `OADB_GITHUB_PRIVATE_KEY` as server-only Function environment variables.
- Use Node 22.12 or newer. Local Astro development supports composing, saving and previewing
  drafts. Testing real account callbacks and PR creation requires a configured Netlify deployment.

## Contributing

Contributions of park research, corrections, photos, and code are welcome!

- Read [`CONTRIBUTING.md`](CONTRIBUTING.md) for contributor workflows, data-modeling rules, draft review guidance, research scripts, and pull request checks.
- Report a mistake or suggest a park or feature on [GitHub Issues](https://github.com/Open-Amusement-Database/OADB/issues), or email `frederikcreemers+oadb@gmail.com`.
