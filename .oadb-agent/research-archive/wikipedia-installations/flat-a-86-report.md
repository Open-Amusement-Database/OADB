# flat-a-86 — Bayern Kurve, Six Flags New England

Research checked November 15, 2026. Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; branch: `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/bayern-kurve-six-flags-new-england.json` (new)
- `.oadb-agent/research-notes/wikipedia-flat-a-86.md` (new)
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-86-report.md` (new)

No shared park, organization, model, image, schema, or taxonomy files edited. Reused park `q846548` (existing draft preserved), organization `schwarzkopf-gmbh`, and the Knoebels worker's existing `schwarzkopf-bayern-kurve` family. No missing dependencies. New attraction is published (`draft: false`); no previous park-scoped record existed.

## Findings and evidence

| Lane | Outcome | Evidence / decision |
| --- | --- | --- |
| Identity / park | Applied | Bayern Kurve at Riverside Park, Agawam; park now Six Flags New England. Enthusiasts also use Swiss Bob. Kept discovery name and explained alternate in description. |
| Status | Applied | Removed. https://onride.de/viewtopic.php?t=70747 reports dismantling in 1996–1997, and https://en.wikipedia.org/wiki/Six_Flags_New_England places removal in 1997 redevelopment. |
| Dates / history | Conflicting, represented | https://en.wikipedia.org/wiki/Bayern_Kurve reports after the 1997 season; park article suggests redevelopment for that season. https://themeparkreview.com/forum/topic/41564-schwarzkopf-bayern-kurve/ gives final year 1996. Removal candidates 1996/1997 retained without inventing day/month or equating the final operating day with dismantling. |
| Opening | Not found | No reliable opening date. Coasterpedia discovery snippet says 1973 or earlier; uncorroborated and unapplied. |
| Manufacturer / model | Applied, family | German onride compilation specifically lists this installation under Schwarzkopf. https://kulturgut-volksfest.de/enzyklopaedie/bayernkurve/ supplies historical family construction context. No exact variant or custom configuration evidence. Chance Olympic Bobs and BHS designs mentioned in the discovery page are not automatically assigned. |
| Specifications | Not found | Banked circular track and outdoor bobsled-style mechanism supported at family level. No Riverside-specific numerical specifications; model-level 32-seat / speed claims withheld. |
| Modifications / relocation | Not found | No verified modifications. Possible Fun Spot transfer in Wikipedia / TPR remains speculative, with no installation linkage applied. |
| Official links / current check | Not found for individual ride | https://www.sixflags.com/newengland/things-to-do/all-rides redirects to https://www.sixflags.com/newengland/attractions. Accessible page is a dynamic shell; it supplies no historical ride page. Its absence is not used alone to prove removal. |
| Commons | Not found, partial access limitation | Category https://commons.wikimedia.org/wiki/Category:Six_Flags_New_England and targeted searches for Bayern Kurve / Swiss Bob / Riverside returned no suitable installation file. Model category and ride subcategory fetches failed. No File URL selected, no provenance claim, asset or import. |

## Search coverage / source handling

- English model article has no linked translations. Opened major-language park articles: https://de.wikipedia.org/wiki/Six_Flags_New_England, https://fr.wikipedia.org/wiki/Six_Flags_New_England and https://nl.wikipedia.org/wiki/Six_Flags_New_England; none contains a Bayern entry supplying additional evidence.
- Prioritized German manufacturer-home-language sources: Kulturgut Volksfest, onride and https://schwarzkopf-coaster.net/ESbayernkurveHF.htm. The last was read directly after its frameset/browser fetch proved unhelpful; its Venlo and Tykkimäki examples are not Riverside evidence.
- Local/historical searches included Riverside Park, Swiss Bob, Swissbob, Agawam, opening/history/removal, and sfneonline.org. No stronger contemporaneous primary date evidence surfaced. TPR browser returned 403, but ordinary direct HTTP read succeeded and confirmed its wording.
- The onride inventory cites Wikipedia elsewhere; not counted as a fully independent date origin. Its separate Riverside-labelled July 2020 photograph/video post strengthens installation identity, but no unavailable image details were inferred.
- Coasterpedia was discovery-only; no systematic extraction or database values adopted. No restricted-database bulk reuse, Nominatim requests or image service imports performed.
- Removal uncertainty is fully represented in record sources/history. Backlog retains only opening/specifications, post-removal identity and image follow-up.

## Validation and review

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; final data validation passed for 6,727 entries across 15 collections (the earlier run counted 6,724 while other workers were active). The content sync emitted its existing empty-contributors-directory notice. Scoped new-file diff reviewed for identity, evidence, references, status uncertainty and ownership; `git diff --check` passed. Research files are under the ignored `.oadb-agent/` directory and require explicit inclusion if the coordinator wants them committed. Staging, commits and cleanup left to coordinator.
