# Schema proposals

Separate missing evidence from missing representation. Use existing fields, history, taxonomy, or relationships when they accurately express the fact.

For a genuine gap, inspect all consumers before proposing the smallest reusable extension. Prefer optional, narrowly scoped behavior and explain which callers need it. Compare analogous records for units, cardinality, dates, ownership, and compatibility. Avoid mandatory fields or a general provenance framework for one research case.

Present the sourced fact, why existing modeling fails, exact shape/semantics, affected consumers and implementation files, migration impact, and dependent content. Obtain approval only when the session has not already authorized this change. Otherwise leave dependent content unapplied and preserve evidence in the report.

Follow `AGENTS.md` for schemas, collection relationships, validation, and tests. Keep immutable references on the subject/child, filter taxonomy kinds, and provide title/search fields for new collections. Apply authorized model changes before dependent data, then run `pnpm check` and focused behavioral tests.
