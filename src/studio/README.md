# OADB Studio

Studio is the browser editor for the [OADB dataset](../content/README.md).
It uses [Declarative Forms](https://wolfoo2931.github.io/declarative-forms/) and the
[collection registry](core/collections.ts) to render nested records and searchable relationships.
For a quick correction or a photo from a park, you can also [contribute on OADB](https://oadb.fyi/contribute/).

## Edit a local checkout

1. [Start OADB locally](../../CONTRIBUTING.md#running-oadb-locally) and open
   [Studio](http://localhost:4321/admin) in a Chromium-based browser with File System Access support.
2. Choose **Open local repository** and select the root of your checkout.
3. Edit and save. Studio checks schemas, cross-record references, deletions and external file
   changes. It creates backups before writing and attempts to roll back a failed multi-file save.
4. Review the diff, run `pnpm check` and follow the [pull request checklist](../../CONTRIBUTING.md#pull-request-checklist).

Maintainers with repository write access can use **Connect GitHub** on a deployed site.
Saves commit directly to `main`. See [GitHub OAuth setup](../../oauth/README.md) for permissions,
token storage and conflict handling.

## Editing tasks

- **Coordinates** — Use an attraction's **Locations** tab to place `location`, `entranceLocation`
  and `exitLocation` in decimal degrees. To work through a park, choose **Add missing locations**
  at [`/admin/locations`](http://localhost:4321/admin/locations). Select a park, place markers
  and choose **Save & next** or **Skip**.
- **Photos** — [`/admin/contribute`](http://localhost:4321/admin/contribute) accepts batches of
  up to 20 photos. Studio reads GPS data locally to suggest parks, removes embedded metadata and
  converts photos to JPEG with a maximum long edge of 2400 pixels. It saves files, image records
  and subject links together.
- **Photo credits** — Edit the public display name and URL in **Contributors** or use
  **My contributor profile** when connected through GitHub.
- **Drafts** — Filter by **Drafts** and [review each import](../../CONTRIBUTING.md#reviewing-wikidata-drafts)
  before publishing it.

## Optional settings

| Variable | Effect |
| --- | --- |
| `PUBLIC_MAP_STYLE_URL` | Select a MapLibre style JSON URL. The default is OpenFreeMap Liberty. |
| `PUBLIC_MAP_SATELLITE_STYLE_URL` | Add a satellite style to enable the **Map / Satellite** toggle. |
| `OPENAI_API_KEY` | Enable **Suggest subject with AI** for photos. Keep this key server-only. Manual assignment works without it. |
| `OPENAI_PHOTO_MODEL` | Override the photo recognition model. See [the environment template](../../.env.example) for the default. |

Restart the dev server or redeploy after changing settings.
