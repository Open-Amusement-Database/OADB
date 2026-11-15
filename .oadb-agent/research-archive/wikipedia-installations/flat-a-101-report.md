# flat-a-101 — Sierra Twist, Six Flags Magic Mountain

Researched 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/sierra-twist-six-flags-magic-mountain.json` — new complete sourced record, draft false.
- `.oadb-agent/research-notes/wikipedia-flat-a-101.md` — unresolved specification and optional area relationship work.
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-101-report.md` — this evidence/checks report.

No shared organizations, models, parks, images, schema, staging or commits changed by this chat. Existing concurrent changes were preserved. Re-read all three owned paths immediately before creation; all were absent.

## Findings and coverage

| Lane | Outcome |
| --- | --- |
| Identity and park | Applied: Sierra Twist, formerly Swiss Twist, scoped to Magic Mountain / existing park q1515080, California, USA. No existing ride record found. |
| Current status | Applied: removed. Contemporary September 2008 account says recently removed; later independent recollection gives 2008. Not treated as current or standing but not operating. |
| Opening | Applied: 1973, supported by historical chronology, postcard history and Screamscape recollection. Exact day not found. |
| Rename and area | Applied: 1993 Swiss Twist → Sierra Twist. Park-map/recollection chronology dates it; former operations supervisor corroborates rename with High Sierra Territory makeover and supplies August 1995 photo context. Area included in prose; no shared area added. |
| Closure | Conflicting: 2007 and 2008 retained as sourced date candidates. November 2007 NewsPlusNotes is an announcement of future removal, not evidence removal had already happened. Exact last operating day not found. |
| Removal | Applied: 2008, supported by retrospective histories and contemporary September 2008 removal confirmation. Precise demolition date and disposal destination not established. No transfer claimed. |
| Manufacturer/model | Applied: Schwarzkopf / Bayern Kurve family, reusing schwarzkopf-gmbh and schwarzkopf-bayern-kurve. No standardized variant established; no custom flag. Other related bob designs were not assumed equivalent. |
| Specifications | Applied only track guidance and outdoor environment/circular-track description. Numeric specifications not found in adequate installation-specific evidence. Coasterpedia’s 42-inch height lead remains unapplied. |
| Official links | No surviving ride-specific official page found under either name. https://www.sixflags.com/magicmountain/attractions was checked; extracted page is a dynamic directory shell, so absence there is not used as proof. |
| Commons | notFound: no suitable Commons File URL identified. No downloads/imports, shared image edits, image linking or inspector calls. |

## Exact evidence URLs

- https://www.kevinupthegrove.com/blog/szya8heggcel45z-bbdms-br7t5-z42pa-5ypn4-2t4t2-rwzra-rxs8f-tsfkk — former operations supervisor, May 9, 2022: Bayern Kurve identity, rename and High Sierra Territory; August 1995 photographic context.
- https://gorillasdontblog.blogspot.com/2016/07/vintage-postcards-six-flags-magic.html — July 21, 2016: Schwarzkopf family, circular track, 1973–2008 operation and historical postcard context.
- https://www.themeparkreview.com/forum/files/mmhistory_319.pdf — park-map/recollection chronology: 1973 addition, 1993 rename, 2008 closure. Browser returned 403; ordinary direct HTTP retrieval returned 200 and PDF text was read with pypdf. No access restriction bypass used.
- https://newsplusnotes.blogspot.com/2007/11/six-flags-magic-mountain-slimming-down.html — November 15, 2007 future removal report. Its original LA Times link https://travel.latimes.com/daily-deal-blog/?p=1002 could not be retrieved. Avoided interpreting publication date as event completion.
- https://vintagedisneylandtickets.blogspot.com/2008/09/magic-mountain-august-1973-part-2.html — September 17, 2008 contemporary recent-removal confirmation. Read with ordinary direct HTTP retrieval after browser cache miss.
- https://www.screamscape.com/html/knoebels.htm — April 30, 2023 entry explicitly recalls Magic Mountain’s separate ride: 1973 opening as Swiss Twist, rename, removal in 2008. General family speed claims not copied.
- https://kulturgut-volksfest.de/enzyklopaedie/bayernkurve/ — manufacturer-home-language historical research distinguishes Schwarzkopf’s Bayernkurve from Mack bob rides and describes rail guidance.
- https://onride.de/forum/bibliothek-62/bayern-kurve-von-schwarzkopf-d-stand-16-06-2021-70747?start=0 — German enthusiast inventory read directly; Sierra Twist row says scrapped in 2008. Used as corroboration only; no bulk extraction or disposal assertion based solely on this table.
- https://coasterpedia.net/wiki/Sierra_Twist — 2007 closure/removal candidate and 42-inch restriction lead. Removal source was traced and found to describe a future event; restriction not applied.

