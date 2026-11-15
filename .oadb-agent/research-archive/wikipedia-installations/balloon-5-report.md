# Kennywood Great Balloon Race — completion report

Research checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Changed paths

- `src/content/attractions/great-balloon-race-kennywood.json` — new park-scoped attraction, ID and slug `great-balloon-race-kennywood`, `draft: false`, park `q2028841`, status `removed`, manufacturer `zamperla`.
- `.oadb-agent/research-notes/wikipedia-balloon-5.md` — unresolved model mapping and historical specifications/primary-source follow-up.
- `.oadb-agent/research-archive/wikipedia-installations/balloon-5-report.md` — this report.

This chat changed no park, organization, taxonomy, shared model, Idlewild attraction, or image files. Other chats made concurrent changes in the shared worktree; those are outside this report. The `.oadb-agent` paths are ignored by Git; they remain local review artifacts. Nothing staged or committed.

## Applied evidence and coverage

- **Identity and manufacturer: applied; model conflicting.** https://coasterpedia.net/wiki/Balloon_Race_(Idlewild_%26_SoakZone) names Great Balloon Race at Kennywood and identifies Zamperla / Balloon Race. It cites Charles J. Jacques Jr., *More Kennywood Memories*, p. 128, for the 1990 addition replacing Monongahela Monster. The book itself was not inspected. Classification is **conflicting** after reviewing the Idlewild record/report and https://en.wikipedia.org/wiki/Zamperla: that table calls the same relocated unit Samba Balloon. Balloon Race has the stronger installation-specific secondary account, but neither designation has primary installation confirmation, so the family relationship remains unset.
- **History: applied at year precision.** Opening 1990; final operation 1994; relocation to Idlewild in Ligonier in 1995. https://en.wikipedia.org/wiki/Kennywood#Park_timeline and https://duquesnehunky.com/2014/08/08/kennywood-on-our-minds/ support the opening/removal/move. Coasterpedia supplies the final operating year. The local-history timeline may share Wikipedia's origin; these are not treated as multiple independent primary attestations. Closure and physical removal are distinct events, not conflicting date candidates.
- **Current Kennywood status and official links: applied.** https://www.kennywood.com/discover-the-park/attractions lacks this ride, consistent with its historical removal. https://www.idlewild.com/discover-the-park/attractions/balloon-race/ confirms the destination ride currently exists. Both official links are retained as sources with scope caveats. No historical Kennywood-specific official ride page was found.
- **Technical specifications, historic restrictions, exact dates and modifications: notFound for the Kennywood era.** Idlewild's official page specifies eight gondolas today; its current data and Coasterpedia's 32-rider capacity are not transferred across park-scoped identities without evidence of historical configuration continuity. No catalog maxima are treated as installation measurements. Searches covered park/manufacturer pages, English historical-name searches, regional newspaper domains and the historical book lead. https://kennywood.com/our-history and https://phlf.org/wp-content/uploads/2007/10/Kennywood_Booklet_040820101.pdf did not establish the missing ride details. The concrete archival follow-up is in the backlog.
- **Park district: notFound.** No supported period-specific park-region ID identified. A predecessor location is described in history; no modern district inferred.
- **Model relationship: unresolved.** Removed the initially applied `zamperla-balloon-race` family link after review of the competing Samba Balloon designation. Existing shared model records are sufficient dependencies but cannot decide this installation’s identity. No family, variant or custom configuration is asserted; present-day Idlewild counts are insufficient evidence for a historical Kennywood mapping. The competing source is retained in the record and a concrete follow-up is in the backlog. Public description/history wording was cleaned up to retain historical facts without record-management language.

## Verified unchanged facts and preservation

There was no existing Kennywood Balloon Race record to preserve. Existing Kennywood park identity `q2028841` and West Mifflin location agree with the historical source; its `draft: true` flag is unchanged. Existing manufacturer ID `zamperla` is reused, consistent with https://www.zamperla.com/ and the attraction source. The existing Plopsaland Balloon Race (`q125021979`) is a different park-scoped attraction and remains untouched. Idlewild remains separate; its park draft flag and attraction data were not edited.

## Translation and Commons checks

The supplied English article links four translations, all inspected as discovery leads: https://de.wikipedia.org/wiki/Samba_Balloon, https://fr.wikipedia.org/wiki/Balloon_Race, https://id.wikipedia.org/wiki/Balon_ubur-ubur and https://nl.wikipedia.org/wiki/Luchtballonnencarrousel. None mentions Kennywood. German/French describe the Balloon Race/Samba distinction, but provide no primary Kennywood installation evidence. No Italian translation was linked; the Italian manufacturer's official site was also checked.

**Commons outcome: notFound.** Searched both Great Balloon Race and Balloon Race with Kennywood and checked https://commons.wikimedia.org/wiki/Category:Kennywood, https://commons.wikimedia.org/wiki/Category:Balloon_Race_(ride) and https://commons.wikimedia.org/wiki/Category:Idlewild_and_Soak_Zone. No identifiable Kennywood-era candidate surfaced. Generic balloon-event images and photos of other parks were not selected. Direct Commons API access returned HTTP 403; browsable category pages remained available. No importer, asset download or image-record mutation was required.

## Access/reuse decision

This was a targeted single-installation lookup, not a database scrape. Before using Coasterpedia, inspected https://coasterpedia.net/robots.txt (search/reference allowed; training disallowed) and its article footer linking https://creativecommons.org/licenses/by-sa/4.0/. The dedicated copyright page was inaccessible, but the article's license declaration was visible. Retained factual attribution, wrote original prose, and did not extract its installation inventory. Wikipedia mirrors were discovery noise, not additional evidence. No Nominatim calls.

## Validation

`pnpm check` passed after the model-conflict correction and wording cleanup: Astro checked 115 files with zero errors, warnings or hints; data validation passed for 6,639 entries across 15 collections. An initial sandboxed run failed creating the Vite cache; the authorized worktree run then passed. Reviewed the full new-file diff and ran `git diff --check` successfully. Supported enrichment is applied; model mapping and historical evidence gaps remain explicit in the backlog.
