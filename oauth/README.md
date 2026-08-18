# OADB Studio GitHub OAuth on Netlify

OADB Studio uses Netlify's built-in OAuth service, so this project does not deploy an OAuth worker
or Function. GitHub remains the authority for access: each editor must have direct write access to
`frederikcreemers/oadb`, but does not need a Netlify project seat.

## One-time dashboard setup

1. In GitHub, register an OAuth app. Set its authorization callback URL to
   `https://api.netlify.com/auth/done`, then save its client ID and generate a client secret.
2. In Netlify, open the deployed OADB project and go to **Project configuration → Access &
   security → OAuth**. Install the GitHub provider with that client ID and secret.
3. Deploy and open `/admin`; choose **Connect GitHub**.

Studio requests the `repo,user` scope and stores the returned token only in `sessionStorage`.
Closing the browser session or signing out removes it. Saves go directly to `main` through
GitHub's `createCommitOnBranch` mutation with `expectedHeadOid`, so a concurrent change causes a
visible conflict instead of an overwrite.

The repository and branch are intentionally explicit defaults in
`src/studio/backends/github.ts`. Update those constructor defaults if the production repository
moves.

## Local development

OAuth is not needed locally. Run `pnpm dev`, open `/admin` in Chromium, choose
**Open local repository**, and select the checkout root.
