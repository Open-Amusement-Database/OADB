# Balloon 19 — Up, Up and Away, Six Flags Over Georgia

Research checked 2026-11-15. Full attraction enrichment completed with explicit limitations below. Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; branch: `codex/wikipedia-ride-installations`.

## Exact changed files

- `src/content/attractions/up-up-and-away-six-flags-over-georgia.json` — new complete attraction, `draft: false`, stable park-scoped ID and slug.
- `.oadb-agent/research-notes/wikipedia-balloon-19.md` — unresolved follow-ups only (ignored local research file).
- `.oadb-agent/research-archive/wikipedia-installations/balloon-19-report.md` — this report (ignored local research file).

No images, binaries, parks, organizations, ride models, taxonomy, schemas or instruction files changed. No staging or commits. Existing/concurrent records were preserved. Reused park `q2403850` (its existing draft flag remains true), organization `zamperla`, and shared model `zamperla-balloon-race-12`; no missing shared dependency.

## Coverage and evidence

| Lane | Outcome | Evidence and applied decision |
| --- | --- | --- |
| Identity and parent | applied | No existing park-scoped record found. [Current official page](https://www.sixflags.com/overgeorgia/attractions/up-up-and-away) confirms name and Carousel Hill at Six Flags Over Georgia. Region described in prose because no existing Carousel Hill relationship exists. |
| Status | applied with availability caveat | Active official attraction page, but [scheduled closure list](https://www.sixflags.com/overgeorgia/scheduled-ride-closures) names this ride among planned closures/enhancements without dates. `operating` denotes active inventory; description explicitly warns that it does not mean daily availability. No fabricated closure date or permanent closure. |
| Opening | applied | [Archived park page, captured 2004-08-04](https://web.archive.org/web/20040804104958/http://www.sixflags.com/parks/overgeorgia/Rides/upupaway.html) explicitly gives introduction May 8, 2004. Current official page corroborates 2004. Archive content was successfully read through `20040804104958id_` replay after the web tool could not fetch it. |
| Manufacturer/model | applied, exact historical variant | Current park names Zamperla; archived park names Zamperla of Altavilla, Italy and twelve gondolas. [RCCGB AIRtime 46, March/April 2004, PDF page 6](https://rccgb.co.uk/uploads/7/4/5/6/74563211/rccgb_airtime_046.pdf#page=6) identifies the coming installation as a Zamperla Balloon Race. This supports the existing Balloon Race 12 child. No custom-configuration flag. Current configuration remains a specific follow-up because Coasterpedia instead reports 32 per cycle. |
| Specifications | applied, provenance explicit | Archived installation page gives twelve cars, diameter 69 ft = 21.0312 m, overall height 33 ft = 10.0584 m, two-minute ride and 600 riders/hour. Four occupants per basket from current official page. Structured vehicle count and claimed throughput; historical dimensions/duration in prose. No inferred total occupancy. No cycle-time field for duration because loading is not included; no trajectory height for overall structure height. |
| Height restrictions | partial/conflicting | Consistent 48-inch unaccompanied threshold stored as 122 cm. Current official page shows 48 inches in both fields, historical official page says 36 inches. [2023 official map](https://s3.amazonaws.com/static.sixflags.com/website/WebCopy-SFOGParkMapDirectory48x60230224BLR2.pdf) indexed content says 48 inches without adult/no lap children; direct PDF returned 403. Map evidence is explicitly labeled indexed and does not establish an accompanied minimum. Current accessibility guide could not be fetched. |
| Closure/relocation/modifications/renames | notFound beyond present closure-list caveat | No supported permanent closure, relocation, gondola replacement or modification event found. Current Carousel Hill versus older Cotton States labels does not establish physical relocation. Typographic “&” versus “and” does not justify a rename event. |
| Speed/other roles | notFound | Current website zeros for speed and duration are placeholders. Secondary 8 mph/2 min claims were discovery leads; only duration independently confirmed in the original park page. No additional design/supply/theming organizations established. |
| Official links | applied | Current and archived official pages retained as sources; live attraction schema has no website field. No schema change. |
| Commons images | notFound for this installation | See candidate assessment below. No image imported. |

## Discovery, language and independent-source coverage

Opened the assigned [English Balloon Race discovery page](https://en.wikipedia.org/wiki/Balloon_Race_(ride)) and available major-language counterparts: [French Balloon Race](https://fr.wikipedia.org/wiki/Balloon_Race), [German Samba Balloon](https://de.wikipedia.org/wiki/Samba_Balloon), [Dutch Luchtballonnencarrousel](https://nl.wikipedia.org/wiki/Luchtballonnencarrousel). These mix related ride families and were treated as leads. There is no Italian counterpart linked from that article. Checked [Italian park article](https://it.wikipedia.org/wiki/Six_Flags_Over_Georgia), which supplies no Up, Up and Away details, plus [English](https://en.wikipedia.org/wiki/Six_Flags_Over_Georgia), [French](https://fr.wikipedia.org/wiki/Six_Flags_Over_Georgia), [German](https://de.wikipedia.org/wiki/Six_Flags_Over_Georgia) and [Dutch](https://nl.wikipedia.org/wiki/Six_Flags_Over_Georgia) park versions. French/English listings corroborate the broad 2004/Zamperla/Balloon Race identity but were superseded by primary evidence. Italian searches using Zamperla, mongolfiere and Georgia did not reveal an installation-specific manufacturer source.

The contemporary enthusiast fallback is RCCGB AIRtime, read visually from locally rendered PDF cover and page 6, confirming March/April 2004 issue date and model announcement. Local US official park sources provide primary corroboration. ParkFrog, Six Flags Wiki, Parkz and Coasterpedia appeared as targeted discovery results. [Coasterpedia’s individual article](https://coasterpedia.net/wiki/Up,_Up_And_Away_(Six_Flags_Over_Georgia)) was opened and its actual HTML inspected to follow its archived primary source; its 32-rider capacity is retained only as a documented disagreement. No database bulk extraction. The park’s official photo was visually inspected for outdoor suspended-balloon morphology but is obscured and does not establish a current complete vehicle count.

## Commons assessment

Searched the ride name and variants, [park category](https://commons.wikimedia.org/wiki/Category:Six_Flags_Over_Georgia), [park rides category](https://commons.wikimedia.org/wiki/Category:Amusement_rides_at_Six_Flags_Over_Georgia), and [Balloon Race category](https://commons.wikimedia.org/wiki/Category:Balloon_Race_(ride)). The park categories contain no matching ride photo. A bounded Commons API metadata query checked all 17 filenames containing Away in the ride category; all identify Wisconsin locations around 43 N, 88–89 W and are unrelated carnival installations. In particular:

- [Up,Up, and Away (Balloon Race) — panoramio (1)](https://commons.wikimedia.org/wiki/File:Up,Up,_and_Away_(Balloon_Race)_-_panoramio_(1).jpg): West Towne Mall Spring Carnival, Wisconsin; rejected for subject mismatch.
- [Up Up Away — Balloon Race — panoramio](https://commons.wikimedia.org/wiki/File:Up_Up_Away_-_Balloon_Race_-_panoramio.jpg): Wisconsin fair coordinates/categories; rejected for subject mismatch.
- [Up, up and away.jpg](https://commons.wikimedia.org/wiki/File:Up,_up_and_away.jpg): Lipizzaner show in Johannesburg; unrelated search-name collision.

No eligible subject-fit candidate reached import inspection, and no asset path or image ID was created. The current official park images and newsletter photos are not assumed Commons-licensed. Commons metadata is approved for this bounded candidate screening; no commercial database was systematically extracted. No Nominatim requests.

## Checks and review

- Re-read shared dependencies, checked absence of the new target immediately before creation, and inspected the complete new-file diff with `git diff --no-index /dev/null ...`.
- `pnpm check` passed after the content write: Astro checked 115 files with 0 errors, 0 warnings, 0 hints; data validation passed for 6,654 entries across 15 collections.
- Initial sandboxed write/check attempt failed with EPERM because the assigned worktree is outside the default writable root; authorized escalated execution succeeded. This was a filesystem boundary, not a content failure.
- `git diff --check` passed. New file reviewed for ID uniqueness, live schema shape, reference integrity, historical/current distinctions, source provenance and scope.
- Existing empty-contributors glob notice is non-fatal. No application behavior changed, so no added tests.

## Residual limits

The active backlog holds three concrete follow-ups: current accompanied height minimum, current vehicle count/reconciliation of 12 historical cars versus 32 reported riders, and ride-specific closure dates/reopening. Missing images and unsupported further technical/history details are documented above without inventing values. Shared dependency edits and commits remain with the coordinating chat.
