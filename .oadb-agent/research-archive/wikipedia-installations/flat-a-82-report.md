# Kennywood Bayern Kurve research report

Checked November 15, 2026. Scope: full enrichment of the 1994 Kennywood installation discovered on the English Bayern Kurve page.

## Exact changed paths
- src/content/attractions/bayern-kurve-kennywood.json
- .oadb-agent/research-notes/wikipedia-flat-a-82.md
- .oadb-agent/research-archive/wikipedia-installations/flat-a-82-report.md

New non-draft park-scoped record; status removed. Reuses park q2028841, manufacturer schwarzkopf-gmbh and coordinator-team model schwarzkopf-bayern-kurve. No shared entities edited, images imported, staging or commits performed.

## Evidence and coverage
- Identity, manufacturer, 1994 opening, 2005–2008 refurbishment hiatus and 2009 reopening: https://www.coaster101.com/2020/11/03/kennywood-retiring-four-classic-rides/ (opened).
- 2020 final season and retirement announced November 3: same source plus local KDKA reproduction of the park statement https://www.audacy.com/kdkaradio/news/local/kennywood-retires-rides-including-kangaroo-bayern-kurve (opened). These retirement reports share the same announcement origin.
- Completed removal/parts-donor disposition: Dutch June 27, 2021 report https://themeparkfreaks.eu/2021/06/californias-great-america-koopt-bayern-kurve-van-kennywood-over/ (web open failed; full HTML fetched and read via urllib). Credits California Coaster Kings. Reported disposition is attributed, without asserting a precise shipping date.
- Current official directory https://www.kennywood.com/discover-the-park/attractions/ opened; no Bayern Kurve. Supports the historical evidence; absence alone not used to establish removal. Dedicated official ride page not found.
- German family research https://kulturgut-volksfest.de/enzyklopaedie/bayernkurve/ opened: Schwarzkopf, rail-guided bobs, circular layout, distinct from Mack designs. Model-family classification; no unverified variant or custom flag. Outdoor environment consistent with historical ride photographs and open family construction.
- Specifications: rail guidance supported; numeric operating specifications left unset pending installation-specific evidence.
- Wikipedia discovery https://en.wikipedia.org/wiki/Bayern_Kurve has no linked language translations. Also checked park articles https://fr.wikipedia.org/wiki/Kennywood (same operating periods, but incorrect Music Express classification not adopted), https://de.wikipedia.org/wiki/Kennywood and https://nl.wikipedia.org/wiki/Kennywood (no Bayern text). Local Kennywood Connection page returned 403; snippets were not used as final evidence. Coasterpedia search results used only as discovery leads; no database extraction or restricted-source values copied.
- Commons search: https://commons.wikimedia.org/wiki/Category:Bayern_Kurve and https://commons.wikimedia.org/wiki/File:Bayern_Kurve_Day_1.jpg . Candidate own work by Breemik08, CC BY 3.0, JPEG 3264 × 2448, 1.97 MB. Wikipedia identifies its subject as Kennywood. Metadata date September 19, 2009 conflicts with August 22 EXIF; do not assert an exact capture date. Actual image viewing failed (cache miss). Coordinator must finish visual/import verification; no local asset path or image ID exists.

## Checks
pnpm check passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6723 entries across 15 collections. Initial sandboxed attempt failed on write permissions for generated Astro files; rerun with approved worktree access succeeded. Reviewed the full new-record diff, identity scope, existing dependency IDs and source descriptions. Research files are under the repository-ignored .oadb-agent directory; coordinator may need force-add if committing them.
