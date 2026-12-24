# Tinkertown Family Fun Park (`tinkertown-family-fun-park`)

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
- [x] `attractions/tinkertown-barrel-of-monkeys` Barrel of Monkeys
- [x] `attractions/tinkertown-boats` Boats
- [x] `attractions/tinkertown-bumper-cars` Bumper Cars
- [x] `attractions/tinkertown-castle-clash` Castle Clash
- [x] `attractions/tinkertown-caterpillar` Caterpillar
- [x] `attractions/tinkertown-crazy-mirrors` Crazy Mirrors
- [x] `attractions/tinkertown-ferris-wheel-eli-12` Ferris Wheel (Eli 12-Seat)
- [x] `attractions/tinkertown-ferris-wheel` Ferris Wheel
- [x] `attractions/tinkertown-frog-hopper` Frog Hopper
- [x] `attractions/tinkertown-future-space` Future Space
- [x] `attractions/tinkertown-giant-slide` Giant Slide
- [x] `attractions/tinkertown-gunslinger` Gunslinger
- [x] `attractions/tinkertown-helicopters` Helicopters
- [x] `attractions/tinkertown-himalaya` Himalaya
- [x] `attractions/tinkertown-jumping-pillow` Jumping Pillow
- [x] `attractions/tinkertown-kiddie-car-ride` Kiddie Car Ride
- [x] `attractions/tinkertown-kiddie-swing` Kiddie Swing
- [x] `attractions/tinkertown-lady-bug` Lady Bug
- [x] `attractions/tinkertown-lll-dipper` L'll Dipper
- [x] `attractions/tinkertown-merry-go-round` Merry-Go-Round
- [x] `attractions/tinkertown-mini-enterprise` Mini Enterprise
- [x] `attractions/tinkertown-monster-mouse` Monster Mouse
- [x] `attractions/tinkertown-pirates-revenge` Pirate's Revenge
- [x] `attractions/tinkertown-play-structure` Play Structure
- [x] `attractions/tinkertown-putting-zoo-mini-golf` Putting Zoo Mini-Golf Course
- [x] `attractions/tinkertown-reckless` Reckless
- [x] `attractions/tinkertown-sea-ray` Sea Ray
- [x] `attractions/tinkertown-skyfighter` Skyfighter
- [x] `attractions/tinkertown-spin-the-apples` Spin The Apples
- [x] `attractions/tinkertown-streamline-miniature-train` Streamline Miniature Train
- [x] `attractions/tinkertown-the-paratrooper` The Paratrooper
- [x] `attractions/tinkertown-the-scrambler` The Scrambler
- [x] `attractions/tinkertown-tilt-a-whirl` Tilt-A-Whirl
- [x] `attractions/tinkertown-tin-lizzie-car-ride` Tin Lizzie Car Ride
- [x] `attractions/tinkertown-tug-boat` Tug Boat
- [x] `attractions/tinkertown-turnpike` Turnpike
- [x] `attractions/tinkertown-water-wars` Water Wars
- [x] `attractions/tinkertown-whacky-mouse-roller-coaster` Whacky Mouse Roller Coaster
- [x] `attractions/bulgy-the-whale-tinkertown` Bulgy the Whale

## Findings

Checked 2026-12-24 for the Canada queue (`Review all parks in Canada`, base commit `6ec93c3822220b9f7714949ff8114ed21d7431af`).

### Disposition and duplicate check

- **Full audit (not deferred):**
  - Not `historical`: live official site https://www.tinkertownfunpark.com/ and https://www.tinkertownfunpark.com/park-info state the park is closed for the 2026 off-season with a 2027 season return advertised, confirming regular winter off-season closure (`seasonal` omitted per OADB policy).
  - Not `waterparks`: outdoor dry family amusement park anchored by 24 current operating rides, an 18-hole mini-golf course, funhouse mirrors, and a play structure.
