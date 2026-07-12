# Sveltia CMS GitHub OAuth on Netlify

Sveltia CMS can use Netlify's built-in OAuth service, so this project does not need to deploy or
maintain an OAuth worker or Function. GitHub remains the authority for access: each CMS editor must
have write access to the repository, but does not need a Netlify project seat.

## One-time dashboard setup

1. In GitHub, register a new OAuth app. Set its authorization callback URL to
   `https://api.netlify.com/auth/done`, then save its client ID and generate a client secret.
2. In Netlify, open the deployed OADB project, then go to **Project configuration > Access &
   security > OAuth**. Under **Authentication Providers**, select **Install Provider**, choose
   GitHub, and enter the client ID and secret.
3. In `public/admin/config.yml`, set `backend.repo` to the production `owner/repository` value.
   Do not add `base_url` or `auth_endpoint`: their absence selects Netlify's compatible OAuth flow.
4. Deploy the configuration change and open `/admin` to verify GitHub sign-in.

The GitHub OAuth app's token requests the `repo` scope required for the CMS to edit repository
contents. Repository access is controlled solely by GitHub roles.

## Local development

For local editing, use the local backend instead of OAuth:

```sh
pnpm cms:proxy
pnpm dev
```
