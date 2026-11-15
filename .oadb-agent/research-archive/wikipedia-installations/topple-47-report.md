# Topple Tower at Marineland of Canada — research report

Checked 2026-11-15. Branch: codex/wikipedia-ride-installations. Worktree: /Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb.

## Exact files created

- src/content/attractions/topple-tower-marineland-of-canada.json
- src/content/organizations/whitewater-west.json
- .oadb-agent/research-notes/wikipedia-topple-47.md
- .oadb-agent/research-archive/wikipedia-installations/topple-47-report.md

The two .oadb-agent files are ignored by git. No park, model, taxonomy, image, schema or pre-existing attraction modified. A minimal WhiteWater organization and the ride theming relationship were added under the coordinator’s follow-up authorization. No staging or commits. Existing concurrent changes preserved.

## Coverage and decisions

| Lane | Outcome |
| --- | --- |
| Identity/park | Applied: new park-scoped Topple Tower, existing park q1043956; existing park draft flag retained. No supported named subarea found. |
| Manufacturer/model | Applied: HUSS Park Attractions and huss-topple-tower, model family classification. Walrus decoration does not establish a bespoke mechanical variant. |
| Announcement/opening | Applied: February 2006 announcement planned May 20, 2006; actual public opening 2007. Exact day not found. |
| Closure | Conflicting: EN/FR 2011, DE 2012; NL explicitly SBNO since 2012. Sourced candidates retained. Likely last operating versus first idle season, not conclusively proved. |
| Removal/current status | Applied: removed, documented by May 2019, with late-2018/early-2019 window explained. A 2022 firsthand report independently confirms replacement on the former site. |
| Relocation | Not found: no supported destination. Do not confuse Walygator-to-Vietnam relocation with this ride. Scrapping not asserted. |
| Specifications | Applied: one 40-seat gondola, claimed 565 riders/hour; structural heights described separately (82 ft including decoration, 70 ft central tower). Generic modern catalogue maxima not assigned. Height restrictions, cycle duration and measured throughput not found. |
| Other company roles | Applied: new whitewater-west organization, legal name WhiteWater West Industries Ltd., linked through companiesInvolved with role theming, limited to fabrication of the walrus decoration. HUSS remains the manufacturer. |
| Official links | Official HUSS family page included in sources. No verifiable installation-specific official park page found via marineland.ca/marinelandcanada.com searches; no attraction website field in live schema. |
| Images | No verified subject-specific Commons candidate found. No downloads/imports/shared image edits. See below. |

## WhiteWater follow-up

Re-searched all organization IDs, names, legal names and websites before editing: no equivalent WhiteWater record existed. Official privacy policy establishes legal name; official contact page establishes Canadian head office. Minimal company record added without speculative legal-incorporation history, parent or subsidiary relationships. Role evidence remains the contemporary Park World report already attached to the ride. No other attraction references changed.

- https://www.whitewaterwest.com/privacy/ — WhiteWater West Industries Ltd. identity.
- https://www.whitewaterwest.com/contact/ — head office at 180-6651 Fraserwood Pl., Richmond, BC, V6W 1J3, Canada.

## Sources reviewed

- https://parkworld-online.com/topple-tower/ — September 27, 2007 contemporary report, with owner/manufacturer quotations; opening, identity, HUSS, theming and installation figures.
- https://www.sportsmanagement.co.uk/Sports-news/latest/Topple-Tower-for-Marineland/13961 — February 17, 2006 announcement; full text retrieved with curl after browser cache miss. Proposed date kept distinct from actual opening.
- https://en.wikipedia.org/wiki/Topple_Tower
- https://fr.wikipedia.org/wiki/Topple_Tower
- https://de.wikipedia.org/wiki/Topple_Tower
- https://nl.wikipedia.org/wiki/Topple_Tower — all available language editions compared; dates preserved with their stated meanings.
- https://negative-g.com/marineland/2014/marineland-of-canada-2014-16.htm — firsthand May 21, 2014 idle-tower observation. Its incorrect Mack manufacture statement rejected.
- https://themeparkfreaks.eu/2018/08/djurs-sommerland-sloopt-attractie-ornen/ — August 21, 2018 report still describes idle Marineland tower; full text via curl. Credits Wikipedia among its sources, so not treated as wholly independent closure evidence.
- https://themeparkreview.com/forum/topic/46611-marineland-discussion-thread/page/4/ — May 21, 2019 removal report. Browser returned 403, ordinary HTTP retrieval successfully opened full text. Search also found off-season removal reports at https://themeparkreview.com/forum/topic/46121-extinct-theme-park-ride-types/page/3/ (discovery corroboration only).
- https://www.themeparkarchive.com/updates/we-return-to-marineland — September 18, 2022 firsthand visit, published October 11; new Star Shape on former tower location. Article consulted, not database extracted.
- https://www.hussrides.com/en/family-rides/topple-tower/ — official family source.
- https://onride.de/viewtopic.php?p=196568 — German enthusiast inventory consulted for historical SBNO lead. No serial-number field added from index data.

Inaccessible local corroboration: https://accessniagara.com/blog/2012/05/15/topple-tower-ride-at-marineland-wont-be-open-this-year/ and https://web.archive.org/web/20170815030001/http://www.niagarafallsreview.ca/2014/07/24/marineland-opens-up-about-kiska . Neither is presented as directly verified evidence.

## Commons search and provenance

Commons API searches: `Marineland Topple` (zero results), `Marineland` (first 100 broad results), and `"Topple Tower"` (eight results). Web Commons searches also checked. No suitable verified Marineland photograph found.

- https://commons.wikimedia.org/wiki/File:Toppletower.jpg — metadata establishes a 2005 scale model at the Euro Attractions Show, not the Canadian installation; rejected.
- https://commons.wikimedia.org/wiki/File:Toppel_Tower.jpg — metadata says generic Topple Tower, own work by Vanorsouw, August 6, 2012, CC BY-SA 3.0. Subject not visually verified; NOT recommended for import until coordinator establishes identity. File page unavailable in browser; metadata retrieved through Commons API.
- Other results explicitly identify Bellewaerde, Walygator or Dollywood, plus unrelated children's play equipment; rejected as wrong subject.

No image bytes downloaded and no importer called, honoring coordinator ownership and reported HTTP 429. No asset paths or new image IDs.

## Access/reuse

No systematic third-party database extraction. Coasterpedia search snippets were discovery leads only; its dates, serial number and images were not imported. Ordinary factual paraphrase from reporting and attributed Wikipedia comparisons; no copied prose. Commons metadata used only to screen image candidates. No Nominatim requests.

## Validation and review

WhiteWater follow-up validation passed: `pnpm check`, 115 Astro files with zero errors/warnings/hints; 6695 entries across 15 collections validated. Reviewed new organization and ride role; `git diff --check` passed. No staging or commits.


`pnpm check` passed: Astro 115 files, 0 errors/warnings/hints; data validation passed for 6684 entries across 15 collections. Initial sandboxed attempts failed on Astro cache writes; rerun with assigned-worktree access passed. Benign loader message notes empty contributors directory. Reviewed full new-file diff and ran `git diff --check` successfully. Existing model/park IDs resolve. Report/backlog contain remaining limitations; shared work and commit ownership remain with coordinator.
