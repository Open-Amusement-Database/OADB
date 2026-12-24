# Sandspit Cavendish Beach (`sandspit-cavendish-beach`)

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

### Rides
- [x] `attractions/sandspit-big-splash-bumper-boats` Big Splash Bumper Boats
- [x] `attractions/sandspit-blaster-boats` Blaster Boats
- [x] `attractions/sandspit-bumper-cars` Bumper Cars
- [x] `attractions/sandspit-carousel` Carousel
- [x] `attractions/sandspit-cliffhanger` Cliffhanger
- [x] `attractions/sandspit-dune-buggies` Dune Buggies
- [x] `attractions/sandspit-kiddie-helicopters` Kiddie Helicopters
- [x] `attractions/sandspit-kiddie-pony-karts` Kiddie Pony-Karts
- [x] `attractions/sandspit-landslide` Landslide
- [x] `attractions/sandspit-mini-cyclone` Mini Cyclone Roller Coaster
- [x] `attractions/sandspit-miniature-golf` Miniature Golf
- [x] `attractions/sandspit-paratrooper` Paratrooper
- [x] `attractions/sandspit-pit-stop-karting` Pit Stop Karting
- [x] `attractions/sandspit-rok-n-rol` Rok-n-Rol
- [x] `attractions/sandspit-sandstorm-360` Sandstorm 360
- [x] `attractions/sandspit-sky-flyers` Sky Flyers
- [x] `attractions/sandspit-tilt-a-whirl` Tilt-a-Whirl
- [x] `attractions/sandspit-ferris-wheel` Ferris Wheel
- [x] `attractions/sandspit-kiddie-cars` Kiddie Cars
- [x] `attractions/sandspit-sandspit-railway` Sandspit Railway
- [x] `attractions/sandspit-scrambler` Scrambler
- [x] `attractions/warwick-rocky-point-cyclone` Cyclone

## Findings

Checked 2026-12-24 for the Canada queue (`Review all parks in Canada`, base commit `936960dd9a917fa68fc3145c48b020adec370590`).

### Disposition and duplicate check

- **Full audit (not deferred):**
  - Not `historical`: live official site https://www.maritimefun.com/sandspit/ publishes 2027 ticket pricing and a June to September 2027 operating calendar, confirming regular off-season winter closure rather than permanent closure (`seasonal` omitted per OADB policy).
  - Not `waterparks`: classic dry amusement park anchored by two roller coasters, flat rides, go-karts, miniature golf, and bumper/blaster boats.
- **Duplicates and merges (`merges: []`):** Checked all Canadian park records, `run.json`, attraction records, `.oadb-agent/reports/unmatched-rides/canada.md`, and `.oadb-agent/research-notes/` (including `q846548.md`). No duplicate park or attraction record exists. Distinct from `q6631464` (Mill River Fun Park), `q6730789` (Magic Mountain Water Park), `q3360850` (Crystal Palace Amusement Park), and unmodeled sister properties (`Shining Waters Family Fun Park`, `Parlee Beach Amusements`).

### Publication decision

Published (`draft: false`) `parks/sandspit-cavendish-beach` (display name updated to `Sandspit Amusement Park`), 2 new organizations (`maritime-fun-group-pei`, `childress-manufacturing-co`), 2 new ride models (`chance-rok-n-rol`, `childress-kiddie-coaster`), and 17 new attraction records (alongside the 5 existing published attractions, total 22 attractions: 19 operating, 3 removed).
- **Rationale:** Unambiguous identity, verified operating status, street address (`8986 Cavendish Road, Cavendish, PE C0A 1N0, CA`), coordinate `46.4860079, -63.4056655` verified inside OSM `way/164391071`, `America/Halifax` timezone, `administrativeHierarchy` (`[2: Canada, 4: Prince Edward Island, 5: Queens County, 6: Resort Municipality of Stanley Bridge, Hope River, Bayview, Cavendish and North Rustico, 8: Cavendish]`, `CA: 4` configured in `src/lib/entity-display.ts`), corporate operator and ownership (`maritime-fun-group-pei`), official social accounts, area (`4.05 ha` / 10 acres), chronological park history (1984 to 2024), and reconciled attraction inventory.
- **Nonblocking limitations:** Tracked in `.oadb-agent/research-notes/sandspit-cavendish-beach.md` (unverified `Sandstorm 360` maker and potential `Axtionator` origin, unverified minor ride manufacturers/models/opening years, duplicate OSM `Tilt-a-Whirl` ways leaving coordinates unset, unmodeled 1985 soft play area lead, unmodeled former `Parlee Beach Amusements` origin park, postal code `C0A 1N0` vs Nominatim `C0A 1E0`, unavailable private annual attendance, and zero eligible Wikimedia Commons photos).

