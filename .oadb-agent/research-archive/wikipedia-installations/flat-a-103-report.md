# flat-a-103 — Swiss Bob (1974 unit), Six Flags Great Adventure

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`. Full attraction enrichment; only the original unit is owned.

## Exact changed files

- `src/content/attractions/swiss-bob-1974-six-flags-great-adventure.json` — new published record; immutable ID/slug includes the installation year.
- `.oadb-agent/research-notes/wikipedia-flat-a-103.md` — unresolved research only.
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-103-report.md` — this report.

Research files are ignored by the current Git rules; include explicitly if the coordinator wants them committed. No staging, commits, image imports or shared-record edits performed. Concurrent changes were preserved.

## Applied evidence and coverage

- **Identity/history/status — applied:** https://www.greatadventurehistory.com/SwissBobI.htm is the unit-specific illustrated history. The record captures July 1974 opening, relocation within the park in 1975, final season 1979 and removed status. Exact dismantling day and subsequent disposal are not established.
- **Unit boundary — confirmed:** https://www.greatadventurehistory.com/SwissBobII.htm documents the 1980 replacement, supplied by Intamin. Its refurbishment and later closure must not be attached to the 1974 unit. This is an evidence lead for the separately assigned replacement owner, not a shared-model edit.
- **Manufacturer/model — applied, model family:** Schwarzkopf / `schwarzkopf-bayern-kurve`. https://kulturgut-volksfest.de/enzyklopaedie/bayernkurve/ corroborates the family in the manufacturer’s home language, distinguishing it from Mack designs. No exact variant or custom configuration asserted.
- **Dependencies — reused:** park `q1064760` (existing draft flag preserved), organization `schwarzkopf-gmbh`, family `schwarzkopf-bayern-kurve` from its owning chat. No missing dependency blocks this record. Historical Fun Fair location is represented in prose; no shared area record was added.
- **Specifications — supported subset applied:** rail guidance and described banking motion. https://www.greatadventurehistory.com/Swiss%20Bob.htm is an older combined account with technical figures whose attribution to either unit is unclear. Numeric fields remain absent. No speed conversions from RPM or generic maximum speeds applied.
- **Official link — checked:** https://www.sixflags.com/greatadventure/attractions provides an official park directory, but its cards remain dynamically loading in fetched text. No dedicated official page found for the original ride. Removal is supported by historical evidence, not the directory’s missing text.

## Discovery and language checks

- https://en.wikipedia.org/wiki/Bayern_Kurve was the discovery lead, checked against the unit-specific local history. It offers “Add languages” rather than linked translations. No separate French family article was retrievable.
- https://de.wikipedia.org/wiki/Six_Flags_Great_Adventure contains no Swiss Bob mention; https://fr.wikipedia.org/wiki/Six_Flags_Great_Adventure lists only a 1980–1991 installation. Neither supplies original-unit specifications.
- https://onride.de/viewtopic.php?t=70747 is the German enthusiast cross-check. Its single 1974–1991 row links the older combined history, so it does not independently establish unit boundaries.
- Targeted English searches for original-unit specifications, manufacturer and operating dates predominantly return Great Adventure History or derivative wikis. Coasterpedia search snippets were discovery only; no database extraction or factual import from them.

## Commons and provenance

No suitable Commons File URL was found for this unit. Searches included Swiss Bob, Bayern Kurve and Great Adventure combinations, plus https://commons.wikimedia.org/wiki/Category:Six_Flags_Great_Adventure and https://commons.wikimedia.org/wiki/Category:Amusement_rides_at_Six_Flags_Great_Adventure . The attempted Bayern Kurve category fetch was unavailable. Historical photos on Great Adventure History were not treated as Commons-eligible assets.

https://www.greatadventurehistory.com/ForgottenGarden.htm explicitly states that the Swiss Bob cars in the 2022 floral display never operated at Great Adventure. They are unsuitable as photographs of this installation. No image downloaded, imported or linked; no 429 retry against the shared inspection service.

## Access/reuse and validation

This was a targeted review of historical editorial pages, official directory, Wikipedia and Commons, not systematic extraction of a third-party ride database. Only concise factual summaries were authored; photographs and extended source text were not copied.

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings, 0 hints; data validation passed for 6,736 entries across 15 collections. The first attempt failed because the sandbox denied Astro cache writes outside the default root; rerun with authorization for the explicitly assigned worktree succeeded. The new record’s complete diff was reviewed for unit identity, scope, evidence, references and preserved shared data.

Remaining limitations: subsequent fate, attributable numeric specifications and an eligible historical image; concrete next steps are in the backlog.
