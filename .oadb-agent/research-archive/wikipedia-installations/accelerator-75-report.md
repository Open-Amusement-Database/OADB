# Superman Escape enrichment — accelerator-75

Checked 15 November 2026. Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/superman-escape-warner-bros-movie-world.json` — new complete non-draft record, immutable ID `q258188` / Wikidata `Q258188`.
- `.oadb-agent/research-notes/wikipedia-accelerator-75.md`
- `.oadb-agent/research-archive/wikipedia-installations/accelerator-75-report.md`

## Applied evidence and coverage

- Identity scoped to Australian Warner Bros. Movie World, park `q1417567`; no existing record matched name/QID. Park draft flag remains untouched. Intamin reused. The new shared `intamin-accelerator-coaster` family was read and reused after its owner created it. Classification: model family; no standardized child or customConfiguration flag warranted.
- https://movieworld.com.au/attractions/superman-escape — current official attraction listing, Accelerator Launch Coaster, 100 km/h in two seconds, minimum height 140 cm, strictly under 196 cm. The exclusive upper limit is preserved in the source description rather than rounded or treated as inclusive.
- https://themeparks.com.au/maintenance — current temporary maintenance 2 November–10 December 2026. `operating` is lifecycle status; closure history documents current unavailability. No future completed reopening asserted.
- https://www.intamin.com/project/superman-escapes/ — manufacturer identity and Australian installation. Modern LSM navigation does not establish a conversion; operator describes the physical hydraulic system. Text-rendered zero counters were not used.
- https://web.archive.org/web/20240329010124/https://themeparks.com.au/blog/superman-maintenance — official 15 June 2022 article: hydraulic turbine-driven cable winch, 760 m track, 40 m height, 100 km/h, +4.2/−1 g, 480/hour with two trains, ride time 1.40 minutes. Primary facts selected over Wikipedia’s 925/hour and 3.2 g discrepancies. Negative g is retained in source text; ride duration is described in capacity notes, not equated with dispatch cycle time.
- https://www.aspecthuntley.com.au/asxdata/20060227/pdf/00592880.pdf — Village Roadshow’s 27 February 2006 company filing confirms actual December 2005 opening. https://www1.parkz.com.au/article/2005/11/20/63-Warner_Bros_Movie_World_reveal_Superman_Escape.html and https://www.leisureopportunities.co.uk/news/Movie-World-to-launch-Superman-Escape-on-Boxing-Day/13331 announced 26 December; retrospective Wikipedia editions consistently support that date.
- https://www1.parkz.com.au/article/2007/01/16/101-Another_Intamin_coaster_expected_Downunder.html — Australian enthusiast retrospective confirms Intamin Accelerator classification and December 2005 debut. https://www.parkz.com.au/article/2005/08/14/53-Superman_Escape_goes_vertical.html confirms construction and the 40 m top hat in August 2005.
- English/German Wikipedia supplement steel track, no inversions, 90-degree descent and two 20-rider trains. English history supplies October track completion. June construction-underway evidence is retained in sources but not misrepresented as an exact start date. Indoor earthquake sequence/outdoor course justify mixed environment. No formal district ID exists; no region invented.
- No supported relocation, permanent closure or propulsion conversion found. Generic 2022 enhancement wording does not support a specific rebuild history event. No schema changes. Official website is retained in sources because the live attraction model has no website field.

## Language and access coverage

All linked editions opened: https://en.wikipedia.org/wiki/Superman_Escape ; https://de.wikipedia.org/wiki/Superman_Escape ; https://fr.wikipedia.org/wiki/Superman_Escape ; https://nl.wikipedia.org/wiki/Superman_Escape ; https://sv.wikipedia.org/wiki/Superman_Escape . German led to the correct Intamin project spelling, `superman-escapes`. French/Dutch/Swedish corroborate identity, opening and principal dimensions. https://coasterfriends.de/joomla/index.php/parkcheckpoint/freizeitparks/australien/248-warner-bros-movie-world independently describes the hydraulic Accelerator and dark-ride section in German. Local Australian sources were prioritised alongside official sources.

Access/reuse decision: no systematic third-party database extraction. RCDB, Coasterpedia and other index snippets were discovery only; no database records were copied. Wikipedia/Commons pages were read individually. Primary manufacturer/operator pages and narrative Parkz/Leisure reports supply the core facts. Direct shell page retrieval returned HTTP 403; web browsing read these pages. Live operator maintenance blog timed out; its archived official copy was successfully read. No Nominatim requests.

## Commons handoff

- https://commons.wikimedia.org/wiki/File:Movie_world_superman_escape_zz.JPG — Chensiyuan, own work; dual/multiple licensing includes CC BY-SA 4.0. 3264×1840 JPEG, 2.83 MB. Preferred broad ride image candidate.
- https://commons.wikimedia.org/wiki/File:Superman_Escape_-_out_of_tunnel.jpg — Syed Abdul Khaliq, 20 April 2008, original Flickr source https://www.flickr.com/photos/mixedmedia/2430423553/ ; CC BY 2.0, Flickr license reviewed 4 June 2011. 1024×768 JPEG, 315 KB. Alternative train/tunnel candidate.

File metadata read; actual visual inspection remains pending because thumbnail fetches failed and IAB was unavailable. No downloads/imports, asset paths, shared image changes or image IDs. Coordinator owns verification/import due reported HTTP 429.

## Validation

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,717 entries across 15 collections. The normal sandbox run initially failed on generated Astro cache writes; the authorized worktree run succeeded. Existing empty-contributors glob notice only. `git diff --check` and the new record’s no-index whitespace check passed. Final new-file diff reviewed for identity, references, chronology, evidence and ownership. All references resolve. The research notes/archive are ignored by Git, so the coordinator must explicitly include them if committing research files. No staging or commits.
