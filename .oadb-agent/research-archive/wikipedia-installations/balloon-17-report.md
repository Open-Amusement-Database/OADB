# Balloon 17 — Samba Balloons at Flambards

Research checked 2026-11-15. Full attraction enrichment; replacement only. Existing branch `codex/wikipedia-ride-installations`, working directory `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`.

## Exact changed files

- `src/content/attractions/samba-balloons-flambards.json` — new complete, non-draft park-scoped record.
- `.oadb-agent/research-notes/wikipedia-balloon-17.md` — remaining evidence gaps.
- `.oadb-agent/research-archive/wikipedia-installations/balloon-17-report.md` — this report.

No original Balloon Race, park, shared manufacturer/model/taxonomy, image record or asset edited. No staging or commits. Reused `q7734333`, `zamperla` and `zamperla-samba-balloon-8`; no missing dependency. The existing draft park says operating, but changing it was explicitly excluded.

## Evidence and coverage

| Lane | Outcome | Evidence / limitation |
| --- | --- | --- |
| Public identity / park | applied | Separate replacement Samba Balloons at Flambards, Helston. Wikipedia park page and Coasterpedia distinguish it from the original Balloon Race. |
| Status | applied | Removed: Amusement Technical explicitly says previously located at Flambards. ITV reproduces permanent park closure announcement on 2024-11-04. |
| Introduction | applied | 2023 opening year, corroborated by Wikipedia and Coasterpedia; Packet quotes delayed replacement in March 2023. Exact 29 April claim is retained in record evidence, not promoted from an inaccessible prospective announcement to confirmed first-day operation. |
| Closure | applied | 2024 final season; park closure announcement is an upper bound, not the ride’s final passenger cycle. |
| Relocation | applied, attributed | Coasterpedia reports Marsh Farm opening in 2025. Official Marsh Farm page confirms present Balloon Ride but not provenance. Record makes this distinction explicit; no separate destination attraction or park was added. |
| Earlier history | notFound | Coasterpedia category suggests 2003 / unknown former owners without supporting narrative. No earlier identity inferred; concrete provenance follow-up in backlog. |
| Manufacturer/model | applied, exact variant | Dealer’s eight-gondola Samba Balloon identification plus Zamperla’s eight-arm Samba Balloon 8 product page. No custom configuration flag. |
| Capacity/motion | applied | Dealer: eight vehicles, four seats; Coasterpedia: 32 per cycle. Nominal capacity qualified; no all-adult limit assumed. |
| Other specifications / restrictions | notFound | Current manufacturer and Marsh Farm rules are not historical Flambards installation specifications. See backlog. No invented speed, dimensions or cycle time. |
| Official links | applied | Dead Flambards announcement preserved as source with access limitation; manufacturer and receiving-park pages retained as appropriately scoped evidence. |
| Images | notFound / access partly blocked | No suitable replacement image found. Commons category and API unavailable. Broad search surfaced other rides and a 1996 park image, none suitable for a 2023 replacement. No image import. |
| Modifications / district | notFound | No supported modification or named park district found; omitted. |

Key URLs (also embedded with fact-specific descriptions in the record):

- https://www.amusementtechnical.com/samba-balloon-race — installation-specific dealer evidence; also read equivalent .co.uk page through Python after browser fetch failed.
- https://www.zamperla.com/product/samba-balloon8 — manufacturer variant.
- https://coasterpedia.net/wiki/Balloon_Ride_(Marsh_Farm_Park) — replacement identity and chronology.
- https://www.falmouthpacket.co.uk/news/23417768.rides-closed-flambards-helston-new-2023/ — March replacement delay; full article read through Python after browser fetch failed.
- https://www.flambards.co.uk/news/detail/balloon-race-ride-opens-to-celebrate-ferdis-birthday — historical official URL; browser cache miss, direct TLS failure, archive inaccessible.
- https://en.wikipedia.org/wiki/Flambards_Theme_Park — introduction/public name corroboration.
- https://www.itv.com/news/westcountry/2024-11-04/popular-theme-park-to-permanently-close-as-costs-rise-and-visitors-dwindle — closure statement.
- https://www.marshfarm.co.uk/visit-planner/balloon-ride/ — present destination attraction, not proof of its origin.

## Language, historical and Commons coverage

Opened English discovery https://en.wikipedia.org/wiki/Balloon_Race_(ride), English park article, German https://de.wikipedia.org/wiki/Samba_Balloon, French https://fr.wikipedia.org/wiki/Balloon_Race, Dutch https://nl.wikipedia.org/wiki/Luchtballonnencarrousel and Indonesian https://id.wikipedia.org/wiki/Balon_ubur-ubur. These are the model article’s available translations; non-English pages add no installation-specific history. Park article lists only Egyptian Arabic besides English; that page failed to fetch. No Italian translation linked. Italian-oriented Flambards/Samba/Zamperla/palloni searches added no installation evidence; manufacturer product pages were checked directly. UK local reporting (Packet), ITV and regional specialist Coasterpedia supplied the useful installation evidence.

Commons-domain searches: Flambards; Flambards balloon; Flambards Samba; Marsh Farm balloon. Category https://commons.wikimedia.org/wiki/Category:The_Flambards_Experience was inaccessible; API search and category calls HTTP 403. Search result https://commons.wikimedia.org/wiki/File:Flambards_Theme_Park,_Helston_-_geograph.org.uk_-_8398578.jpg is dated 1996 and cannot show this replacement; other surfaced results depict the carousel or Sky Swinger. No eligible candidate reached import inspection.

## Access / reuse decision

Targeted factual lookup, no systematic extraction. Coasterpedia robots https://coasterpedia.net/robots.txt allows general reference/search use, prohibits listed training crawlers; article footer states Creative Commons Attribution Share Alike. Retained page URL attribution and independently phrased facts; primary dealer/manufacturer evidence corroborates technical mapping. Wikipedia used as attributed discovery/corroboration, not sole evidence for model or current status. No restricted directory extraction, Nominatim request or review-platform data imported.

## Checks

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,648 entries across 15 collections. The content loader logged its existing empty contributors-directory warning before diagnostics.

Reviewed the complete new-file diff for identity separation, source scope, reference integrity, date precision and absence of imported catalog maxima. `git diff --check` passed; the new JSON was reviewed via `git diff --no-index /dev/null src/content/attractions/samba-balloons-flambards.json`. Verified that both requested research files are gitignored under `.oadb-agent`; they remain available on disk for the coordinator. Concurrent untracked attraction files were preserved. No original ride, park or shared entity changes.
