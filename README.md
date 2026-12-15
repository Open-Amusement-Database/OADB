# OADB (Open Amusement Database)

OADB is an open-source, community-maintained database of amusement parks, attractions, shows, events, and park history around the world. It is built with [Astro](https://astro.build/) and stores all structured data as versioned, [Zod](https://zod.dev/)-validated JSON files right in this repository.

## Help improve OADB

- **Found a mistake?** Choose **Suggest changes** at the bottom of a park or attraction page. Include a source. You can sign in with email to review your suggestion.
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

Choose **Suggest changes** at the bottom of a published park or attraction page.

- **Suggest changes** opens the editor. After sign-in, **Review suggestion** sends only the suggestion text and target identifiers to a Netlify Function. The function sends the collection, current name and text to GPT-6 Luna through Netlify AI Gateway. Check the proposed name, manufacturer or minimum rider height before submitting. You can discard the AI edits and send the original text to an editor.
- **Photos & locations** accepts park, ride, entrance and exit pins plus up to eight original photos (3 MB total after resizing). Sign in and submit directly from this form. Photos are published under CC BY 4.0.
- **Add to today’s pending contribution** groups photos and locations from the same park in one pull request. Choose an earlier submission or uncheck the box to start another. You can also pick **Add photos or locations** in **My contributions**. The day follows your device’s time zone. Written suggestions always open separately.
- **Save on this device** keeps a draft and prepared photos in IndexedDB. Reopen it from `/contribute` in the same browser. Successful submission removes the local draft.

Use **Profile settings** in the account menu to change your display name or email and to link or unlink GitHub.
New GitHub signups use the numerical ID from the GitHub avatar supplied to the server at signup.
Older accounts and accounts without a recognizable signup avatar can link manually. For an email
account, confirm your OADB password and authorize GitHub. If you already signed up with GitHub,
sign in with GitHub and set a password in Profile settings to use email sign-in too.

Sign-ins linked to the same GitHub account share the public `github-<id>` contributor profile used
by Studio. Link GitHub before saving your first name to avoid creating a separate profile. Unlinking separates future
credit and history without changing published credits or disabling Netlify Identity sign-in with a
matching verified email. Only the original sign-in can append to a pending submission.

OADB sends only the proposed public name to Jev through Netlify AI Gateway. Each contributor
profile gets five checks per UTC day, including initial setup, rejected names and failed model
calls. Saving the current name or requesting manual review uses no additional check.

- **Allow** commits the contributor file directly to `main` through the OADB GitHub App.
- **Reject** asks for another name. Nothing is published.
- **Review** lets you change the name or explicitly request a **public** GitHub pull request.
  The review option expires at midnight UTC or if the profile changes. Once opened, the PR can
  be reviewed later. The previous name stays in effect until the PR merges.

The contributor file on `main` determines the active name. The public site updates after deployment.
An older Netlify Identity `oadb_credit` value can prefill setup. The private `contributor-profiles`
store keeps hashed Identity IDs, GitHub IDs, the GitHub login when available and up to five reusable
check records per profile. Each check records the UTC date and, for review, a hash binding the
proposed name to that profile and file version. OADB does not persist GitHub tokens from linking.

For data contributions the GitHub App creates a branch from `main` and opens a PR referencing the
approved contributor profile, original suggestion and evidence. Account emails stay out of Git. CI validates the data.
Each addition commits against the current branch and extends the PR description. If the PR has
closed or merged, the app opens a new one. Retrying a recorded submission returns the same link.

Unsupported or unresolved suggestions open draft PRs. When the submission is entirely freeform,
apply it to the record and remove the temporary JSON note in `.contributions/` before merging.

Open **My contributions** to see submissions from linked sign-ins and pull requests opened directly
on GitHub, including from forks. The webhook records public PR titles, numbers, links, timestamps and
status under the GitHub author's numerical ID. Older PRs appear only if a webhook event arrives for them.
The private `contribution-history` Blobs store groups receipts by hashed Identity ID and park.
Each receipt records the pull request number and link, submission time, park and subject names,
whether it includes a suggestion, photo count and location labels. The first receipt for a group
also records its Git branch identifier. Photos, coordinates, captions,
suggestion text and evidence stay out of Blobs. A separate record per pull request stores its latest
review status and update time. The verification flag is stored separately.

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
  email in the same browser return to their saved draft.
- For manual account linking, check the [GitHub OAuth provider](https://docs.netlify.com/manage/security/secure-access-to-sites/oauth-provider-tokens/)
  under **Project configuration → Security → OAuth**. This uses Studio's existing provider and the
  callback `https://api.netlify.com/auth/done`. Linking requests only `read:user`. The Netlify Function
  checks the token with [GitHub's authenticated user endpoint](https://docs.github.com/en/rest/users/users#get-the-authenticated-user).
- Enable Netlify AI Gateway for text extraction. The function uses Netlify’s runtime gateway credentials independently of Studio’s OpenAI key. Missing credentials or an unavailable model leave the original text available for manual review.
- Name checks use the same gateway with TypeSafe's `jev-latest` and the automatically supplied
  `TYPESAFE_API_KEY` and `TYPESAFE_BASE_URL`. If a check fails, the name stays unchanged.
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
  `OADB_GITHUB_PRIVATE_KEY` as server-only Function environment variables. Check that the repository's
  branch rules allow this App to update contributor files directly on `main`. A preview configured
  with these credentials also writes to the real repository.
- To keep **My contributions** up to date, enable webhooks in the GitHub App, subscribe to **Pull request**
  events and set the URL to `https://oadb.fyi/api/contributions/webhook`. Generate a separate random
  webhook secret and set the same value as `OADB_GITHUB_WEBHOOK_SECRET` in Netlify Functions.
  The endpoint checks [GitHub’s webhook signature](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries).
  Merging, closing or reopening a contribution updates its status. Without webhook deliveries,
  submissions appear pending. Redeliver missed events from the GitHub App settings.
- Use Node 22.12 or newer. Local Astro development supports composing, saving and previewing
  drafts. Testing real account callbacks and PR creation requires a configured Netlify deployment.

## Contributing

Contributions of park research, corrections, photos, and code are welcome!

- Read [`CONTRIBUTING.md`](CONTRIBUTING.md) for contributor workflows, data-modeling rules, draft review guidance, research scripts, and pull request checks.
- Report a mistake or suggest a park or feature on [GitHub Issues](https://github.com/Open-Amusement-Database/OADB/issues), or email `frederikcreemers+oadb@gmail.com`.
