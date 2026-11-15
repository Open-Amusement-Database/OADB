# flat-a-96 — Grand Prix, Blackpool Pleasure Beach

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/grand-prix-bayern-kurve-blackpool-pleasure-beach.json` — new supported record, draft false.
- `.oadb-agent/research-notes/wikipedia-flat-a-96.md` — unresolved follow-ups only.
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-96-report.md` — this report.

No shared park, organization, model, schema, image or asset changes. Concurrent edits preserved. No staging or commit.

## Identity, evidence and outcomes

Former Schwarzkopf flat ride, distinct from 1960 Arrow Turnpike later renamed Grand Prix and closed in 2024. No existing record matched. Reused park `q578703` (draft true preserved), manufacturer `schwarzkopf-gmbh` and shared family `schwarzkopf-bayern-kurve`.

- https://www.pbdb.co.uk/rides/grand-prix-flat/ — 1980 opening, Schwarzkopf/Bayern Kurve, 16 cars, overpass location, defunct status, explicit identity distinction. Direct HTTP read succeeded after web cache errors. Its 1982 “Modified” value is not converted into closure.
- https://www.joylandbooks.com/themagiceye/galleries/lostrides4.htm — October 2006 history with named former employee Ian Beech; Tidal Wave location, coupled cars, drive/tilting mechanism and added racing scenery. Lost-ride account supports removed status.
- https://onride.de/viewtopic.php?t=70747 — Mike Willis post 2020-07-23 confirms Greenstar Leisure Grand Prix, Schwarzkopf Bayern Kurve, at Blackpool July 1980. Fate unknown.
- https://kulturgut-volksfest.de/enzyklopaedie/bayernkurve/ — German research confirms family and distinguishes Mack. Classification: model family; no customConfiguration or invented variant.
- https://www.blackpoolpleasurebeach.com/rides/ — current official directory has no Grand Prix Bayern Kurve; no dedicated official ride page found. Absence corroborates historical removal, not sufficient alone.

Opening year applied; day not found. Closure year and relocation unresolved, no invented closure event. Scenery described without speculative modification date. Sixteen coupled cars recorded; unit-specific speed, dimensions, rider restrictions, throughput and cycle time not found. Greenstar dependency reported, not created outside ownership.

## Languages and discovery

https://en.wikipedia.org/wiki/Bayern_Kurve discovery page exposes no interlanguage links. Attempted German Bayernkurve and French Bayern_Kurve pages, neither yielded an article. Checked park translations https://de.wikipedia.org/wiki/Pleasure_Beach_Resort, https://fr.wikipedia.org/wiki/Pleasure_Beach,_Blackpool and https://nl.wikipedia.org/wiki/Pleasure_Beach_Resort; no additional Grand Prix evidence. German onride.de and Kulturgut Volksfest and English local/employee history supplied corroboration. Coasterpedia search result gives 1980–1982, retained only as unresolved lead, no assertion imported.

## Commons/provenance

Searched Commons-indexed Grand Prix + Blackpool/Pleasure Beach and Bayern + Blackpool; inspected https://commons.wikimedia.org/wiki/Category:Pleasure_Beach_Blackpool (47 directly listed files and subcategories). No suitable File URL found. PBDB image credits National Fairground and Circus Archive, University of Sheffield Library; not Commons and no verified free license, not imported or offered as eligible. No asset downloaded. Coordinator reported shared import service HTTP 429; no import retry.

## Access/reuse decision

Targeted single-entity research, no systematic extraction. https://www.pbdb.co.uk/robots.txt allows public pages, disallows /wp-admin/. https://www.pbdb.co.uk/about/ identifies unofficial collaborative history and credits sources. Inspected About/footer links; no explicit content reuse license found. Used limited independently corroborated factual paraphrases with attribution; no copied prose/photos or inventory scraping, no inference of photo rights from robots. Coasterpedia discovery only. Commons licensing not applicable without candidate.

## Checks

`pnpm check` passed after allowing generated Astro cache files in the explicitly assigned worktree: 115 files, 0 errors/warnings/hints; data validation passed for 6,749 entries across 15 collections. Initial sandboxed attempts stopped with EPERM on generated `.astro` files, not content errors.

Reviewed the complete new ride diff and both research files for identity, sources, references, scope and provenance. Focused `git diff --no-index --check /dev/null <path>` checks produced no whitespace diagnostics for all three files (exit 1 indicates new-file differences). Repository-wide `git diff --check` identified an unrelated concurrent blank-line issue in `.oadb-agent/research-notes/wikipedia-balloon-13.md`; left untouched.

Both research Markdown files are ignored by repository rules (`git check-ignore` confirmed); coordinator must explicitly include them if archiving in the commit. No files staged or committed.
