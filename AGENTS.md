# Repository guidance

## Research

For park and ride research, use the [OADB research skill](.agents/skills/oadb-research/SKILL.md). Consult the [research workspace](.oadb-agent/README.md) to find prior evidence, open leads, or a run handoff.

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
