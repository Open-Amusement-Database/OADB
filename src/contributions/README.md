# Public contributions

Start with the [contributing guide](../../CONTRIBUTING.md#ways-to-contribute) for what to submit,
how to cite sources and which rights you need. This guide covers how submissions work and
[how to configure them on Netlify](#deployment).

## Suggestions, photos and locations

Choose **Suggest changes** on a park or attraction page or open [Contribute](https://oadb.fyi/contribute/).

- **Suggest changes** opens the editor. After sign-in, **Review suggestion** shows the proposed edits next to your original text. To replace a park’s featured list, write “Change the featured attractions to” followed by one bullet per attraction. Check the order and match any unresolved names before submitting. You can also send the original text to an editor.
- **Photos & locations** accepts park, ride, entrance and exit pins plus up to eight original photos (3 MB total after resizing). Sign in and submit directly from this form. Photos are published under CC BY 4.0.
- **Add to today’s pending contribution** groups photos and locations from the same park in one pull request. Choose an earlier submission or uncheck the box to start another. You can also pick **Add photos or locations** in **My contributions**. The day follows your device’s time zone. Written suggestions always open separately.
- **Save on this device** keeps a draft and prepared photos in IndexedDB. Reopen it from `/contribute` in the same browser. Successful submission removes the local draft.

## Accounts and public names

Use **Profile settings** in the account menu to change your display name or email and to link or unlink GitHub.
New GitHub signups use the numerical ID from the GitHub avatar supplied to the server at signup.
Older accounts and accounts without a recognizable signup avatar can link manually. For an email
account, confirm your OADB password and authorize GitHub. If you already signed up with GitHub,
sign in with GitHub and set a password in Profile settings to use email sign-in too.

Sign-ins linked to the same GitHub account share the public `github-<id>` contributor profile used
by Studio. Link GitHub before saving a display name to avoid creating a separate profile. Unlinking separates future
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

## Pull requests and contribution history

The [suggestion function](../../netlify/functions/structure-suggestion.ts) reads the published entity
from GitHub and sends its JSON, the collection schema and your suggestion to GPT-6 Luna through
Netlify AI Gateway. For parks, it includes the names and IDs of published attractions at that park.
Account details and the separate evidence field stay out of the model request.

The server checks [which fields can change](patch.ts), validates the resulting entity and shows
the current and proposed values. On submission it checks those values and referenced attractions
against the Git commit used for the PR. A changed field requires a fresh review. Supported edits
change the park or attraction JSON directly, with the original wording and evidence in the PR body.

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

## Agent tools

The [agent contribution guide](../../CONTRIBUTING.md#contributing-with-an-agent) covers setup, examples and the two submission paths.
WebMCP, the local stdio server and the Netlify function at `/mcp` share [three read-only tools](tools.ts).
The build generates `/contribution-data.json` from published records. Netlify bundles this snapshot with the function.
The tools require no account or additional secrets. Submission still requires the contributor's OADB session.

For local development, [start the site](../../CONTRIBUTING.md#running-oadb-locally), then point an MCP client at `http://localhost:4321/mcp` or use
`pnpm --silent mcp http://localhost:4321` for stdio. Substitute the actual dev origin.
Run `pnpm exec vitest run src/contributions` for the protocol and publishing tests.

## Deployment

Use the [environment template](../../.env.example) and the [Netlify Functions](../../netlify/functions/)
to configure submissions. Local Astro development supports composing, saving and previewing drafts.
Testing real account callbacks and PR creation requires a configured Netlify deployment.

**A preview configured with the GitHub App credentials writes to the real repository.**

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
  branch rules allow this App to update contributor files directly on `main`.
- To keep **My contributions** up to date, enable webhooks in the GitHub App, subscribe to **Pull request**
  events and set the URL to `https://oadb.fyi/api/contributions/webhook`. Generate a separate random
  webhook secret and set the same value as `OADB_GITHUB_WEBHOOK_SECRET` in Netlify Functions.
  The endpoint checks [GitHub’s webhook signature](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries).
  Merging, closing or reopening a contribution updates its status. Without webhook deliveries,
  submissions appear pending. Redeliver missed events from the GitHub App settings.