- **Duplicates and merges (`merges: []`):** Checked `run.json`, `state.json`, all 37 `CA` park records, all attractions, `.oadb-agent/reports/unmatched-rides/canada.md`, `.oadb-agent/reports/unmatched-rides/united-states.md`, and `.oadb-agent/research-notes/` (including `wikipedia-flat-a-115.md`). No duplicate park or attraction record exists. `tinkertown-monster-mouse` was created as a separate published removed attraction pending primary chain-of-custody evidence linking it to `western-playland-mad-mouse`.

### Publication decision

Published (`draft: false`) `parks/tinkertown-family-fun-park` (already published, now enriched), 1 new organization (`tinkertown-amusements-ltd`), 37 new attractions (alongside enriched `bulgy-the-whale-tinkertown`, total 38 attractions: 27 operating, 11 removed), 3 new restaurants, 1 new shop, and 6 new Commons image records.
- **Rationale:** Unambiguous identity (Wikidata `Q123532269`, Wikipedia, Travel Manitoba), verified off-season operating status, verified Springfield postal address (`56111 Murdock Road, Springfield, MB R5T 0H3, CA`), representative coordinates `49.8361734, -96.979186` verified inside OSM `way/243814267`, `America/Winnipeg` timezone, OSM `administrativeHierarchy` (`[2: Canada, 4: Manitoba, 6: Rural Municipality of Springfield]`; `CA: 4` configured in `src/lib/entity-display.ts`), operator link (`tinkertown-amusements-ltd`), official socials (X and Facebook), chronological park history (1994, 1996, 2020-06-27), 6 verified CC BY 2.0 Commons photographs, and reconciled current and historical attraction roster.
- **Nonblocking limitations:** Tracked in `.oadb-agent/research-notes/tinkertown-family-fun-park.md` (Macovichuk founding year discrepancy 1975 vs 1985 vs 1980s, Manitoba Companies Office registry lookup and legal landowner confirmation, unverified manufacturers/models and exact opening/removal dates for `rideModel: "unknown"` rides, `Superslide` vs `Giant Slide` refurbishment/replacement verification, unavailable `areaHectares` and `annualAttendance`, and omitted historical food stands).

### Park facts, governance, and geography