### Park facts, governance, and geography

All facts, dates, and URLs are cited directly in `src/content/parks/sandspit-cavendish-beach.json` and `src/content/organizations/*.json`.
- **Governance:** Created `maritime-fun-group-pei` (`Maritime Fun Group (PEI) Ltd.`, CRA Business Number `801890815`, HQ `8885 Cavendish Road, Cavendish, PE C0A 1N0`), formed as an umbrella brand in 2005 and amalgamated on February 1, 2023 from `Sandspit Entertainment Ltd.`, `Seaside Pizza Company Inc.`, and `Action Attractions Ltd.` per PEI Royal Gazette (Vol. CXLIX No. 6, Feb 11, 2023, p. 187). Ownership and operation linked from `2023-02-01` with continuity notes covering predecessor `Sandspit Entertainment Ltd.` (same CRA BN `801890815` in federal ACOA grants) and private ownership by the Jelley, Dunville, and Hickey families.
- **Geography, regions, destination, and attendance:** Coordinates verified inside canonical OSM `way/164391071` (v6, 3.76 ha excluding outer parking; Welcome PEI reports 10 acres / `4.05 ha`). Postal code `C0A 1N0` matches Open Canada ACOA disclosures, Maritime Fun Group Contact Us / Jellystone listing, and TIAC; Nominatim returned `C0A 1E0`. Park regions: `notFound` (no named physical sub-areas on the May 2026 park map; website accordions are ride categories). Destination: `notApplicable` (standalone park, distinct from sister Maritime Fun Group properties). Annual attendance: `notFound` (private operator does not publish turnstile figures). Wikidata/Wikipedia: `notFound`.

### Roster reconciliation, exclusions, and transfers

- **22 attractions at `sandspit-cavendish-beach` (19 operating, 3 removed):** Reconciled against the live official page, May 2026 park map, July 2024 map flyer, official height charts (Jan 2022, Sept 2023, May 2024), Accessibility page, Pit Stop Karting page, Jay Ducharme's August 6, 2026 visit report, Atlantic Business Magazine (2022), archived CBC News reports (2015, 2016, 2022), RCDB, and Canadian Coaster Enthusiasts.
- **5 existing attractions enriched:** `warwick-rocky-point-cyclone` (`Cyclone`, added `heightM` `metricCandidates` `13.5 m` preferred over `11.4 m`, `460 m` length, `ingenieurbuero-stengel` designer, 900 rph claimed capacity, 122 cm min, OSM `way/1419190332`), `sandspit-ferris-wheel` (`Ferris Wheel`), `sandspit-kiddie-cars` (`Kiddie Cars`), `sandspit-sandspit-railway` (`Sandspit Railway`), and `sandspit-scrambler` (`Scrambler`). Existing transfer histories from Mountain Park (`q6925145`) and Rocky Point Park (`q7355970`) were preserved intact.
- **14 new operating attractions:** `Mini Cyclone Roller Coaster` (new `childress-manufacturing-co` and `childress-kiddie-coaster`, relocated 2009 from `Parlee Beach Amusements` / `Sandspit Parlee Beach`), `Cliffhanger` (2016), `Sandstorm 360` (2023), `Tilt-a-Whirl` (Sellner, `location` omitted due to duplicate OSM ways `517107307` and `951573147`), `Paratrooper` (Hrubetz), `Bumper Cars`, `Carousel` (1985), `Kiddie Pony-Karts`, `Kiddie Helicopters`, `Sky Flyers` (also `Kiddie Airplanes` on 2022 chart), `Landslide`, `Blaster Boats` (J&J Amusements, 2024), `Miniature Golf` (1985), and `Pit Stop Karting` (1985 go-karts; separate pass pricing).
- **3 new removed historical attractions:** `Rok-n-Rol` (1998 to 2016, Chance `chance-rok-n-rol`), `Big Splash Bumper Boats` (1984 to 2024, replaced by electric `Blaster Boats`), and `Dune Buggies` (1984 to 1985, replaced by go-karts).
- **Exclusions:** Pay-as-you-play carnival games (`Frog Bog`, `Roll Down`, `Shooting Gallery`, `Can Crusher`, basketball), arcade room, food outlets (`Chillz Dairy Bar`, `Midway Munchies`, `Pit Stop Canteen`, `Tilt-a-Whirl Treats`), unverified 1985 "soft play area" (logged as research lead), and one-off 2024 40th anniversary `Coaster Concerts` event series.

