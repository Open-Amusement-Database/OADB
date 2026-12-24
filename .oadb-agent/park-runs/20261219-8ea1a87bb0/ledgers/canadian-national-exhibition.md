# Canadian National Exhibition (`canadian-national-exhibition`)

## Research checklist

### Park research
- [x] `park` Review park facts, history and related records
- [x] `roster` Reconcile current and former attractions with independent sources
- [x] `images` Review Commons candidates and historical placements
- [x] `publication` Decide publication and document holds
- [x] `backlog` Reconcile outstanding leads and research notes
- [x] `identity` Resolve park identity and duplicates
- [x] `status` Verify operating status
- [x] `disposition` Check for permanent closure or a primarily water park

### Relocations
- [x] `attractions/cedar-point-broadway-trip` Wizard’s Cavern

### Rides
- [x] `attractions/cne-alpine-way` Alpine Way
- [x] `attractions/cne-bandshell` CNE Bandshell
- [x] `attractions/cne-exhibition-flyer` Exhibition Flyer
- [x] `attractions/cne-flyer` Flyer
- [x] `attractions/cne-great-roller-boller-coaster` Great Roller Boller Coaster
- [x] `attractions/cne-royal-ascot-racer` Royal Ascot Racer
- [x] `attractions/cne-royal-gorge-scenic-railway` Royal Gorge Scenic Railway
- [x] `attractions/cne-scadding-cabin` Scadding Cabin
- [x] `attractions/cne-scenic-auto-dip` Scenic Auto-Dip
- [x] `attractions/cne-sky-ride` Sky Ride
- [x] `attractions/cne-switchback-scenic-railway` Switchback Scenic Railway
- [x] `attractions/cne-wild-mouse` Wild Mouse

## Findings

Checked 2026-12-23 for the Canada queue (`Review all parks in Canada`, base commit `d12a832ad2c6421fb850cbc990fd52c2575225aa`).

### Disposition and duplicate check

- **Full audit (not deferred):**
  - Not `historical`: live official site https://www.theex.com/ and the 2026 programming PDF confirm active operations through the 147th edition (August 21 to September 7, 2026) and announce the 148th edition for August 20 to September 6, 2027.
  - Not `waterparks`: annual general exhibition and agricultural fair featuring dry midway rides, live music, exhibits, agricultural displays, and the Canadian International Air Show; no water park.
  - Retained `status: "operating"` and `seasonal: true` because the CNE runs as an 18-day annual late-summer fair leading up to and including Labour Day, matching OADB's seasonal-event rule.
- **Duplicates and merges (`merges: []`):** Checked all 37 `CA` park entries in `run.json` and `src/content/parks/`. Nearby Toronto parks (`q5062718` Centreville, `q14875374` and `q935388` Ontario Place, `q129408737` Scarboro Beach, `q3503945` Sunnyside) are distinct venues. No duplicate park record exists.

### Publication decision

Published (`draft: false`) `parks/canadian-national-exhibition`, 8 new organizations, 3 park regions, 1 annual event, and all 12 new attraction records (3 operating seasonal, 9 removed historical). All publishability criteria pass:
- **Identity and status:** Unambiguously identified (`Q857399`), distinct from Exhibition Place year-round grounds (`Q1383752`) and neighboring Toronto parks.
- **Geography:** Postal address (`210 Princes' Blvd, Toronto, ON M6K 3C3, CA`), verified point inside OSM `way/4164234` (`43.6335207, -79.4177242`), `America/Toronto` timezone, and `administrativeHierarchy` (`[2: Canada, 4: Ontario, 6: Toronto]`, ODbL). First-level boundary mapping `CA: 4` was already configured in `src/lib/entity-display.ts`.
- **Research coverage:** Every applicable park lane, roster reconciliation, Commons image review, and backlog reconciliation was completed.
- **Evidence and integrity:** Sources attached to records; all references resolve; zero `openQuestions` on the park record.
- **Nonblocking limitations:** Official 2026 final attendance release is not yet published (CEO estimated roughly 6 percent down); exact dates/provenance for several historical travelling/early coasters and Sky Ride serial/builder split remain open in `.oadb-agent/research-notes/canadian-national-exhibition.md`; `cne-sky-ride` and `cne-alpine-way` lack eligible Commons photos.

### Park facts, governance, and related records