All facts, dates, and URLs are cited directly in `src/content/parks/tinkertown-family-fun-park.json` and `src/content/organizations/tinkertown-amusements-ltd.json`.
- **Governance:** Created `tinkertown-amusements-ltd` (`Tinkertown Amusements Ltd.`, Springfield, MB) linked via `operation` from live homepage branding and archived 2013 to 2021 official park pages carrying `Copyright 2013 Tinkertown Amusements Ltd.`. `ownership` is left unset pending corporate/land-title verification; the 1996 purchase by co-owners Randy and Leona Saluk and Lawrence and Marie Kiernicki is recorded in `history`.
- **Geography and Nominatim compliance:** Coordinates `49.8361734, -96.979186` lie inside OSM closed `way/243814267` (`inside: true`). A single cached public Nominatim reverse lookup (`https://nominatim.openstreetmap.org`, returned `way/588271728`, `admin_level=4 Manitoba`, `admin_level=6 Rural Municipality of Springfield`) was performed sequentially with the repository User-Agent and cross-checked with Overpass `is_in` (`relation/1428125` Canada, `relation/390841` Manitoba, `relation/11940267` Rural Municipality of Springfield). ODbL attribution is retained on the park record.
- **Other lanes:** No named park regions, recurring live shows, or multi-day events were identified (`notFound`). Destination is `notApplicable` (standalone park). Annual attendance and park area are `notFound` in accessed sources (the 20-acre figure on archived `profile.html` applies to Travellers' RV Resort 1/2 mile south, not Tinkertown).

### Roster reconciliation, exclusions, and transfers

- **38 attractions at `tinkertown-family-fun-park` (27 operating, 11 removed; 0 outward transfers):** Reconciled against live `https://www.tinkertownfunpark.com/rides` and `/attractions`, archived `tinkertown.mb.ca` pages (2001, 2004, 2005, 2006, 2008, 2010, 2011, 2013, 2015, 2017, 2019, April 2021), archived Wix `tinkertownfunpark.com/rides` captures (July 2021, May 2022, March 2023, September 2023, February 2024, June 2024, October 2024, January 2025, April 2025), visual inspection of official Wix photographs, and secondary discovery leads (Coasterpedia, Ultimate Rollercoaster, National Carousel Association).
- **Existing ride enriched:** `bulgy-the-whale-tinkertown` (updated checked date, narrowed debut to June 2011 to June 2013, kept `rideModel: "unknown"`).
- **23 new operating rides:** Confirmed manufacturers/models from official text and visual verification on `tinkertown-merry-go-round` (`allan-herschell-three-abreast-carousel`, 3 rows confirmed visually in `merrygoround_large.jpg` and 1950s Allan Herschell confirmed by NCA census), `tinkertown-streamline-miniature-train` (`miniature-train-company-g-16`, 4 coaches, 70 passengers, steel track confirmed visually), `tinkertown-ferris-wheel` (`eli-bridge-big-eli-no-16`, replaced Eli 12-seat between June 2011 and June 2013), `tinkertown-tilt-a-whirl` (`sellner-tilt-a-whirl`), and `tinkertown-tin-lizzie-car-ride` (`gould-antique-auto-ride`, center guide rail confirmed visually in `tincar_large.jpg`). Other 18 operating rides remain `rideModel: "unknown"`: `Kiddie Swing`, `Mini Enterprise` (added June to October 2024), `Frog Hopper`, `Boats` (formerly `Wet Boat Ride`), `Turnpike` (center guide rail confirmed visually in Commons `506063`), `Spin The Apples` (formerly `Spin the Apple`), `Tug Boat` (`minUnaccompanied: 81` from verbatim `"Under 32\" must be with adult"`), `Bumper Cars` (`outdoor` open-sided timber-frame pavilion confirmed visually in `bumpercars_large.jpg`), `Whacky Mouse Roller Coaster` (steel track and supports confirmed visually in Commons `506093`), `Sea Ray`, `The Scrambler`, `The Paratrooper`, `Helicopters`, `Gunslinger`, `Barrel of Monkeys` (6 barrels confirmed visually), `Himalaya`, `Giant Slide` (official live photo literally bears the `Superslide` sign, so `Superslide` is recorded as its former name rather than creating a separate removed record), `Reckless` (added June to October 2024), and `Pirate's Revenge` (added June to October 2024).
- **3 new operating activities:** `Putting Zoo Mini-Golf Course`, `Crazy Mirrors`, and `Play Structure` (`rideModel: "notApplicable"`).
- **11 new removed historical attractions:** `Ferris Wheel (Eli 12-Seat)` (`eli-bridge-big-eli-no-12`, 2001 to June 2011), `L'll Dipper` (2001 to June 2011), `Monster Mouse` (absent February 2005, listed as `Giant Roller Coaster` February 2006 and `Monster Mouse` 2008 to 2010, removed by June 2011), `Skyfighter` (removed June to October 2024), `Caterpillar` (removed June to October 2024), `Lady Bug` (2001 to June 2011), `Kiddie Car Ride` (2001 to January 2010), `Jumping Pillow` (2008 to January 2017), `Future Space` (2001 to July 2019), `Water Wars` (2001 to April 2021), and `Castle Clash` (June 2013 to April 2021).
- **Restaurants, shop, and exclusions:** Added `Main Food Stand`, `Tinkertown Candy Express`, `Treat Town`, and `Tinkertown General Store`. Excluded midway/arcade games (`Toy Town`, `Splash Guns`, arcade) and omitted historical food stands (`Antique Hot Dog Cart`, `Ice Cream`, `Mini Donuts`, `Lemonade`) because `zRestaurant` has no status field.
- **Monster Mouse transfer check:** Published `tinkertown-monster-mouse` from primary 2006 to 2010 archives without merging `western-playland-mad-mouse`; no bill of sale, serial plate, or primary transfer record confirms the claimed ex-Western Playland `Big Cheese` move.

### Image review

- **Desk cache:** `.oadb-agent/park-runs/20261219-8ea1a87bb0/commons/tinkertown-family-fun-park/` returned `cirrussearch-too-busy-error` for both `parks/tinkertown-family-fun-park.json` and `attractions/bulgy-the-whale-tinkertown.json`.
- **Direct Commons review:** Queried `Category:Tinkertown_Family_Fun_Park`, `allpages` prefix `Tinkertown`, `geosearch` (2 km radius), and Manitoba categories directly. Excluded unrelated `Tinkertown Museum` (Sandia Park, New Mexico) files (`4804677349`, `4805268654`, etc.) and recognized the 6 `- panoramio*.jpg` titles as redirects to the same 6 unique CC BY 2.0 files by Robert Linsdell (all FlickreviewR 2 verified, no restrictions).
- **6 visually verified and imported images (`pnpm image:commons --apply`):**
  - `2a9e2d26-0b23-4441-9264-2113d269955a` (`/uploads/2a9e2d26-0b23-4441-9264-2113d269955a.jpg`, `493192`, landscape, 2013-09-02, `suitableHeroImage: true`): `parks/tinkertown-family-fun-park` primary.
  - `fab149ed-663d-4b2f-b606-b6dcc57d4470` (`/uploads/fab149ed-663d-4b2f-b606-b6dcc57d4470.jpg`, `506047`, portrait, 2015-05-30): `tinkertown-ferris-wheel` primary.
  - `451aa241-afb4-4c93-9d76-161a614a4305` (`/uploads/451aa241-afb4-4c93-9d76-161a614a4305.jpg`, `506062`, landscape, 2015-05-30): `tinkertown-streamline-miniature-train` secondary (track straightaway).
  - `46e435aa-31f3-4cfa-bb9b-aea81c5c4999` (`/uploads/46e435aa-31f3-4cfa-bb9b-aea81c5c4999.jpg`, `506063`, landscape, 2015-05-30, `suitableHeroImage: true`): `tinkertown-turnpike` primary and `parks/tinkertown-family-fun-park` secondary.
  - `ae453a23-01e7-4d57-902e-645465362763` (`/uploads/ae453a23-01e7-4d57-902e-645465362763.jpg`, `506065`, portrait, 2015-05-30): `tinkertown-streamline-miniature-train` primary (on-ride view toward tunnel past giraffe statue).
  - `dec08453-6906-41eb-935e-04c11fe9b3d6` (`/uploads/dec08453-6906-41eb-935e-04c11fe9b3d6.jpg`, `506093`, landscape, 2015-05-30, `suitableHeroImage: true`): `tinkertown-whacky-mouse-roller-coaster` primary.

### Backlog reconciliation

- Created `.oadb-agent/research-notes/tinkertown-family-fun-park.md` with open nonblocking follow-ups.
- Consolidated `.oadb-agent/research-notes/wikipedia-flat-a-115.md` (removed obsolete Commons HTTP 403 note and pointed to `tinkertown-family-fun-park.md`).
- Updated the `Monster Mouse` transfer leads in `.oadb-agent/reports/unmatched-rides/canada.md` and `.oadb-agent/reports/unmatched-rides/united-states.md`.
- Maintained `status.txt` as a single unstaged line.

## Assignment summary

Assignment base `6ec93c3822220b9f7714949ff8114ed21d7431af`.
Attractions at this park: 39 (28 operating, 11 removed). Transfers to other parks: 0.
- `.oadb-agent/reports/unmatched-rides` — 0 added, 2 modified, 0 deleted
- `.oadb-agent/research-notes` — 1 added, 1 modified, 0 deleted
- `public/uploads` — 6 added, 0 modified, 0 deleted
- `src/content/attractions` — 38 added, 1 modified, 0 deleted
- `src/content/images` — 6 added, 0 modified, 0 deleted
- `src/content/organizations` — 1 added, 0 modified, 0 deleted
- `src/content/parks` — 0 added, 1 modified, 0 deleted
- `src/content/restaurants` — 3 added, 0 modified, 0 deleted
- `src/content/shops` — 1 added, 0 modified, 0 deleted

`pnpm check` passed.
