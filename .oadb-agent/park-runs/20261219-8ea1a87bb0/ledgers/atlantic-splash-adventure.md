# Atlantic Splash Adventure (`atlantic-splash-adventure`)

Full audit of starting record `parks/atlantic-splash-adventure` (`src/content/parks/atlantic-splash-adventure.json`), audited 2026-12-19 under the instruction "Review all parks in Canada".

## Executive summary

Atlantic Splash Adventure (`1200 Lucasville Road, Hammonds Plains, Nova Scotia B4B 1P7, Canada`, formerly **Atlantic Playland**, 1981 to 2018; site formerly **Atlantic Speedway**, 1970 to 1980) is an actively operating seasonal amusement and water park owned and operated by **Santa's Village Inc.** (acquired December 2017). The park completed its 2026 operating season on October 31, 2026, is closed for its normal winter off-season, advertises reopening in June 2027, and sells 2027 season passes through December 31, 2026.

- **Deferral decision:** Continue to full audit (do NOT defer to `historical` or `waterparks`).
  - Not `historical`: live official website (`https://splashadventure.ca/`, modified 2026-10-05), Rides & Slides (`modified 2026-06-27`), and Day Passes (`modified 2026-09-10`) confirm 2026 seasonal operations (June 13 to August 30 full park; weekends September 5 to October 31 dry park including Spooktacular Splash), regular winter off-season closure, and active 2027 pass sales.
  - Not `waterparks`: the operator never brands the whole venue as a water park. It markets "Nova Scotia's exciting summer fun location - with rides, slides, and more" with "Ride & Slide Passes", treats the slides as an internal sub-area ("the new waterpark area" on `park-opening`, "the water park" on `dining-refreshments` and `employment`, "rides only - waterpark closed" on `faqs`), runs dry rides alone on September and October weekends, added three dry rides in 2024 to 2025, and in its December 2, 2025 Halifax Regional Municipality (HRM) planning application explicitly calls the venue "a theme park known as 'Atlantic Splash Adventure'" and "the amusement park known as Atlantic Splash Adventure".
- **Duplicates and merges (`merges: []`):** Checked all 37 Canadian parks in `src/content/parks/` and all `Playland` / `Splash Adventure` park records. No duplicate exists.
- **Prior notes and backlog reconciliation:** Searched `.oadb-agent/reports/unmatched-rides/canada.md`, `.oadb-agent/research-notes/`, `.oadb-agent/research/excluded-venues/`, and prior run ledgers for `atlantic-splash-adventure`, `Atlantic Splash Adventure`, `Atlantic Playland`, `Hammonds Plains`, and `Lucasville`. No prior items existed. Unresolved follow-up leads from this audit are recorded in `.oadb-agent/research-notes/atlantic-splash-adventure.md`.
- **Publication decision:** Published (`draft: false`) `parks/atlantic-splash-adventure`, `organizations/santas-village-inc-canada`, 3 new ride models, `parkRegions/atlantic-splash-adventure-kiddie-land`, all 37 reconciled current and former attractions, 1 annual event (`asa-spooktacular-splash`), 4 restaurants, and 2 shops. Also added `CA: 4` to `firstLevelAdminLevelByCountry` in `src/lib/entity-display.ts` and updated `src/lib/entity-display.test.ts`.

## Research checklist

