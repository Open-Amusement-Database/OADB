# flat-a-99 — Olympic Bobs, Coney Island (Cincinnati)

Checked 2026-11-15 in assigned worktree on `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/olympic-bobs-coney-island.json`
- `src/content/rideModels/chance-olympic-bobs.json`
- `.oadb-agent/research-notes/wikipedia-flat-a-99.md`
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-99-report.md`

All four files belong to this assignment. Existing shared park and manufacturer reused without changes. Coordinator explicitly assigned ownership of the Chance Olympic Bobs model in the follow-up. No staging or commits.

## Findings and evidence

Manufacturer/product applied: Chance Olympic Bobs, distinct from Schwarzkopf. https://kicentral.com/parkhistory/past-attractions/bayern-kurve/ identifies this installation; https://www.chancerides.com/wp-content/uploads/2016/09/golden_ticket_soty_9_17_11.pdf independently confirms the Chance product. Added the minimal `chance-olympic-bobs` family and linked the Coney Island ride. A case-insensitive search of all ride-model records for Olympic Bobs and Chance found no equivalent; the existing Chance Trabant is a different product. No variant hierarchy, custom flag, technical specifications or unsupported introduction year added.

Removed status and 1969 final season: https://coasterpedia.net/wiki/Olympic_Bobs_(Palace_Amusements) reports non-return in 1970; https://en.wikipedia.org/wiki/Coney_Island_(Cincinnati) corroborates. https://www.wcpo.com/news/our-community/from-the-vault/from-the-vault-take-nostalgic-look-at-coney-island-before-rides-close-today confirms cessation of all remaining rides in 2019. Public description includes later Palace Amusements operation, not an unsupported transfer year.

Opening conflicting: 1968 and 1969 retained as candidates. Direct newspaper checks failed with cache-miss errors: https://www.newspapers.com/image/104446843/ (1968-03-31 announcement), https://www.newspapers.com/article/the-cincinnati-post/136537176/ (1969-01-23 announcement), https://www.newspapers.com/article/the-cincinnati-post/136536986/ (1969-06-14 return), https://www.newspapers.com/article/the-cincinnati-enquirer/136535093/ (1970-04-27 non-return). Record cites accessible secondary history, not unread originals.

Specifications notFound after manufacturer/name/speed/cars searches and manufacturer history. No generic Schwarzkopf measurements copied. Dedicated official attraction URL notFound; manufacturer PDF is an official source. Exact subpark location notFound.

Commons searches `site:commons.wikimedia.org "Olympic Bobs"` and `site:commons.wikimedia.org "Coney Island" "Bobs"` found no suitable candidates. No File URLs or provenance to hand off; no imports attempted.

Language checks: discovery page exposes no other language links. German Bayernkurve and French Bayern_Kurve direct pages returned cache misses; targeted German/French Wikipedia searches found no relevant corresponding article. English is manufacturer/park home language. Local Kings Island Central and https://coneyislandcentral.com/history/timeline/ checked; latter lacks an Olympic Bobs entry and was not used for its dates. Palace historical site pages failed retrieval; snippets not used as evidence.

## Access/reuse

Targeted reading of one Coasterpedia record and Wikipedia, manufacturer and local histories; no systematic database extraction, RCDB import or Nominatim requests. No image imports. Existing draft flags preserved. Initial write was sandbox-blocked; retried with authorized worktree escalation.

## Checks

Model follow-up: `pnpm check` passed (115 Astro files, zero errors/warnings/hints; 6,766 data entries across 15 collections). `git diff --check` passed. Reviewed new model, ride relationship and reconciled backlog; no equivalent model or dangling reference.

Initial enrichment: `pnpm check` passed: Astro checked 115 files with 0 errors/warnings/hints; data validation passed for 6,733 entries across 15 collections. Final new-file diff reviewed for identity, references, date uncertainty and scope. The loader emitted its existing empty-contributors-directory notice. Research files are under ignored `.oadb-agent`; coordinator must explicitly include them if committing reports.
