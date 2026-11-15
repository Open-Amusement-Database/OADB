# Flower Jet at Adventureland, New York — flat-a-95

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed files

- `src/content/attractions/flower-jet-adventureland-new-york.json` — new park-scoped ride, immutable ID/slug `flower-jet-adventureland-new-york`, `draft: false`, `parkId: q4033432`, `status: defunct`, ride type, circular track description and rail guidance, five annotated sources.
- `.oadb-agent/research-notes/wikipedia-flat-a-95.md` — unresolved manufacturer/model, lifecycle, specifications/location and image work.
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-95-report.md` — this evidence/checks report.

No existing attraction matched. Existing park `q4033432` reused without editing its draft flag or other fields. Shared Schwarzkopf manufacturer and Bayern Kurve model exist, but are not linked because the installation-specific attribution could not be independently corroborated. No shared organization, model, park, image, schema or other attraction was edited. No staging, commit, merge or cleanup performed.

## Findings and evidence

| Lane | Outcome | Evidence and decision |
| --- | --- | --- |
| Identity and configuration | Applied | First-person historical account, published July 3, 2007, explicitly places Flower Jet at the New York Adventureland in June 1985 and describes a train of cars on a small circular ride: https://braveastronaut.blogspot.com/2007/07/getting-more-out-of-it-for-more-than-80.html . Opened successfully with Python urllib after web fetch failed. Its anecdotal injury claims were not added. |
| Present status | Applied: defunct | Former-ride listing at https://en.wikipedia.org/wiki/Adventureland_(New_York)#Former_rides_and_attractions and current official directory https://adventureland.us/rides/ agree that Flower Jet is no longer offered. The official directory was opened and reviewed. Physical removal/scrapping is not established, so `removed` was not used. |
| Opening/closure/history | Unresolved | https://en.wikipedia.org/wiki/Bayern_Kurve says opened by 1979, closed, and appeared in a video released in 1986; the park article gives 1985 closure. These are unsourced leads. A video's release year cannot establish its filming date. The June 1985 visitor account is not an opening date. No fabricated opening/closure event or competing candidate dates added. |
| Manufacturer/model | Unresolved | German enthusiast inventory https://onride.de/viewtopic.php?t=70747 lists Flower Jet under Schwarzkopf Bayern Kurve, but explicitly cites Wikipedia. The discovery list includes related designs made by other firms. General German family history https://kulturgut-volksfest.de/enzyklopaedie/bayernkurve/ was opened and distinguishes Schwarzkopf's design from Mack's; it does not identify this unit. Therefore manufacturer/model fields remain absent. |
| Specifications | Not found | No ride-specific capacity, speed, dimensions, cycle time or height restrictions in opened sources or targeted searches. General family maxima were not copied. |
| District/location | Park applied; area not found | Reused the existing New York park; no supported themed-area association found. |
| Official links | Applied as source | https://adventureland.us/rides/ is the official park directory. No dedicated current Flower Jet page found. |
| Commons | No suitable candidate; category access blocked | Exact Flower Jet search, Adventureland/New York search and Bayern Kurve plus Adventureland search found no relevant image. Indexed park results were modern Turbulence and a park overview. https://commons.wikimedia.org/wiki/Category:Adventureland,_New_York could not be fetched (403 via urllib). No suitable File URL to hand off, downloads/imports or shared records. |

## Research coverage and access

English Wikipedia's ride-family and park pages were opened; neither exposed linked translations in the returned language section. German/French family-page lookups and German/French/Spanish New York park searches found no usable independent-language article. Wikidata sitelink retrieval was blocked (403/cache miss), so exhaustive translation enumeration remains unavailable. A French third-party translation surfaced but repeats the English lead and was not treated as corroboration.

Local English searches covered Flower Jet/Flowerjet, Adventureland, Farmingdale, 1978/1979/1985/1986, Chaka Khan and park-history/book leads. German research covered Bayernkurve, Schwarzkopf, Flower Jet and the onride enthusiast inventory. Yumpu's indexed Kirmes Spezial excerpt mentions a flower-themed Bayernkurve but the opened page was a JavaScript challenge and does not establish the New York unit. The 2014 local-history book *Adventureland* remains an offline lead from https://www.amusementtoday.com/backissues/at_nov_2014_web.pdf (search excerpt; PDF fetch exceeded the browser size limit). No book content was asserted.

This was targeted manual source research, not systematic database extraction. Coasterpedia surfaced only as a discovery result and supplied no applied field. No restricted database, business listing, or Wikipedia mirror was used as independent factual corroboration. No Nominatim request.

## Verification and review

- `pnpm check` passed after the record was created: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,739 entries across 15 collections. The initial sandbox run could not write Astro generated files; the authorized escalated run passed. The pre-existing empty contributors-directory notice is informational.
- Reviewed the complete new-record diff with `git diff --no-index /dev/null ...`; confirmed park identity, conservative status, source limitations and absence of unsupported model/spec/date fields.
- `git diff --check` returned no whitespace errors for the scoped attraction path.
- Concurrent changes were preserved. Files were checked for absence immediately before creation.

Supported subset is applied and structurally valid; full historical enrichment remains limited by the explicitly documented evidence gaps. Coordinator should commit only the three paths above (research files may be ignored by Git).
