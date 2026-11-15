# Balloon 9 — Balloon Race, Six Flags New England

Research date: 2026-11-15. Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; existing branch: `codex/wikipedia-ride-installations`.

## Applied coverage

| Lane | Outcome | Evidence / decision |
| --- | --- | --- |
| Identity | applied | Added park-scoped `balloon-race-six-flags-new-england`; no previous record existed. The other Balloon Race records belong to Bobbejaanland and Plopsaland. |
| Parent | confirmed | Reused park `q846548`; preserved its existing `draft: true` and all park content. |
| Status | applied | Operating lifecycle status from the current official ride listing and 2026 accessibility guide; does not claim daily availability. |
| Location and environment | applied | North End in description; outdoor from official photograph. No North End region dependency exists. |
| Opening/history | applied / notFound | 1989 opening from the official page. English Wikipedia’s 1998 discrepancy is retained in a source description; French Wikipedia gives 1989. No more precise date or later event established. |
| Manufacturer | applied | Reused `zamperla`, explicitly named by Six Flags. No additional designer/builder role established. |
| Model | applied at family level | `zamperla-balloon-race`, supported by official park geometry/photo and the manufacturer sheet. Newly supplied shared model was reused without editing it. Eight-balloon variant remains unverified. |
| Specifications | applied subset | Four seats per basket; 122 cm unaccompanied threshold (48 in rounded). No unsupported catalog speed/height/throughput or total capacity added. |
| Official links | applied | Official ride page and current accessibility PDF retained as sources; attraction schema has no website field. No generic model Wikipedia URL assigned as an installation article. |
| Images | notFound / partly blocked | Commons categories and indexed searches yielded no identified installation image. Commons API and ride subcategory access failed; no imports or image links. |

## Evidence reviewed

- https://www.sixflags.com/newengland/attractions/balloon-race — primary identity, current listing, North End, manufacturer, introduction year, basket capacity and photograph. Direct HTML retrieval supplied descriptive prose absent from the browser text extraction.
- https://qr1.be/4JKM — current official accessibility redirect. Its viewer points to https://media.qrtiger.com/files/2026/05/sfne-26-0015-guest-accessibility-guide-(1).pdf . Downloaded PDF text and visual page 24 inspection establish the accompanied/solo rule and infant exclusion. The initially discovered 2025 edition was superseded by this current source.
- https://s3.amazonaws.com/appforest_uf/f1533049088775x903259628219530000/Field%20Reference%20Manual%20%234%201993.pdf#page=4 — Zamperla June 1991 sheet, visually inspected, establishes family fingerprint and existence of multiple variants. This is historical manufacturer material, not installation-specific measurements.
- https://en.wikipedia.org/wiki/Balloon_Race_(ride) — discovery list, eight-balloon lead only.
- https://en.wikipedia.org/wiki/Six_Flags_New_England#Flat_rides and https://fr.wikipedia.org/wiki/Six_Flags_New_England — compared date leads with primary park evidence; English has 1998 while French has 1989.
- Available linked model translations reviewed: https://fr.wikipedia.org/wiki/Balloon_Race , https://de.wikipedia.org/wiki/Samba_Balloon , https://nl.wikipedia.org/wiki/Luchtballonnencarrousel , https://id.wikipedia.org/wiki/Balon_ubur-ubur . These add family distinctions, not primary installation specifications. English is the local language.
- Targeted fallback searches included Balloon Race with Riverside, 1989, gondolas, capacity, and SFNE Online. https://www1.parkz.com.au/attraction/balloon-race independently lists 1989/Zamperla, but its restrictive footer means it was used for corroborative discovery only; no data or photo imported from it. Specialist snippets and derivative aggregators supplied leads only, with all applied facts sourced independently to primary material.

## Commons and reuse decisions

Inspected the listing at https://commons.wikimedia.org/wiki/Category:Balloon_Race_(ride) and the park category https://commons.wikimedia.org/wiki/Category:Six_Flags_New_England . No matching installation was identified. Potentially ambiguous `BallonsUS.jpg` / `Balloons USA.jpg` are listed in Walygator Grand Est’s category. The park ride subcategory failed in the browser and direct Commons API calls returned 403. No eligible candidate reached the image importer; no assets or image records were written. The Six Flags image was visually inspected solely to identify the outdoor suspended-basket design, not copied into the repository.

No systematic third-party database extraction was performed. Parkz expressly prohibits unauthorized content reuse, so it remained a discovery/corroboration source only; Coasterpedia and other aggregator search snippets remained unapplied leads. No Nominatim request, schema edit, shared organization/model/taxonomy edit, park modification, staging or commit was performed.

## Exact changed paths owned by this task

- `src/content/attractions/balloon-race-six-flags-new-england.json`
- `.oadb-agent/research-notes/wikipedia-balloon-9.md`
- `.oadb-agent/research-archive/wikipedia-installations/balloon-9-report.md`

Other worktree changes are concurrent work and were preserved. The required shared family `zamperla-balloon-race` was initially absent but arrived from its owner during research and resolves now. No mandatory unresolved shared dependency remains.

## Checks

- `pnpm check`: passed. Astro diagnostics: 115 files, 0 errors, 0 warnings, 0 hints. Data validation: 6,636 entries across 15 collections. A pre-existing empty-contributors glob-loader notice appeared during content synchronization.
- `git diff --check`: passed.
- Inspected the full new attraction diff against `/dev/null`; immutable parent/manufacturer/model references resolve, source URLs and conversions are explicit, and no unverified variant or catalog metrics were applied.
- Reviewed the backlog and this report against the final record. Only the three named task files were written. Files remain unstaged; no commit or merge was performed.
