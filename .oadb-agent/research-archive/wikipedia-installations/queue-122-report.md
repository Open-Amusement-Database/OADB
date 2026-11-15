# Queue 122 — Quantum at Thorpe Park

Checked 2026-11-15 in the assigned `codex/wikipedia-ride-installations` worktree. Supported enrichment applied; image import and narrower historical variant remain pending.

## Exact files created

- `src/content/attractions/quantum-thorpe-park.json`
- `src/content/organizations/fabbri-group.json`
- `src/content/rideModels/fabbri-aladdins-ride.json`
- `.oadb-agent/research-notes/wikipedia-queue-122.md`
- `.oadb-agent/research-archive/wikipedia-installations/queue-122-report.md`

No park, shared image, schema, or other worker files edited. No staging or commits. Existing Thorpe Park ID `q2301819` and its draft flag preserved. Searches across organizations, models and attractions found no Fabbri alias or existing Quantum record. Lost City has no existing region record; area retained in prose rather than creating an unauthorized dependency.

## Evidence and coverage

| Lane | Outcome |
| --- | --- |
| Identity / status / official link | Applied. https://thorpepark.com/explore/theme-park/rides/quantum/ currently offers Quantum as a family magic-carpet attraction; operating is lifecycle status, not a claim that the winter park is open. Official URL retained in sources because attraction schema has no website field. |
| Opening / location | Applied: 2003, Lost City, outdoor, from https://www.themeparkguide.co.uk/ride/Quantum and https://www.planitpark.com/park/thorpepark/ride/quantum. No exact opening day established. |
| Manufacturer / model | Applied Fabbri Group and Aladdin’s Ride family. https://www.fabbrigroup.com/major-rides/aladdins-ride/ confirms the product name, paired-arm motion, horizontal platform, 40-seat and 20-seat versions. PlanIt Park names Quantum as Aladdin’s Ride Giant. Historical Giant variant needs stronger manufacturer evidence; no child or custom flag created. “Magic Carpet” is a type label, so no duplicate generic-named Fabbri product was created. |
| Manufacturer dependency | https://www.fabbrigroup.com/about-us/ confirms Italian manufacturer identity, historical company stages and current Calto address. Created Fabbri Group without imposing a disputed founding date or corporate parent. |
| Specs | Applied 40 riders, one vehicle, 40 seats and 12 m ride height from PlanIt Park and https://www.freizeitpark-welt.de/freizeitparks/thorpe_park/attraktionen/quantum-r409. Official park minimum is 120 cm. Catalog 130 cm and 11 m dynamic height describe current product, not this historical installation. |
| Throughput / cycle | Conflicting: German source gives 450/hour, PlanIt Park 960/hour; manufacturer 800–960 is an estimated catalog figure. PlanIt Park gives 90 seconds, queue-times discovery gives 120 seconds. Neither throughput nor cycle duration asserted. Conflict retained in record sources/capacity notes. |
| History / modifications | Applied undated removal of decorative curved platform ends in description, supported by PlanIt Park embedded page data. Exact date not found. Search-indexed Attraction Source construction archive indicates installation by 30 March 2003, but page access was blocked (403/cache miss), so no construction date asserted. |
| Closure / relocation / rename | No supported permanent closure, relocation or former public name found in official page, local ride guides or historical searches. No such event invented. Forum suggestion that it was Chessington’s former Magic Carpet is unsupported and not adopted. |
| Additional specifications | No adequately supported installation speed, G-force, footprint, weight or drive power found. Current product catalog maxima/configuration values deliberately not copied to Quantum. Track length/gauge are not applicable to this flat ride. |
| Commons | Metadata verified; visual review blocked and import deferred to coordinator as requested. See handoff below. |

## Discovery / languages / access

Read French type article https://fr.wikipedia.org/wiki/Tapis_volant_(attraction), its English translation https://en.wikipedia.org/wiki/Ali_Baba_(ride), and Thorpe Park pages in German, Italian and French. English type article discusses a different single-arm fingerprint, so interlanguage equivalence was not taken as manufacturer proof. Dutch type translation https://nl.wikipedia.org/wiki/Vliegend_tapijt_(attractie) returned cache misses twice. Italian-language Quantum/Fabbri/tappeto-volante searches produced no additional installation evidence; Fabbri’s accessible English product/history pages were used directly. Local UK Theme Park Guide and PlanIt Park corroborated the ride; German Freizeitpark-Welt provided independent installation specs. Thorpe Park Mania opened but did not expose useful historical specifications. Total Thorpe Park URLs were inaccessible. Attraction Source construction archive was search-visible but full access blocked; retained as a follow-up, not applied evidence.

Access/reuse: targeted single-entity factual research, not a systematic database extraction. Coasterpedia and queue aggregators were discovery only. PlanIt Park public HTML embeds the same ride detail visible to visitors (retrieved to resolve its empty browser text rendering); no private API accessed. Its footer identifies CC BY-SA text. Only individual facts and newly written descriptions were retained. No third-party photos downloaded or reused outside the verified Commons candidate. No Nominatim requests.

## Image handoff

Candidate: https://commons.wikimedia.org/wiki/File:Thorpe_Park_Quantum1.jpg

Read-only OADB Commons inspection returned verified Jeremy Thompson attribution, CC BY 2.0 (`cc-by-2-0`), JPEG 2816×2112, 2,275,317 bytes, SHA-1 `2704c4526481c76cd49ddaa0bca6032f7e2a9638`. Description: Thorpe Park Quantum. Category https://commons.wikimedia.org/wiki/Category:Quantum_(ride) also contains an entrance photograph, a ride photograph and Geograph file 7403831. The File page would not render through web tooling, and in-app browser creation reported unavailable. Actual composition/date/subject fit is therefore not visually confirmed. Coordinator must view original before selection/import, then link returned image ID to `quantum-thorpe-park`. No asset path exists from this worker; no shared image record written.

## Validation and review

`pnpm check` passed: Astro 115 files, zero errors/warnings/hints; data validation passed with 6776 entries across 15 collections at check time. Harmless existing contributors glob warning appeared during content sync. `git diff --check` passed; new JSON contents were read back and reviewed (untracked additions are not shown by ordinary git diff). Dependencies resolve. Pre-existing and concurrent changes left intact. Active backlog contains only the image handoff, exact historical variant, and precise history follow-ups.
