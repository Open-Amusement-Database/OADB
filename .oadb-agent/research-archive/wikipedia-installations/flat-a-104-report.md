# flat-a-104 — Swiss Bob / Swiss Bobsled, 1980 replacement

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/swiss-bobsled-1980-six-flags-great-adventure.json` — new published record, immutable ID matches stem.
- `.oadb-agent/research-notes/wikipedia-flat-a-104.md` — unresolved manufacturer, specifications and image follow-up.
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-104-report.md` — this report.

No shared park, organization, model, image or schema edits. No staging or commits. Existing park `q1064760` and supplier `intamin` reused. Original 1974 unit untouched. Shared Schwarzkopf family exists but is deliberately not linked pending verification of the replacement's fabricator.

## Evidence and outcomes

- Identity/dates/status applied: https://www.greatadventurehistory.com/SwissBobII.htm distinguishes the 1980 replacement and reports dismantling after 1991. It remained unbuilt after planned reinstalls. `removed` describes its park-scoped status; no unsupported scrapping claim applied. Opening/closure kept at year precision.
- Name/location applied: https://www.greatadventurehistory.com/FunFair.htm; public name Swiss Bob, Fun Fair area. Discovery alias Swiss Bobsled retained in prose from https://en.wikipedia.org/wiki/Bayern_Kurve. No area dependency created.
- Supplier applied, manufacturer/model unresolved: replacement-specific history says sold by Intamin and similar to Schwarzkopf. https://fr.wikipedia.org/wiki/Six_Flags_Great_Adventure labels it Schwarzkopf Bayern Kurve. Supply does not prove fabrication. `rideModel: unknown`; no manufacturer ID asserted.
- Motion applied: track-guided train propelled/braked by tires in replacement-specific account. Numeric specifications omitted: https://www.greatadventurehistory.com/Swiss%20Bob.htm conflates units. Model catalog maxima must not become installation specifications.
- History applied in prose: 1990 refurbishment and unsuccessful 1992/1993 reinstalls. No completed relocation event invented.
- Official links: no surviving ride-specific official page found by Six Flags/Intamin searches. https://www.sixflags.com/greatadventure/things-to-do/rides could not be fetched. No generic park URL misrepresented as the ride's page.
- Multilingual: discovery article exposes no language counterparts. French park article checked and attribution recorded; German park article https://de.wikipedia.org/wiki/Six_Flags_Great_Adventure has no Swiss Bob match. German specialist https://onride.de/viewtopic.php?t=70747 combines 1974–1991 and links the historical archive, so is not independent corroboration of replacement manufacture. https://kulturgut-volksfest.de/enzyklopaedie/bayernkurve/ supports the Schwarzkopf family, not this individual unit.
- Commons searched using Swiss Bob, Swiss Bobsled and Bayern Kurve with Great Adventure, plus https://commons.wikimedia.org/wiki/Category:Six_Flags_Great_Adventure. No suitable File URL found. No downloads/imports. https://www.greatadventurehistory.com/ForgottenGarden.htm explicitly excludes the 2022 display cars from either operated unit; do not use them as this ride's image.

## Access/reuse and validation

Targeted historical articles and Wikipedia consulted; no systematic database extraction. Coasterpedia search results used only as leads, with no specifications copied. Historical archive images have no established Commons provenance and were not imported.

Initial sandboxed checks failed because Astro could not write worktree caches. Reran `pnpm check` with approved worktree access: Astro 115 files, 0 errors/warnings/hints; data validation passed, 6747 entries across 15 collections. Existing empty-contributors glob notice remains. Reviewed new-record diff, identity separation, references and unresolved backlog. Concurrent changes elsewhere preserved.

## Coordinator review

Removed statusAfter:removed from the final-season closure event because the source does not establish the calendar year of physical removal. Top-level removed status and the sourced subsequent-disassembly/relocation narrative are preserved. Combined validation is recorded in flat-a-review.json.
