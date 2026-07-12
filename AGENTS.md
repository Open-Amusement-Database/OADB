# Repository guidance

## Content model changes

When adding or changing content fields:

- Update both `src/content/config.ts` and `public/admin/config.yml`.
- Represent entity references as immutable `...Id` or `...Ids` values.
- In Sveltia CMS, use searchable `relation` widgets for entity references instead of raw string fields.
- Set `value_field: id` and provide useful `display_fields` and `search_fields`.
- Filter taxonomy relations by `kind`.
- Preserve the rule that relationships are stored on the child or subject entity and reverse relationships are derived.
- Update `scripts/validate-data.ts` when introducing a new reference type.
- Run `pnpm check` after making content model or CMS configuration changes.
