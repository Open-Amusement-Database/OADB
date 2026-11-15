# ThunderVolt enrichment — 2026-11-15

## Changed paths
- src/content/rideModels/zamperla-lightning-launch.json
- src/content/rideModels/zamperla-lightning-launch-458.json
- src/content/rideModels/zamperla-lightning-launch-1074.json
- src/content/attractions/thundervolt-playland-vancouver.json
- .oadb-agent/research-notes/wikipedia-accelerator-70.md
- .oadb-agent/research-archive/wikipedia-installations/accelerator-70-report.md

New park-scoped record; no existing ThunderVolt/Senzafiato record found. Reuses park q3392121 and organizations intamin/zamperla. Shared park draft preserved. Shared Lightning Launch family and two catalog child models added with explicit follow-up ownership. Existing Zamperla organization reused; no organizations, parks, images or schema edited. No staging/commits.

## Evidence and outcomes
Current official PNE listing confirms operating inventory, public name, minimum height and drop. Zamperla installation reference https://www.zamperla.com/news/pne-lightning-launch confirms current Lightning Launch family, LSM propulsion, 380 m track, 18 m height, 72 km/h and theoretical 520 riders/hour. Operator’s 52-inch minimum takes precedence over manufacturer’s 120 cm listing; 132 cm stored as whole-centimetre approximation, corroborated by IAAPA https://iaapa.org/news-funworld/funworlds-2024-roundup-roller-coasters. Do not treat the published 1.3 g launch acceleration as maximum ride G-force.

Bellingham Herald https://www.bellinghamherald.com/entertainment/article290174584.html confirms public opening occurred on 6 July 2024. CityNews https://vancouver.citynews.ca/2024/07/05/pne-thundervolt-launch-day/ establishes media preview on 5 July. PNE naming release https://pne.ca/files/uploads/2023/11/Release-PNE-Names-New-Coaster.pdf establishes 22 November 2023 name and 2023 construction.

Italian opening-day reporting https://www.theparks.it/miragica-la-terra-dei-giganti-p1100/notizie/2009/04/apre-finalmente-miragica-n589/ confirms original Intamin Senzafiato operating on 3 April 2009. Owner interview https://www.theparks.it/miragica-la-terra-dei-giganti-p1100/notizie/2019/12/che-fine-ha-fatto-miragica-la-risposta-della-propr-n2465/ confirms closed by 2019. Original dates remain historical context in description rather than a misleading public opening event for the Vancouver installation. Precise final operating date in Italy not established. blooloop https://blooloop.com/theme-park/opinion/new-coasters-2024/ corroborates Intamin Accelerator origins and replacement by Zamperla LSM/trains. Historical hydraulic launch is not current propulsion.

Model classification: custom in a standardized family. Created zamperla-lightning-launch and linked ThunderVolt with customConfiguration: true. Primary manufacturer product page https://www.zamperla.com/product/lightning supplies separately illustrated 458 M and 1074 M catalog layouts; created child records for those two. ThunderVolt's reuse/rebuild evidence plus the manufacturer's explicit site-design description supports a bespoke installation, not merely a mismatch in track length. No installation-specific ThunderVolt child created. Existing Intamin Accelerator family remains historical only.

Top Thrill 2 handoff: reuse parent zamperla-lightning-launch; its installation page https://www.zamperla.com/news/lightning-launch-at-cedar-point explicitly uses that family and describes retained track and project-specific engineering. Its owner remains responsible for linking/classifying that attraction. Also inspected https://www.zamperla.com/product/lightning-triple-launch, which separately markets a Triple Launch family with 1043 M, 604 M and Double Heart layouts. No speculative parent-child relationship to that separately named family or child for the Cedar Point installation introduced here. Both PNE and Cedar Point installation references explicitly link the broad Lightning Launch family.


## Language and fallback coverage
Read English ThunderVolt and German Senzafiato Wikipedia; German links French, attempted French twice but cache miss. English has separate Wikidata identity; did not impose predecessor QID on Vancouver record. Italian primary-era enthusiast reporting checked; contemporary local Canadian reports and manufacturer checked. German 80 km/h/hydraulic figures describe the former configuration and are not used for current specifications. No invented park district; no named district found. No restricted database extraction: RCDB/Coasterpedia/CoasterBuzz search results were discovery only.

## Commons
Searches covered ThunderVolt, Senzafiato and Miragica. Category https://commons.wikimedia.org/wiki/Category:Senzafiato_(Miragica) contains historical imagery; no current ThunderVolt result found. Candidate https://commons.wikimedia.org/wiki/File:Senzafiato_(Miragica)_2010_01.jpg: discovery attribution Jeremy Thompson, 24 April 2010, original Miragica installation (Coasterpedia search). File/category fetch failed and direct page returned HTTP 403. No verified license/visual inspection; not approved for import. Alternative File:Senzafiato.jpg discovered but only 232×156, also inaccessible. All image handling left to coordinator as instructed.

## Checks
pnpm check passed: Astro 115 files, 0 errors/warnings/hints; data validation passed for 6713 entries across 15 collections. Log: /tmp/accelerator-70-check-final.log. Reviewed full new-record diff for identity, citations, units, historical/current distinctions and resolved references. git diff --check passed. The research directories are ignored by Git; coordinator should include these two exact Markdown paths explicitly if archiving them in the commit. Initial non-escalated write was denied by the filesystem sandbox; the explicit assigned-worktree write and checks succeeded through approved escalation. No auto-review rejection.

Follow-up model validation: pnpm check passed (115 Astro files, zero errors/warnings/hints; 6748 data entries across 15 collections). Log: /tmp/accelerator-70-model-check.log. Reviewed all three new model files and the attraction relationship. Scoped git diff --check passed. Repository-wide diff check also reported an unrelated concurrent trailing blank line in wikipedia-balloon-13.md, left untouched. No staging or commits.