Record-level sources in `src/content/parks/canadian-national-exhibition.json` support all applied lanes (official `theex.com` pages and 2023/2024/2025/2026 PDFs, `explace.on.ca`, `namidway.com`, `cneheritage.com`, `torontojourney416.com`, `carnivalwarehouse.com`, OSM `way/4164234` and relations `1428125`, `68841`, `324211`, Wikidata `Q857399`, and English Wikipedia).
- **Area and attendance:** 79.72 ha (197 acres per CarnivalWarehouse Nov 7, 2025 quoting CEO Mark Holland; older releases cite 192 acres, and Wikipedia cites 260 acres including temporary parking). Reported attendance: 2015 = 1,601,000; 2019 = 1,460,000; 2022 = 1,560,000; 2023 = 1,604,000; 2024 = 1,490,000; 2025 = 1,420,000 (verified directly from official 2025 CNE PDF, resolving CarnivalWarehouse's typo).
- **Governance:** Created `canadian-national-exhibition-association` (owner/presenter; independent since 2013-04-01), `city-of-toronto` (landowner of Exhibition Place), `board-of-governors-of-exhibition-place` (operator 1983 to 2013-03-31), `conklin-shows` (midway operator 1937 to 2004), `north-american-midway-entertainment` (midway operator since 2004-10-13), `joe-mckee`, `breco-ropeways`, and `bridge-and-tank-company-of-canada`. Reused `od-hopkins-associates`, `tm-harton-company`, and `la-thompson-scenic-railway-company`.
- **Regions and event:** Created `parkRegions/cne-midway`, `parkRegions/cne-kiddie-midway`, `parkRegions/cne-kids-world`, and `events/canadian-international-air-show` (2025 and 2026 runs, 1949 debut).
- **1903 vs. 1912 rename:** Recorded as `dateCandidates` on the park record (contemporary *Globe* report cited by Wikipedia vs. Exhibition Place Facts & Figures).
- **Legacy source:** Removed uncorroborated `rcdb.com/5315.htm` from the park record after replacing it with primary and archival sources.

### Roster reconciliation, exclusions, and transfers

- **Included permanent and fixed-foundation installations (12):** `cne-sky-ride` (operating seasonal, O.D. Hopkins Sky Ride on permanent 2012 Exhibition Place concrete foundations, operated by NAME), `cne-bandshell` (operating seasonal, 1936), `cne-scadding-cabin` (operating seasonal, relocated 1879), and 9 removed historical coasters/rides (`cne-flyer`, `cne-alpine-way`, `cne-switchback-scenic-railway`, `cne-scenic-auto-dip`, `cne-great-roller-boller-coaster`, `cne-royal-gorge-scenic-railway`, `cne-royal-ascot-racer`, `cne-exhibition-flyer`, `cne-wild-mouse`). Full sources, dates, and credit caveats live on each record.
- **Excluded travelling carnival rides:** Approximately 60 rotating travelling midway rides assembled by NAME for the 18-day fair (documented in `Midwayguidelines.pdf` and CarnivalWarehouse Nov 2025/Nov 2026, including SuperWheel, Polar Express, Super Miami, Downdraft, Crazy Mouse, Blitzer, Dragon, Wackey Worm, Mega Drop, and Niagara Falls Flume) are excluded from being added as permanent park attractions, consistent with OADB's fairground precedent (`state-fair-of-texas-midway`, `washington-state-fair-puyallup`, `ohio-expo-center-state-fair`, `saginaw-county-fairgrounds-chesaning`, `thomas-county-fairgrounds-colby`).
- **Cross-park relocations and mentions:**
  - `attractions/cedar-point-broadway-trip` (`Wizard's Cavern`): Reviewed existing 1972 CNE history event (`Love Bugs`); retained unchanged and logged CEC's 1974? to 1977? range in research notes.
  - `attractions/williams-grove-allotria` (`Allotria`): Reviewed existing 1959 and 1960 CNE prose references; left unchanged.
  - `attractions/sfga-jumbo-jet` (`Jumbo Jet`): Left unchanged at `q1064760`. Not linked to `canadian-national-exhibition` as final park because Conklin Shows took it to Amigoland in France (1989), which has no OADB park record yet. Updated its row in `.oadb-agent/reports/unmatched-rides/united-states.md`.

### Commons image review

Imported 7 eligible images via `pnpm image:commons -- --apply` and visually inspected every local file:
- `d82fa2bf-9a22-4f29-bf58-9380b15676af` (`public/uploads/d82fa2bf-9a22-4f29-bf58-9380b15676af.jpg`, CC BY-SA 3.0, [File:Canadian National Exhibition 2012.jpg](https://commons.wikimedia.org/wiki/File:Canadian_National_Exhibition_2012.jpg)): Daylight panorama over the midway toward Enercare Centre and CN Tower; set as park `primaryImageId` and `suitableHeroImage: true`.
- `2229d5b3-9217-44db-b420-bc72bbe19bbe` (`public/uploads/2229d5b3-9217-44db-b420-bc72bbe19bbe.jpg`, CC BY-SA 4.0, [File:2020-09-12 Princes Gates 001.jpg](https://commons.wikimedia.org/wiki/File:2020-09-12_Princes_Gates_001.jpg)): Clear front view of the inscribed Princes' Gates; added to park `imageIds` (`suitableHeroImage: true`).
- `e01a4b78-5ec0-4350-91b5-4713dca79454` (`public/uploads/e01a4b78-5ec0-4350-91b5-4713dca79454.jpg`, CC BY-SA 2.0, [File:Canadian National Exhibition at night, 2008.jpg](https://commons.wikimedia.org/wiki/File:Canadian_National_Exhibition_at_night,_2008.jpg)): Night midway view from Ferris wheel gondola; added to park `imageIds`.
- `fe355d54-1a97-4f6f-9c45-cbf9fe97f37d` (`public/uploads/fe355d54-1a97-4f6f-9c45-cbf9fe97f37d.jpg`, CC BY-SA 4.0, [File:CNEFlyerExStadium1985.jpg](https://commons.wikimedia.org/wiki/File:CNEFlyerExStadium1985.jpg)): 1985 historical view of The Flyer and Exhibition Stadium; `cne-flyer` `primaryImageId`.
- `c4f0d502-09e2-4c8c-8750-39c0cc93e4c0` (`public/uploads/c4f0d502-09e2-4c8c-8750-39c0cc93e4c0.jpg`, CC BY-SA 3.0, [File:Scadding Cabin 01.JPG](https://commons.wikimedia.org/wiki/File:Scadding_Cabin_01.JPG)): Front elevation of Scadding Cabin with legible CNE plaque; `cne-scadding-cabin` `primaryImageId`.
- `5bdd01ba-1c5f-400d-bd80-25e2f9491f50` (`public/uploads/5bdd01ba-1c5f-400d-bd80-25e2f9491f50.jpg`, CC BY-SA 4.0, [File:CNE Bandshell with audience, 2026.jpg](https://commons.wikimedia.org/wiki/File:CNE_Bandshell_with_audience,_2026.jpg)): Live 2026 evening concert at Bell Soundstage; `cne-bandshell` `primaryImageId`.
- `8995462c-2fe1-4ec0-aa40-4085d667babd` (`public/uploads/8995462c-2fe1-4ec0-aa40-4085d667babd.jpg`, CC BY 2.0, [File:Toronto bandshell.jpg](https://commons.wikimedia.org/wiki/File:Toronto_bandshell.jpg)): Unobstructed daylight exterior of the Bandshell; added to `cne-bandshell` `imageIds`.

Rejected/unavailable Commons candidates: `File:Scadding Cabin - CNE Grounds, Toronto (September 1 2005).jpg` (missing creator metadata), `File:CNE Bandshell 1952.jpg` (incomplete license metadata), `File:Canadian National Exhibition logo.svg` (trademarked logo), and Archives of Ontario `OGL-ON` items (license not supported by `image:commons`). No eligible Commons photo was found for `cne-sky-ride` or `cne-alpine-way`.

### Backlog reconciliation

- Created `.oadb-agent/research-notes/canadian-national-exhibition.md` with open follow-ups (official 2026 attendance, historical Conklin coaster verification, uncertain early dates/identities, Sky Ride serial/height reconciliation, missing Sky Ride/Alpine Way images, and potential Exhibition Place destination entity).
- Updated the `sfga-jumbo-jet` row in `.oadb-agent/reports/unmatched-rides/united-states.md` with the Conklin Shows (1982 CNE) to Amigoland (France) evidence.
- Verified `.oadb-agent/reports/unmatched-rides/canada.md` contains no CNE rows.

### Checks

- `pnpm check` passed via `pnpm research:finish` (and run beforehand).
- All authored text in created/edited records, notes, and this ledger uses no em dashes (only script-emitted `sources[0].name` labels in `src/content/images/*.json` generated by `image:commons` retain their template formatting).
- `status.txt` kept single-line and unstaged.

## Assignment summary

Assignment base `d12a832ad2c6421fb850cbc990fd52c2575225aa`.
Attractions at this park: 12 (3 operating, 9 removed). Transfers to other parks: 1.
- `.oadb-agent/reports/unmatched-rides` — 0 added, 1 modified, 0 deleted
- `.oadb-agent/research-notes` — 1 added, 0 modified, 0 deleted
- `public/uploads` — 7 added, 0 modified, 0 deleted
- `src/content/attractions` — 12 added, 0 modified, 0 deleted
- `src/content/events` — 1 added, 0 modified, 0 deleted
- `src/content/images` — 7 added, 0 modified, 0 deleted
- `src/content/organizations` — 8 added, 0 modified, 0 deleted
- `src/content/parkRegions` — 3 added, 0 modified, 0 deleted
- `src/content/parks` — 0 added, 1 modified, 0 deleted

`pnpm check` passed.