### Commons image review

Outcome: `notFound` (no eligible Wikimedia Commons photographs of Sandspit Amusement Park or its rides).
- Direct checks covered Wikimedia Commons `geosearch` (2 km radius around `46.4860, -63.4057`), `allpages` prefixes (`Sandspit`, `Cavendish`, `Cyclone`), category scans (`Cavendish, Prince Edward Island`, `Amusement parks in Canada`, `Roller coasters in Canada`, `Amusement rides in Canada`, `Visitor attractions in Prince Edward Island`, `Parks in Prince Edward Island`, `Entertainment venues in Prince Edward Island`, `Drop towers in Canada`, `Bumper cars in Canada`, `Amusement slides in Canada`, `Ferris wheels in Canada`, `Carousels in Canada`, `Tourism in Prince Edward Island`), and search queries (`Sandspit Amusement Park` returned only generic Cavendish landscape/trail photos; `Sandspit`, `Sandspit Cavendish`, and `Cyclone Cavendish` returned `cirrussearch-too-busy-error`).
- Checked background desk cache under `.oadb-agent/park-runs/20261219-8ea1a87bb0/commons/sandspit-cavendish-beach/`: `parks/sandspit-cavendish-beach.json` returned 2 unrelated public-domain book scans (`History of India Vol 7.djvu`, `Yesterday, an American novel`), and the 3 attraction files (`sandspit-ferris-wheel.json`, `sandspit-kiddie-cars.json`, `sandspit-sandspit-railway.json`) hit `cirrussearch-too-busy-error`. Zero images imported.

### Backlog reconciliation and checks

- Created `.oadb-agent/research-notes/sandspit-cavendish-beach.md` with open nonblocking follow-ups.
- Added the `Axtionator` -> potential `Sandstorm 360` lead to `.oadb-agent/reports/unmatched-rides/canada.md`.
- Left `.oadb-agent/research-notes/q846548.md` unchanged (its `WildCat` 54 m vs. 65 m / Riverside Park discrepancy remains open and outside this park's confirmed history).
- Maintained `status.txt` as a single unstaged line.

## Assignment summary

Assignment base `936960dd9a917fa68fc3145c48b020adec370590`.
Attractions at this park: 22 (19 operating, 3 removed). Transfers to other parks: 0.
- `.oadb-agent/reports/unmatched-rides` — 0 added, 1 modified, 0 deleted
- `.oadb-agent/research-notes` — 1 added, 0 modified, 0 deleted
- `src/content/attractions` — 17 added, 5 modified, 0 deleted
- `src/content/organizations` — 2 added, 0 modified, 0 deleted
- `src/content/parks` — 0 added, 1 modified, 0 deleted
- `src/content/rideModels` — 2 added, 0 modified, 0 deleted

`pnpm check` passed.
