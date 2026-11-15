# Queue 118 — Ali Baba, Waldameer Park

Checked 2026-11-15. Full attraction enrichment plus explicitly assigned missing manufacturer/model dependencies. Worktree `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact created files

- `src/content/attractions/ali-baba-waldameer.json`
- `src/content/organizations/arm-rides.json`
- `src/content/rideModels/arm-ali-baba.json`
- `.oadb-agent/research-notes/wikipedia-queue-118.md`
- `.oadb-agent/research-archive/wikipedia-installations/queue-118-report.md`

No shared park, other organization/model, taxonomy, image or upload files edited. Park `q3565299` and its draft flag preserved. Searches across organization names, legal names, URLs and source text found no A.R.M./ARM Rides/American Recreational/Amusement Refurbishment entity to reuse. New complete records are draft:false. No staging or commits.

## Coverage

| Lane | Outcome and evidence |
| --- | --- |
| Identity / park / outdoor | Applied from [official ride page](https://waldameer.com/park-attractions/ali-baba/) and park blog. No dedicated district established; none invented. |
| Present status | Applied operating lifecycle status from [current inventory](https://waldameer.com/park-attractions/), not day-of-visit availability. |
| Opening | Applied 1999 season from [2014 park retrospective](https://waldameer.blogspot.com/2014/02/a-high-flying-birthday-present.html). Day/month notFound. |
| Modifications | Same primary post documents individual restraints, paint and lighting for 2014. Applied in description/sources: schema has no generic refurbishment event; not mislabeled as train replacement. |
| Closure / relocation / renaming | notFound in official history, blog, inventory or installation histories; no events invented. |
| Manufacturer | A.R.M. (USA), supported by installation attribution in [English Wikipedia](https://en.wikipedia.org/wiki/Waldameer_%26_Water_World), [French Wikipedia](https://fr.wikipedia.org/wiki/Waldameer_Park) and [Coasterpedia](https://coasterpedia.net/wiki/Ali_Baba_(Waldameer)). Direct purchase documentation not found. |
| Model | Applied A.R.M. Ali Baba family. [Archived manufacturer catalog](https://web.archive.org/web/20131105172145/http://www.armrides.com/AliBaba.htm) confirms actual product, single-car platform, park/trailer forms, 1001 Nachts/Typhoon themes. No exact variant, custom flag or HUSS mapping inferred. |
| Organization | [Official site](https://www.armrides.com/) and [manufacturer-issued bulletin](https://labor.illinois.gov/content/dam/soi/en/web/idol/rides/documents/arm-inc-sb20171226-1740.pdf) establish A.R.M. (USA) Inc., Wintersville address. Deliveries since 1998 do not prove incorporation date or corporate relationship to the older UK business. |
| Specifications | Applied vertical circle motion, 55 ft ride height (16.76 m) in description and 42 in minimum (106.68 cm rounded to 107 cm). No artificial track trajectory created for this flat ride. |
| Capacity / speed / cycle / throughput / footprint | Installation-specific corroboration notFound. 22 riders/cycle is an unapplied secondary lead. Other operators’ or later catalog values not transferred. |
| Other company roles | notFound; no designer, builder, themer or refurbishment contractor invented. |
| Official links | Applied official ride URL in sources; attraction schema has no website field. No dedicated attraction Wikipedia article found. |
| Commons | Candidate provenance found; visual check blocked; coordinator handoff below. |

## Research paths and limitations

Opened French Tapis volant (attraction), English Ali Baba (ride), and English/French Waldameer pages. French generic type is a discovery lead, not a manufacturer product. English type page linked the archived manufacturer catalog, which was opened successfully. Dutch [Vliegend tapijt](https://nl.wikipedia.org/wiki/Vliegend_tapijt_(attractie)) is the other type translation: normal, encoded, raw and direct requests failed (cache miss/403). Waldameer language list includes English, French, Egyptian Arabic, Cebuano, Hausa; no German/Spanish/Italian/Japanese counterpart was listed. English was prioritized as park and US manufacturer home language.

Checked current ride and accessibility pages, [official park history](https://waldameer.com/about/park-history/), historical blog, manufacturer current/discontinued catalog, government certifications, local newspaper and enthusiast leads. [New Jersey certifications](https://www.nj.gov/dca/codes/publications/pdf_rides/rtc_ride_list.pdf), dated 2026-11-09, independently confirm Ali Baba under A.R.M.; two certificate numbers do not establish two named variants or Waldameer’s build. [Kissel’s ride](https://www.kisselamusement.com/ali-baba) corroborates another ARM Ali Baba but its 22-rider/60-ft values were not copied to Waldameer.

Regional Erie Times-News retrospective was discovered through Yahoo; direct open returned 429, so not used to establish the year already explicitly confirmed by the park. [1999 Patriot-News clipping](https://www.newspapers.com/article/the-patriot-news-whats-new-for-1999-at/158622101/) was inaccessible. Futrell book citation is a follow-up lead for cost/site, not a book inspected here. Theme Park Archive, ACE and trade searches produced no further directly usable installation specifications; an ACE 2014 newsletter lead could not be retrieved. No Nominatim requests.

## Access / reuse

Coasterpedia was consulted as a small attributed factual reference, not bulk extracted. [Robots](https://coasterpedia.net/robots.txt) permits search/reference, excludes training crawlers and specifies 15-second crawl delay; article opens were spaced accordingly. Article footer links [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), inspected after dedicated copyright-page access failed. No prose/images copied. Coaster.cloud, Lord Park and Theme Park Archive remained discovery leads. Wikipedia mirrors were not counted as independent corroboration.

## Commons handoff

https://commons.wikimedia.org/wiki/File:Ali_Baba_%26_Whirlwind.jpg

Description/caption names both attractions at Waldameer. Creator Bigtime Boy; own work; photo dated 2022-07-05 15:08:09. CC BY-SA 4.0; JPEG 4032 × 3024, 3.44 MB. Promising shared-subject candidate based on metadata only. Web thumbnail/original requests failed and computer-use browser inventory was empty, so actual composition/prominence remains unchecked. Coordinator must visually inspect and run verified Commons import before linking. No image ID or local asset path from this task; downloads and shared image records left to coordinator.

## Validation

`pnpm check` ran: Astro diagnostics passed (115 files, 0 errors, 0 warnings, 0 hints), but shared data validation failed on concurrent edits to `src/content/attractions/q4396386-q4396386.json` (Dream Catcher): `history.2` has unrecognized `statusAfter`; `history.3` is invalid. The file uses unsupported status `closed`. This unrelated worker-owned file was inspected but not edited.

Focused validation parsed all three new records through the exported live Zod schemas and verified park, model and manufacturer IDs: all passed. Read back all three records and reviewed additions, source scope, exact IDs and draft handling. `git diff --check` and added-file whitespace checks found no whitespace issues. No schema or code changes.

Both `.oadb-agent` research files are ignored by Git; the coordinator will need explicit force-add if they should be included in the per-chat commit. No files were staged or committed here.
