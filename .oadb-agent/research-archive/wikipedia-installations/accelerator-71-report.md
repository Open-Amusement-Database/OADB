# Skycar at Mysterious Island — 15 November 2026

## Exact changed paths
- src/content/attractions/skycar-mysterious-island.json
- .oadb-agent/research-notes/wikipedia-accelerator-71.md
- .oadb-agent/research-archive/wikipedia-installations/accelerator-71-report.md

New published ride; reuses mysterious-island-zhuhai and intamin. No shared park, organization, model, taxonomy, image or asset edits. No staging or commits.

## Evidence and outcomes
- Identity applied: Skycar / 云霄飞车 at Zhuhai, not an aircraft or similarly named transport ride. Manufacturer project https://www.intamin.com/project/skycar/ and Chinese historical account https://www.weather.com.cn/trip/jqpd/05/368127.shtml.
- Manufacturer/specifications applied: Intamin; 450 m, 34 m, 91 km/h, claimed 680 passengers/hour. Intamin HTML data-end-val counters read directly; text-only browser extraction misleadingly displays zero. China Weather independently supports speed, height and one vertical loop.
- Opening applied: December 2005, from German enthusiast chronology https://onride.de/viewtopic.php?t=20836; 2005 corroborated by https://www.coastergallery.com/CP/Top_Thrill_Dragster_10.html. Resort inauguration on 22 January 2006 is a different event.
- Current status applied: SBNO, supported by https://www.bannister.org/coasters/sbno.htm read directly via HTTP after browser 502. Local seller notices independently advertise suspension but are discovery only. No unsupported closure date, permanent retirement, removal or relocation asserted.
- Classification confirmed: hydraulic Accelerator Coaster family. No evidence of rebuilding or LSM conversion; Intamin’s modern navigation label alone is insufficient. Reuses the Desert Race owner’s newly available intamin-accelerator-coaster family; its source-bearing record was read and verified before final review.
- Train seating conflicting: local 20 versus German 16; withheld. Duration, admission restrictions and designer role not adequately corroborated for application.
- Official link applied as source: Intamin project. Current park ride page not found after local-name and oceanspring.com.cn searches.
- Wikipedia: English Accelerator Coaster and its German translation opened. German Skycar article was discoverable with full indexed text, but direct page requests failed/403. No other ride-specific major-language article found. The family article lists only English/German languages. German community source opened and used for date; Chinese historical/local searches covered identity, status and specifications.
- Commons search blocked: category https://commons.wikimedia.org/wiki/Category:Skycar_(Mysterious_Island), independently indexed as containing two files in https://commons.wikimedia.org/wiki/Category:Launched_roller_coasters and https://commons.wikimedia.org/wiki/Category:Roller_coasters_manufactured_by_Intamin. Category and API inaccessible; no exact File URL, creator, license or visual subject match verified. No import attempted; coordinator owns imports.

## Access/reuse decision
No systematic database extraction. RCDB search snippets and commercial travel listings were discovery leads only; not copied into the record. No RCDB page extraction or image reuse. Factual sources are the manufacturer, Chinese historical article and individual enthusiast publications. Commons requests read metadata only and failed; no media downloaded.

## Validation
pnpm check passed: Astro 115 files, 0 errors/warnings/hints; data validation 6,713 entries across 15 collections. Initial sandboxed attempts failed with EPERM on Astro generated files; authorized elevated rerun passed. git diff --check passed. Reviewed the full new-record diff with git diff --no-index against /dev/null, verifying park identity, references, source support and no unrelated writes. Research notes/archive paths are git-ignored; coordinator must force-add them if committing research files.
