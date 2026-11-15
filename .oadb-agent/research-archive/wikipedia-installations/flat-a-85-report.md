# flat-a-85 — Bayern Kurve, Geauga Lake

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/bayern-kurve-geauga-lake.json`
- `.oadb-agent/research-notes/flat-a-85.md`
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-85-report.md`

New non-draft ride; no shared park/model/organization/image edits. No imports, staging or commits. Concurrent edits preserved.

## Evidence and outcomes

- Identity/status **applied**: former Bayern Kurve at Geauga Lake, Ohio. https://www.rollercoasterfreak.com/Geauga_Lake/History.html explicitly lists its final season; https://en.wikipedia.org/wiki/Geauga_Lake confirms a former attraction and permanent park closure in 2007. Use `defunct`; physical removal timing unverified.
- Opening **conflicting, represented**: 1973 at https://coasterpedia.net/wiki/Geauga_Lake_%26_Wildwater_Kingdom versus 1974 at https://en.wikipedia.org/wiki/Bayern_Kurve and the English park page. Sourced candidates preserve both; exact day unknown.
- Closure **conflicting, represented**: 1980 in local chronology and model article versus 1981 in the English park table. Sourced candidates preserve both; no removal-date inference.
- Manufacturer/model **applied, family level**: park inventories identify Schwarzkopf Bayern Kurve; German historical research https://kulturgut-volksfest.de/enzyklopaedie/bayernkurve/ distinguishes Schwarzkopf’s circular rail-guided bobs from Mack designs. Reused `schwarzkopf-gmbh` and the Knoebels owner's `schwarzkopf-bayern-kurve`. No exact variant or custom configuration claimed.
- Park/district **applied/notFound**: reused `q3100026`; named district not found. Shared park incorrectly says operating; correction flagged for coordinator.
- Specifications **notFound**: installation-specific speed, dimensions, capacity, duration and restrictions unsupported after name/manufacturer/brochure and historical searches. Generic catalog numbers omitted.
- Other history **notFound**: no supported rename, modification, dismantling date or relocation destination. Fate remains unknown.
- Official link **notFound**: no surviving dedicated official ride page or contemporary announcement located. No modern operating page applies.

## Languages and access/reuse

English discovery article has no linked translations. Attempted linked German, French and Dutch park translations: https://de.wikipedia.org/wiki/Geauga_Lake_%26_Wildwater_Kingdom ; https://fr.wikipedia.org/wiki/Geauga_Lake%27s_Wildwater_Kingdom ; https://nl.wikipedia.org/wiki/Geauga_Lake_%26_Wildwater_Kingdom . Web retrieval failed and direct reads returned 403. No facts extracted from inaccessible pages.

Successfully read German manufacturer-home-language sources Kulturgut Volksfest and https://onride.de/viewtopic.php?t=70747 . Onride's Geauga entry cites Wikimili, so its 1974–1980 dates repeat Wikipedia rather than independently corroborate it. Linked catalog https://schwarzkopf-coaster.net/OKbayernkurveGF.htm was inaccessible.

Local historical fallback: Roller Coaster Freak opened. CoasterBuzz https://coasterbuzz.com/Forums/Topic/the-little-dipper-and-other-70s-geauga-lake-rides and Theme Park Review https://themeparkreview.com/forum/topic/41564-schwarzkopf-bayern-kurve/ were search leads but could not be opened; snippets not used to establish facts.

Targeted single-installation review, not systematic database extraction. Opened Coasterpedia park page only to document its conflicting claim. Dedicated ride page and robots.txt returned 403. No bulk extraction or narrative copying; no assertion of verified reuse permission. Database-only 1973 retained as an attributed candidate, not selected truth. Wikipedia mirrors not treated as independent evidence.

## Commons

Searched Geauga Lake with Bayern Kurve / Bayern Curve, including Commons-restricted queries. Reviewed https://commons.wikimedia.org/wiki/Category:Geauga_Lake : ten direct files concern other rides, general park views, entrances or waterpark scenes; none identified as this ride. https://commons.wikimedia.org/wiki/Category:Amusement_rides_at_Geauga_Lake could not be retrieved. No suitable File URL found; no candidate selected, image IDs or assets created. Known service HTTP 429 not retried. Shared imports remain coordinator-owned.

## Validation

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed (6726 entries across 15 collections). The empty contributors directory produced only the existing glob-loader notice. Initial sandboxed attempts could not write generated `.astro` files; the authorized escalated run passed.

Reviewed the full new-record diff, immutable references, source claims, date candidates, and owned research files. `git diff --check` passed. The two `.oadb-agent` Markdown files are ignored by repository rules and require explicit inclusion if the coordinator chooses to commit research artifacts. No staging or commit performed.