## Wikipedia and local-language review

Discovery: https://en.wikipedia.org/wiki/Bayern_Kurve . This page exposes no language editions in the retrieved navigation. Attempted German/French family titles yielded cache misses. Park articles checked in English, German, French, Portuguese and Spanish:

- https://en.wikipedia.org/wiki/Six_Flags_Magic_Mountain — former ride table gives 1973–2008 and Schwarzkopf family.
- https://de.wikipedia.org/wiki/Six_Flags_Magic_Mountain — no additional Sierra Twist evidence found.
- https://fr.wikipedia.org/wiki/Six_Flags_Magic_Mountain — chronology gives 1973 opening, 1993 rename and 2008 removal; treated as leads, corroborated above.
- https://pt.wikipedia.org/wiki/Six_Flags_Magic_Mountain — former ride table repeats 1973–2008, Schwarzkopf, former name; not counted as an independent origin.
- https://es.wikipedia.org/wiki/Six_Flags_Magic_Mountain — confirms 1993 High Sierra Territory context, no better installation detail found.

Local historical/enthusiast sources included the former operations supervisor, southern California postcard histories, Theme Park Review and Screamscape. The January 23, 1973 Van Nuys News clipping https://www.newspapers.com/article/the-van-nuys-news-magic-mountain-mountai/68078500/ was a discovery lead but could not be opened; it is not cited as inspected evidence. A targeted SCVHistory search did not identify a useful installation-specific page.

## Commons search and provenance

Searched both “Sierra Twist” and “Swiss Twist” with Commons File constraints, plus inspected:

- https://commons.wikimedia.org/wiki/Category:Six_Flags_Magic_Mountain
- https://commons.wikimedia.org/wiki/Category:Amusement_rides_at_Six_Flags_Magic_Mountain

No suitable file surfaced. “Swiss Twist” results included unrelated cosmetic powder compacts, rejected on subject identity. The operations-supervisor photo and historical postcards are off-Commons; no reusable license was established, so no image candidate is offered for import. The coordinator owns any subsequent imports; the known service 429 was not retried.

## Access and reuse

Targeted article consultation only, no systematic database extraction. Coasterpedia terms in the inspected footer identify CC BY-SA; https://coasterpedia.net/robots.txt allows reference/search use while excluding training. Used it chiefly for leads and a transparently attributed conflicting date, corroborating factual additions with historical and first-person sources. No RCDB or restricted business-listing data, Nominatim calls, or copied source prose used.

## Validation

- `pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,749 entries across 15 collections. An initial sandboxed run could not write `.astro` generated files; the authorized run with worktree write access succeeded.
- Reviewed the complete new-record diff for immutable references, draft flag, dates, status, sources and ownership boundaries. All referenced park/manufacturer/model IDs resolve; shared model reused without edits.
- Per-file `git diff --no-index --check /dev/null <owned path>` produced no whitespace diagnostics for the ride, notes or report. Whole-worktree `git diff --check` found an unrelated extra EOF blank line in `.oadb-agent/research-notes/wikipedia-balloon-13.md`; left untouched.
- Both research Markdown files are ignored by the existing Git configuration. They exist on disk at the exact paths above; coordinator should account for ignored files if including research artifacts in a commit. The ride JSON is untracked, ready for the coordinator’s staging/commit workflow.
- No remaining in-scope lane is uninvestigated. Unsupported specifications and optional missing area dependency are in the active backlog; closure candidates and source limitations are recorded in the ride itself.
