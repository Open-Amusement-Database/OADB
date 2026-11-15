# SpeedMonster enrichment — 2026-11-15

## Exact changed files
- src/content/attractions/speed-monster-tusenfryd.json (new complete published record; no previous name/QID match)
- .oadb-agent/research-notes/wikipedia-accelerator-72.md
- .oadb-agent/research-archive/wikipedia-installations/accelerator-72-report.md

## Evidence and coverage
- https://www.tusenfryd.no/opplevelser/attraksjoner/speedmonster — current name, operating offering, Route 66, 140 cm minimum height, 90 km/h, three inversions. Operating is lifecycle status, not an assertion that the ride is open during winter.
- https://www.intamin.com/project/speed-monster/ — official project confirms manufacturer; raw HTML data-end-val counters (text-only browser shows zero before animation) give length 690 m, capacity 700/hour, speed 90 km/h, height 31 m. Current product navigation says LSM Launch Coaster; this alone is not conversion evidence.
- http://www.coastersandmore.de/rides/speedmonster/speedmonster.shtml — detailed reporting/interview with technical director Bjorn Havard Solli, read successfully over HTTP after HTTPS certificate failure. Supports Accelerator classification, hydraulic launch, 23 April 2006 public opening, foundation work late summer 2005, erection from late October and completion early December, train configuration, terrain and elements. Primary interview portions substantiate the historical/technical account. No copying of prose.
- Height differences documented in source description: report gives 30 m track height and 40 m above entrance; manufacturer 31 m selected. G-force left unstructured because report gives 4.5 g while Wikipedia gives 4 g. Exact launch duration omitted because current park rounds to 2 seconds while historical sources vary (2.2/2.5). No unsupported closure, relocation or rebuild asserted.
- Existing park q2581206 and manufacturer intamin reused; park draft flag remains unchanged. Shared entities untouched. Reused the concurrently supplied intamin-accelerator-coaster family after reading its source record; no invented installation variant.

## Supported company-role follow-up
Re-read and reused concurrently created organizations ingenieurbuero-stengel and ride-construction-service-worldwide without editing either shared record. Added Stengel as designer with the narrow Norwegian Loop engineering-refinement role and RCS as builder for two-week steel erection in 2005. The opened Coastersandmore account explicitly distinguishes Intamin’s initial element design, Stengel’s refinement and RCS assembly. Expanded the source description and removed the resolved company-dependency backlog. Exact changed-file set remains the same three files above.

## Discovery paths checked
All linked language editions inspected: https://en.wikipedia.org/wiki/SpeedMonster ; https://de.wikipedia.org/wiki/Speed_Monster ; https://no.wikipedia.org/wiki/SpeedMonster ; https://fr.wikipedia.org/wiki/Speed_Monster ; https://nl.wikipedia.org/wiki/Speed_Monster . German article led to manufacturer project and detailed German enthusiast/technical report. Norwegian searches found contemporary Aftenposten and Hytteavisen reporting; Hytteavisen fetch failed, so not relied upon. Wikipedia supplied leads rather than unsupported current claims. Commons category identifies Q1478147. No systematic proprietary database extraction; RCDB snippets were discovery-only and no RCDB facts were copied. No Nominatim calls.

## Commons handoff
- https://commons.wikimedia.org/wiki/File:Speedmonster1.JPG — Kjetil Bjørnsrud, own work, 30 June 2006, 1600×1200 JPEG, 1.37 MB, CC BY-SA 3.0 (also GFDL). Subject metadata identifies SpeedMonster; launch-track composition is indicated by its use in launch-track articles. Preferred ride-specific candidate; visual confirmation still required.
- https://commons.wikimedia.org/wiki/File:Tusenfryd_(1).jpg — Eirik Yven, Flickr source https://www.flickr.com/photos/25229032@N08/3867948058 , 29 June 2009, 2411×1611 JPEG, 1.58 MB, CC BY-SA 2.0, Flickr license reviewed 3 February 2010. Commons structured depicts = Speed Monster; likely broader park context, visual confirmation required.
No downloads, imports, shared image edits or image IDs. Coordinator owns verification/import due service HTTP 429.

## Validation
pnpm check passed: Astro checked 115 files with 0 errors, warnings or hints; data validation passed for 6712 entries across 15 collections. Initial sandboxed run failed only on generated-cache write permissions; rerun with authorized worktree access passed. Reviewed complete new-record diff, model relationship and all three owned files for whitespace (no errors). Research files are under ignored .oadb-agent and require coordinator force-add if committing them. No staging or commits.

Follow-up pnpm check passed after company-role additions: 115 files, 0 errors/warnings/hints; data validation passed for 6750 entries across 15 collections. Reviewed the new company roles, source description and resolved notes; whitespace check passed. No staging or commits.