### Park research
- [x] Identity resolved: Atlantic Splash Adventure (formerly Atlantic Playland, 1981 to 2018; site formerly Atlantic Speedway, 1970 to 1980). No duplicate OADB park record exists (`merges: []`).
- [x] Operating status verified: operating seasonally (2026 full park June 13 to August 30; dry park weekends September 5 to October 31 including Spooktacular Splash; closed for regular winter off-season, reopening June 2027; 2027 season passes on sale).
- [x] Deferral decision: continue to full audit (neither `historical` nor `waterparks` applies).
- [x] Add Canadian first-level boundary mapping (`CA: 4`) in `src/lib/entity-display.ts` and update unit tests (`entity-display.test.ts`: 59/59 passed).
- [x] Import 4 verified Wikimedia Commons CC BY 2.0 photos (`e7ef1c21-65a6-4ca0-a22a-7ca21fd572e0`, `c563820d-d383-4525-b50b-6aaa4f0f403b`, `1686e60c-2974-4fa8-8fa4-be6e4ce5475c`, `eb996ba4-9568-4a8a-8dd8-a3181a39f6ef`).
- [x] Verify postal address, coordinates (`44.7418824, -63.7457851`), timezone (`America/Halifax`), and OSM `administrativeHierarchy`.
- [x] Record operating/owning organization `organizations/santas-village-inc-canada` (`draft: false`, disambiguated from Jefferson, NH `organizations/santas-village-inc`).
- [x] Reconcile chronological park `history` (1981 to 2026), `areaHectares` (`10.12`), and attendance gap (`notFound`).
- [x] Verify official website (`https://splashadventure.ca/`) and social accounts (Facebook, Instagram `@atlanticsplashadventurehfx`, X `@SplashAtlantic`).
- [x] Create former park region `parkRegions/atlantic-splash-adventure-kiddie-land` (`draft: false`, slug `atlantic-splash-adventure-kiddie-land`) and document excluded area candidates.
- [x] Create annual event `events/asa-spooktacular-splash`, 4 restaurants (`asa-captains-grill`, `asa-sandbar-beer-garden`, `asa-little-red-snack-shack`, `asa-tiki-treats`), and 2 shops (`asa-tiki-hut`, `asa-treasure-chest`).
- [x] Enrich and publish `parks/atlantic-splash-adventure` (`draft: false`).

