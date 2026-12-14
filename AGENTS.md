# Repository guidance

## Research

For park and ride research, use the [OADB research skill](.agents/skills/oadb-research/SKILL.md). Consult the [research workspace](.oadb-agent/README.md) to find prior evidence, open leads, or a run handoff.

## One-off Netlify previews

For a manual draft on a unique preview URL, build separately so Astro leaves the deploy ID out of asset URLs and Netlify can reuse unchanged HTML. Keep the standard Netlify build for production and Git-triggered deploys.

1. From the requested worktree, run `env -u DEPLOY_ID pnpm build` with any required public preview settings. Wait for a successful build.
2. Run `netlify deploy --site oadb --no-build --skip-functions-cache` from the same directory. Netlify assigns the draft to `deploy-preview` automatically. The CLI accepts `--context` only when it builds. Leave the build output untouched until the upload finishes.
3. Check the changed pages and any affected functions on the returned draft URL before sharing it.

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
