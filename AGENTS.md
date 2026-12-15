# Repository guidance

## Helping someone contribute

For a public data suggestion, follow [Contributing with an agent](CONTRIBUTING.md#contributing-with-an-agent). Guide GitHub users through a sourced change in their fork and an upstream PR. For contributors without GitHub, prepare an OADB review link through WebMCP or MCP and leave submission to the contributor.

## Research

For park and ride research, use the [OADB research skill](.agents/skills/oadb-research/SKILL.md). Consult the [research workspace](.oadb-agent/README.md) to find prior evidence, open leads, or a run handoff.

## One-off Netlify previews

For a manual draft on a unique preview URL, build separately so Astro leaves the deploy ID out of asset URLs and Netlify can reuse unchanged HTML. Keep the standard Netlify build for production and Git-triggered deploys.

1. From the requested worktree, run `env -u DEPLOY_ID NETLIFY_SITE_ID=bb8926ad-7c32-4d14-979c-8ca27b6d4737 netlify build --context deploy-preview && netlify deploy --site oadb --no-build`. Keep both commands together so the CLI uses the fresh Functions manifest. Rebundling with `--skip-functions-cache` can let Astro’s catch-all route shadow the API.
2. Leave the build output untouched until the upload finishes. Check changed pages on the draft URL and confirm that a signed-out GET to `/api/contributions` returns JSON with status 401.

## Content model changes

When adding or changing content fields:

- Update the exported Zod schema in `src/content/schemas.ts` and the TypeScript collection registry in `src/studio/core/collections.ts`.
- Represent entity references as immutable `...Id` or `...Ids` values.
- Add entity references to the collection registry's `relationships`; Studio renders these as searchable selectors.
- Provide useful `titleFields` and `searchFields` for new collections.
- Filter taxonomy relations by `kind`.
- Preserve the rule that relationships are stored on the child or subject entity and reverse relationships are derived.
- Update `scripts/validate-data.ts` when introducing a new reference type.
- Run `pnpm check` after making content model or CMS configuration changes.