### Rides
- [x] `attractions/gillians-wonderland-runaway-train` (Runaway Mine Train, defunct)
- [x] `attractions/asa-fly-fishin` (Fly Fishin' Flying Scooter, operating)
- [x] `attractions/asa-adventure-galley` (Adventure Galley Swinging Ship, operating)
- [x] `attractions/asa-shark-party` (Shark Party Mini Breakdance, operating)
- [x] `attractions/asa-classic-carousel` (Classic Carousel, operating)
- [x] `attractions/asa-bumper-boats` (Bumper Boats, operating)
- [x] `attractions/asa-little-splash-boats` (Little Splash Boats, operating)
- [x] `attractions/asa-mariner-speedway` (Mariner Speedway Go-Karts, operating)
- [x] `attractions/asa-mini-mariner-speedway` (Mini Mariner Speedway Kiddie Go Karts, operating)
- [x] `attractions/asa-bowl-of-fundy` (Bowl of Fundy, operating)
- [x] `attractions/asa-puffin-plunge` (Puffin Plunge, operating)
- [x] `attractions/asa-lobster-lure` (Lobster Lure, operating)
- [x] `attractions/asa-bluenose-blaster` (Bluenose Blaster, operating)
- [x] `attractions/asa-cabot-trail-twister` (Cabot Trail Twister, operating)
- [x] `attractions/asa-halfpipe-harbour` (Halfpipe Harbour, operating)
- [x] `attractions/asa-skyline-soaker` (Skyline Soaker, operating)
- [x] `attractions/asa-whale-tail-twister` (Whale Tail Twister, operating)
- [x] `attractions/asa-kiddie-pool` (Kiddie Pool, operating)
- [x] `attractions/asa-sandcastle-siege-laser-tag` (Sandcastle Siege Indoor Laser Tag, operating)
- [x] `attractions/asa-bullseye-bay-archery` (Bullseye Bay Archery, operating)
- [x] `attractions/asa-mini-golf` (Mini Golf, operating)
- [x] `attractions/asa-mining-sluice` (Mining Sluice, operating)
- [x] `attractions/asa-rockin-roller-coaster` (Rockin' Roller Coaster, removed)
- [x] `attractions/asa-big-ellie` (Big Ellie, removed)
- [x] `attractions/asa-tilt-a-whirl` (Tilt-A-Whirl, removed)
- [x] `attractions/asa-wave-crash-bumper-cars` (Wave Crash Bumper Cars, removed)
- [x] `attractions/asa-haunted-house` (Haunted House, removed)
- [x] `attractions/asa-gravity-house` (Gravity House, removed)
- [x] `attractions/asa-wax-museum` (Wax Museum, removed)
- [x] `attractions/asa-playland-express` (Playland Express, removed)
- [x] `attractions/asa-caterpillar-train` (Caterpillar Train, removed)
- [x] `attractions/asa-truck-stop-ride` (Truck Stop Ride, removed)
- [x] `attractions/asa-kiddie-carousel` (Kiddie Carousel, removed)
- [x] `attractions/asa-monkey-jungle` (Monkey Jungle, removed)
- [x] `attractions/asa-bounce-house` (Bounce House, removed)
- [x] `attractions/asa-batting-cages` (Batting Cages, removed)
- [x] `attractions/asa-rc-car-racing` (RC Car Racing, removed)

### Relocations
- [x] Reconcile `Runaway Mine Train` transfer from Gillian's Wonderland Pier (`q5562315`) and attach 2019 construction photo (`eb996ba4-9568-4a8a-8dd8-a3181a39f6ef`).
- [x] Document reported prior Ontario park for `Rockin' Roller Coaster` (unresolved in research notes).
- [x] Document disposal/relocation gaps for removed Atlantic Playland / ASA rides (in research notes).

### Final checks
- [x] Run `pnpm vitest run src/lib/entity-display.test.ts` (59/59 passed).
- [x] Write open leads to `.oadb-agent/research-notes/atlantic-splash-adventure.md`.
- [x] Run `pnpm check` and verify 0 errors (`astro check`: 258 files, 0 errors, 0 warnings, 0 hints; `pnpm validate:data`: 52,660 entries across 15 collections).
- [x] Confirm no em dashes introduced in new prose (only 4 script-emitted Wikimedia Commons image source labels and 2 carried-over source labels in `gillians-wonderland-runaway-train.json` retained verbatim).
- [x] Finalize this ledger and write `.oadb-agent/park-runs/20261219-8ea1a87bb0/results/atlantic-splash-adventure.json`.
- [x] Stage exact changes, verify `git diff --cached --check`, and commit locally on parent `2123734aa6e9a521f83316821f2fdba47bbe4056`.

## Park audit lanes (checked 2026-12-19)

| Lane | Outcome | Value / finding | Primary evidence |
| --- | --- | --- | --- |
| Identity & aliases | `applied` | `Atlantic Splash Adventure`; former name `Atlantic Playland` (1981 to 2018-04); predecessor site `Atlantic Speedway` (1970 to 1980). No Wikidata item exists (`notFound`). | `https://splashadventure.ca/`, `https://www.hammondsplainshistoricalsociety.ca/wp-content/uploads/2023/08/Looking-Back-at-the-Thrills-Spills-of-Atlantic-Speedway-12-3.pdf`, `https://halifaxchamber.com/wp-content/uploads/2024/12/BV-March-2019.pdf#page=6`, `https://www.thestar.com/halifax/halifax-s-only-water-park-is-finally-opening-its-six-new-slides/article_7346a845-f685-5c83-b8e3-6ec7b72ce4df.html` |
| Operating status | `confirmed` | `operating` (seasonal omitted per rule against regular winter off-season). 2026 season ran June 13 to Oct 31; reopening June 2027. | `https://splashadventure.ca/`, `https://splashadventure.ca/attractions/rides-slides/`, `https://splashadventure.ca/admission/day-passes-and-cabanas/` |
| Postal address | `applied` | `1200 Lucasville Road, Hammonds Plains, Nova Scotia B4B 1P7, CA` (note: Contact Us lists `Lucasville, Halifax`; Privacy Policy and OSM list `Hammonds Plains`). | `https://splashadventure.ca/privacy-policy/`, `https://splashadventure.ca/contact-us/`, `https://www.openstreetmap.org/way/71616367` |
| Coordinates & timezone | `applied` | `44.7418824, -63.7457851` (centroid inside OSM `way/71616367`, `tourism=theme_park`, 9.93 ha polygon); `America/Halifax`. | `https://www.openstreetmap.org/way/71616367` (Nominatim single lookup + OSM API, ODbL) |
| OSM hierarchy | `applied` | Level 2 `Canada` (`1428125`), level 4 `Nova Scotia` (`390558`, `ISO3166-2=CA-NS`, `name:en=Nova Scotia`), level 5 `Halifax County` (`1339657`), level 6 `Halifax Regional Municipality` (`9344588`), level 8 `Lucasville` (`9158831`, confirmed containing centroid; `9130589` Hammonds Plains excluded after containment check). Added `CA: 4` to `firstLevelAdminLevelByCountry`. | OSM API relations `1428125`, `390558`, `1339657`, `9344588`, `9158831` |
| Official website & socials | `applied` | `https://splashadventure.ca/`; Facebook `atlanticsplashadventure`, Instagram `atlanticsplashadventurehfx` (homepage feed), X `SplashAtlantic` (JSON-LD `sameAs`). | `https://splashadventure.ca/` |
| Operator & owner | `applied` | `organizations/santas-village-inc-canada` (HQ `1624 Golden Beach Road, Bracebridge, ON P1L 1W8`), effective from `2017-12`; `-canada` suffix disambiguates it from the existing Jefferson, NH `organizations/santas-village-inc`. Ultimate ownership link (`SVL Holdings Inc.` / Dunkley) and April 8, 2025 NS *Royal Gazette* business-name revocations recorded in research notes. | `https://splashadventure.ca/terms-conditions/`, `https://splashadventure.ca/privacy-policy/`, `https://www.halifax.ca/sites/default/files/documents/business/planning-development/applications/2023-01906_20251202resubmission-atlanticsplashda_application_redacted.pdf`, `https://www.santasvillage.ca/privacy-policy/`, `https://www.pas.gov.on.ca/Home/AgencyBios/392` |
| Park history | `applied` | 8 chronological events: 1981 (opens as Atlantic Playland), 2009 (Lalainya Biasotti owner), 2017-12 (acquired by Santa's Village Inc.), 2018-04 (rebranded Atlantic Splash Adventure), 2019-06 (6 Fibrart waterslides open), 2024 (Runaway Mine Train, Adventure Galley, Shark Party open), 2025 (Fly Fishin' opens; Kiddie Land redeveloped), 2026 (Runaway Mine Train retired). | HPHS Essay #12, HRM Case 17361 staff report & minutes, Toronto Star 2019-06-19, HRM Case 2023-01906, official park maps 2018 to 2026 |
| Area | `applied` | `10.12` hectares (PID 40203648 per Dec 2, 2025 HRM DA resubmission; consistent with ~25 acres / 10 ha in 2015 report and 9.93 ha OSM polygon). | `https://www.halifax.ca/sites/default/files/documents/business/planning-development/applications/2023-01906_20251202resubmission-atlanticsplashda_application_redacted.pdf` |
| Annual attendance | `notFound` | No published attendance figures located in official sources, HRM planning documents, or news coverage. | Searched official site, HRM filings, Toronto Star, Halifax Chamber |
| Park regions | `applied` | Created `parkRegions/atlantic-splash-adventure-kiddie-land` (`status: "former"`, slug `atlantic-splash-adventure-kiddie-land`, enclosing 5 former kiddie rides/activities). Excluded unnamed `Waterslides` area (no distinct branded waterpark name on maps; documented rather than creating a synthetic waterparks entry), `Celebration Cove`, and `Serenity Cove` (rental/picnic coves). | Official park maps 2018 to 2026, `https://splashadventure.ca/park-opening/` |
| Events, dining & shops | `applied` | Event `asa-spooktacular-splash` (annual, Halloween, confirmed 2026 edition); restaurants `asa-captains-grill` (ex-Carousel Cafe), `asa-sandbar-beer-garden` (ex-Splash Beer Garden), `asa-little-red-snack-shack`, `asa-tiki-treats`; shops `asa-tiki-hut`, `asa-treasure-chest`. Minor amenity labels omitted (`Arcade`, `Kiddie Skills Games`, `Candy Cove`, `Pro Shop`). | `https://splashadventure.ca/`, `https://splashadventure.ca/plan-your-visit/dining-refreshments/`, `https://splashadventure.ca/health-safety-measures/before-you-arrive/`, official maps 2021 to 2026 |
| Commons images | `applied` | Reviewed all 7 files in `Category:Atlantic Splash Adventure` (all CC BY 2.0 by Paulo O, 2019-07-11). Imported 4; excluded 3 (see image table below). | Wikimedia Commons API + `pnpm image:commons --apply` |

## New related records created

- Organization: `organizations/santas-village-inc-canada` (`draft: false`; disambiguated from Jefferson, NH `organizations/santas-village-inc`)
- Ride models: `rideModels/l-and-t-systems-compact-coaster`, `rideModels/sbf-visa-mini-break-dance`, `rideModels/sbf-visa-pirate-ships` (all `draft: false`)
- Park region: `parkRegions/atlantic-splash-adventure-kiddie-land` (`draft: false`, slug changed from colliding `kiddie-land` to `atlantic-splash-adventure-kiddie-land`)
- Event: `events/asa-spooktacular-splash` (`draft: false`)
- Restaurants: `restaurants/asa-captains-grill`, `restaurants/asa-sandbar-beer-garden`, `restaurants/asa-little-red-snack-shack`, `restaurants/asa-tiki-treats` (all `draft: false`)
- Shops: `shops/asa-tiki-hut`, `shops/asa-treasure-chest` (all `draft: false`)

## Attraction inventory coverage (37 total, all `draft: false`)

| ID | Name | Status | Type | Manufacturer / model classification | Key dates / notes |
| --- | --- | --- | --- | --- | --- |
| `gillians-wonderland-runaway-train` | Runaway Mine Train | `defunct` | `ride` | `l-and-t-systems` / `l-and-t-systems-compact-coaster` (family) | Ocean City 2006 to 2018; relocated 2019-07-11 (photo attached); opened 2024; retired 2025/2026 (`dateCandidates`) |
| `asa-fly-fishin` | Fly Fishin' Flying Scooter | `operating` | `ride` | Unresolved (`unknown`; resembles Larson Flying Scooters) | Opened 2025; 36 in / 44 in |
| `asa-adventure-galley` | Adventure Galley Swinging Ship | `operating` | `ride` | `sbf-visa-group` / `sbf-visa-pirate-ships` (family) | Opened 2024; 48 in / 54 in |
| `asa-shark-party` | Shark Party Mini Breakdance | `operating` | `ride` | `sbf-visa-group` / `sbf-visa-mini-break-dance` (family) | Opened 2024; 36 in / 48 in |
| `asa-classic-carousel` | Classic Carousel | `operating` | `ride` | Unresolved (`unknown`) | Temporarily Down for Maintenance on 2026 page |
| `asa-bumper-boats` | Bumper Boats | `operating` | `ride` | Unresolved (`unknown`) | Present by May 2015; 36 in / 48 in |
| `asa-little-splash-boats` | Little Splash Boats | `operating` | `ride` | Unresolved (`unknown`) | Moved out of Kiddie Land by 2025; 36 in to 48 in max |
| `asa-mariner-speedway` | Mariner Speedway Go-Karts | `operating` | `ride` | `notApplicable` | Reuses former Atlantic Speedway oval; 42 in / 58 in |
| `asa-mini-mariner-speedway` | Mini Mariner Speedway Kiddie Go Karts | `operating` | `ride` | `notApplicable` | Opened 2023 as Go Kart Training Track; moved/renamed 2025 |
| `asa-bowl-of-fundy` | Bowl of Fundy | `operating` | `ride` | `fibrart` / `unknown` | Opened 2019-06; 48 in; double tube (400 lb FAQ note) |
| `asa-puffin-plunge` | Puffin Plunge | `operating` | `ride` | `fibrart` / `unknown` | Opened 2019-06; 48 in; body slide |
| `asa-lobster-lure` | Lobster Lure | `operating` | `ride` | `fibrart` / `unknown` | Opened 2019-06; 42 in; red body slide |
| `asa-bluenose-blaster` | Bluenose Blaster | `operating` | `ride` | `fibrart` / `unknown` | Opened 2019-06; 48 in; body slide |
| `asa-cabot-trail-twister` | Cabot Trail Twister | `operating` | `ride` | `fibrart` / `unknown` | Opened 2019-06; 48 in; blue double tube |
| `asa-halfpipe-harbour` | Halfpipe Harbour | `operating` | `ride` | `fibrart` / `unknown` | Opened 2019-06; 42 in; halfpipe slide |
| `asa-skyline-soaker` | Skyline Soaker | `operating` | `ride` | Unresolved (`unknown`) | Original lower-complex body slide; 36 in |
| `asa-whale-tail-twister` | Whale Tail Twister | `operating` | `ride` | Unresolved (`unknown`) | Original lower-complex body slide; 36 in |
| `asa-kiddie-pool` | Kiddie Pool | `operating` | `activity` | `notApplicable` | Up to age 8 with guardian |
| `asa-sandcastle-siege-laser-tag` | Sandcastle Siege Indoor Laser Tag | `operating` | `activity` | `notApplicable` | 2023 outdoor Laser Tag; 2024 indoor Phantom Castle; 2025 rename |
| `asa-bullseye-bay-archery` | Bullseye Bay Archery | `operating` | `activity` | `notApplicable` | Opened 2024; 42 in |
| `asa-mini-golf` | Mini Golf | `operating` | `activity` | `notApplicable` | Included with Admission Only |
| `asa-mining-sluice` | Mining Sluice | `operating` | `activity` | `notApplicable` | Added by 2022 |
| `asa-rockin-roller-coaster` | Rockin' Roller Coaster | `removed` | `ride` | `ba-schiff-and-associates` / `unknown` | <=1995 to 2016; SBNO 2017 to 2019; removed 2019 |
| `asa-big-ellie` | Big Ellie | `removed` | `ride` | `eli-bridge-company` / `eli-bridge-big-eli-wheel` (family) | ~50 ft, 12 seats; removed by 2023; photo attached |
| `asa-tilt-a-whirl` | Tilt-A-Whirl | `removed` | `ride` | `sellner-manufacturing` / `sellner-tilt-a-whirl` | Removed by 2023 |
| `asa-wave-crash-bumper-cars` | Wave Crash Bumper Cars | `removed` | `ride` | Unresolved (`unknown`) | Renamed 2024; removed by 2025 |
| `asa-haunted-house` | Haunted House | `removed` | `activity` | `notApplicable` | Closed 2024 (building became Laser Tag) |
| `asa-gravity-house` | Gravity House | `removed` | `activity` | `notApplicable` | Removed by May 2019 |
| `asa-wax-museum` | Wax Museum | `removed` | `exhibit` | `notApplicable` | Listed May 2015; absent by Aug 2018 |
| `asa-playland-express` | Playland Express | `removed` | `ride` | Unresolved (`unknown`) | Inside Kiddie Land; removed by 2023 |
| `asa-caterpillar-train` | Caterpillar Train | `removed` | `ride` | Unresolved (`unknown`) | Inside Kiddie Land; removed by 2024 |
| `asa-truck-stop-ride` | Truck Stop Ride | `removed` | `ride` | Unresolved (`unknown`) | Opened 2019 inside Kiddie Land; removed by 2025 |
| `asa-kiddie-carousel` | Kiddie Carousel | `removed` | `ride` | Unresolved (`unknown`) | Inside Kiddie Land; removed by 2022 |
| `asa-monkey-jungle` | Monkey Jungle | `removed` | `activity` | `notApplicable` | Removed by 2021 |
| `asa-bounce-house` | Bounce House | `removed` | `activity` | `notApplicable` | Opened 2019 inside Kiddie Land; removed by 2022 |
| `asa-batting-cages` | Batting Cages | `removed` | `activity` | `notApplicable` | Removed by 2023 (replaced by Go Kart Training Track) |
| `asa-rc-car-racing` | RC Car Racing | `removed` | `activity` | `notApplicable` | Opened 2023; removed by 2025 |

### Excluded minor amenities / map labels
- `Arcade` / `Kiddie Skills Games`, `Candy Cove` (2024 to 2026 map), `Pro Shop`, `Celebration Cove`, `Serenity Cove`: reviewed as minor games, kiosk/retail labels, or rental/picnic pavilions and omitted from core collections pending deeper amenity scope (recorded in research notes).
- `Waterslides` (unnamed area): no branded waterpark name exists on maps or official pages; slides remain top-level attractions at the park.

## Relocation audit

- **`attractions/gillians-wonderland-runaway-train` (Runaway Mine Train):** Confirmed relocation from Gillian's Wonderland Pier (`q5562315`, Ocean City, NJ, 2006 to 2018) to Atlantic Splash Adventure. Split the arrival/construction step into a dated `2019-07-11` event (`status: "underConstruction"`) with the verified Commons construction photograph (`eb996ba4-9568-4a8a-8dd8-a3181a39f6ef`), followed by `2024` opening (`status: "operating"`), and `dateCandidates` (`2025` / `2026`) retirement (`status: "defunct"`). Updated `rideModel` to `{ "rideModelId": "l-and-t-systems-compact-coaster" }`.
- **`attractions/asa-rockin-roller-coaster`:** RCDB 1623 reports prior operation at an unidentified Ontario park. Kept unlinked as an unresolved lead in research notes.
- **Other removed rides (`asa-big-ellie`, `asa-tilt-a-whirl`, `asa-wave-crash-bumper-cars`, `asa-playland-express`, `asa-caterpillar-train`, `asa-truck-stop-ride`, `asa-kiddie-carousel`):** No confirmed destination found; tracked in research notes.

## Wikimedia Commons images

All 7 files in `Category:Atlantic Splash Adventure` were inspected (all CC BY 2.0 by Paulo O from Halifax, Canada, photographed 2019-07-11):

| Commons file | Decision | OADB image ID / asset path | Placement / reason |
| --- | --- | --- | --- |
| `File:Atlantic_Splash_Adventure_(48294964386).jpg` | Imported | `e7ef1c21-65a6-4ca0-a22a-7ca21fd572e0` (`/uploads/e7ef1c21-65a6-4ca0-a22a-7ca21fd572e0.jpg`) | `parks/atlantic-splash-adventure` `primaryImageId` and `imageIds[0]` |
| `File:View_from_Top_of_Big_Ellie_Ferris_Wheel_(48295043836).jpg` | Imported | `c563820d-d383-4525-b50b-6aaa4f0f403b` (`/uploads/c563820d-d383-4525-b50b-6aaa4f0f403b.jpg`) | `parks/atlantic-splash-adventure` `imageIds[1]` |
| `File:Big_Ellie_Ferris_Wheel_(48295044046).jpg` | Imported | `1686e60c-2974-4fa8-8fa4-be6e4ce5475c` (`/uploads/1686e60c-2974-4fa8-8fa4-be6e4ce5475c.jpg`) | `attractions/asa-big-ellie` `primaryImageId` and `imageIds[0]` |
| `File:Future_Runaway_Mine_Train_Roller_Coaster_(48295151107).jpg` | Imported | `eb996ba4-9568-4a8a-8dd8-a3181a39f6ef` (`/uploads/eb996ba4-9568-4a8a-8dd8-a3181a39f6ef.jpg`) | `attractions/gillians-wonderland-runaway-train` `2019-07-11` history event `imageIds` |
| `File:Landscaping_(48308996697).jpg` | Not selected | None | Generic landscaping photo with limited subject value |
| `File:Pinball_Tables_(48295043636).jpg` | Not selected | None | Minor indoor arcade photo; arcade omitted from core attractions |
| `File:Unicorn_Statue_(48295045426).jpg` | Not selected | None | Decorative statue photo with limited park-overview value |

## Publishability assessment

All 5 publishability criteria in `references/park-research.md` pass:

1. **Identity and status:** Unambiguously identified, distinct from any duplicate or predecessor, active seasonal operation confirmed for 2026 and reopening June 2027.
2. **Geography:** Verified coordinates inside OSM `way/71616367`, real `address.countryCode: "CA"`, complete OSM `administrativeHierarchy`, and `CA: 4` added to `firstLevelAdminLevelByCountry` with passing unit tests.
3. **Research coverage:** Every applicable park lane, estate inventory (37 attractions, 1 former region, 1 annual event, 4 restaurants, 2 shops), relocation audit, and Commons search has a documented outcome.
4. **Evidence and integrity:** Eligible primary/municipal/news/OSM/Commons sources attached, references resolve, 4 CC BY 2.0 images have verified provenance. Remaining limitations are nonblocking (pre-2009 ownership, ultimate parent corporate link / 2025 *Royal Gazette* name revocations, unavailable attendance/Wikidata ID, exact slide SKUs and unresolved flat-ride makers/disposals, exact Runaway Mine Train 2025/2026 closing date) and are tracked in `.oadb-agent/research-notes/atlantic-splash-adventure.md`.
5. **Validation:** `pnpm vitest run src/lib/entity-display.test.ts` and `pnpm check` both passed after setting `draft: false`.

## Checks

- `pnpm vitest run src/lib/entity-display.test.ts`: passed (1 file, 59 tests, including new `CA` -> `Nova Scotia` grouping and updated `NZ` unmapped fallback).
- `pnpm check` (initial run): failed solely on duplicate slug `'kiddie-land'` between `santa-cruz-boardwalk-kiddie-land.json` and `atlantic-splash-adventure-kiddie-land.json`. Fixed slug to `'atlantic-splash-adventure-kiddie-land'`.
- `pnpm check` (post-inventory run): passed (`astro check`: 258 files, 0 errors, 0 warnings, 0 hints; `pnpm validate:data`: 52,659 entries across 15 collections).
- Organization ID disambiguation: restored existing US Jefferson, NH `src/content/organizations/santas-village-inc.json` from `HEAD` and moved the Canadian operator to `src/content/organizations/santas-village-inc-canada.json`, updating all 4 `organizationId` references in `src/content/parks/atlantic-splash-adventure.json`. Verified `src/content/parks/santas-village-q7419122.json` still references `santas-village-inc`.
- `pnpm check` (final run): passed (`astro check`: 258 files, 0 errors, 0 warnings, 0 hints; `pnpm validate:data`: 52,660 entries across 15 collections).
- `git diff --cached --check`: verified clean before local commit.
- Result file `.oadb-agent/park-runs/20261219-8ea1a87bb0/results/atlantic-splash-adventure.json`: `{"parkId":"atlantic-splash-adventure","complete":true,"base":"2123734aa6e9a521f83316821f2fdba47bbe4056","merges":[]}`.
