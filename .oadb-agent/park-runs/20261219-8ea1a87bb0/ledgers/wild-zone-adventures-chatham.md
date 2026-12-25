# Wild Zone Adventures at Wheels Inn (`wild-zone-adventures-chatham`)

## Research checklist

### Park research
- [x] `identity` Resolve park identity and duplicates
- [x] `status` Verify operating status
- [x] `disposition` Check for permanent closure or a primarily water park

## Findings

### Disposition and permanent closure evidence

- **Historical deferral (`--defer historical`):** Checked 2026-12-24 on assignment base `bd62ee8f3285642ab805375ae1b5c1d490b59f11` for the Canada queue (`Review all parks in Canada`). Wild Zone Adventures at Wheels Inn (`wild-zone-adventures-chatham`, Chatham, Ontario, Canada) permanently closed in mid-2009 (followed by the wider Wheels Inn hotel in 2010), had its amusement rides dismantled and sold or relocated, and was redeveloped into the Chatham-Kent John D. Bradley Convention Centre, Holiday Inn Express & Suites Chatham South, and Cascades Casino Chatham. Permanent closure takes queue priority over water-park screening and stops this assignment before attraction inventory, transfer edits, Commons image review, and publishability assessment.
- **Dry indoor and outdoor amusement park identity (not a water park):** The [Wayback Machine archive of wildzone.com (May 17, 2008)](https://web.archive.org/web/20080517060822/http://www.wildzone.com/) and [Wayback Machine archive of wheelsinn.com (February 27, 2009)](https://web.archive.org/web/20090227054521/http://www.wheelsinn.com/) present Wild Zone Adventures as an on-site indoor and outdoor mechanical amusement park (*Endicott Emerald Mine* roller coaster, *Ferris Wheel*, *Gravity Skimmers*, *International Air Race*, *Magic Flying Bus*, *Whirling Dervish*, *Laser Rescue*, *El Laberinto de Cristal* mirror maze, *Bongo Bounce*, *Zig Zag Adventures*, *Gorilla Golf*, *Games Reserve*, *Wild Zone Too Outdoor Adventures* with go-karts and bumper boats, and *Bowling Centre*) within the 65,000 sq ft recreation complex, distinct from the hotel Atrium's indoor twin waterslides. Permanent closure also takes queue priority over water-park screening.
- **Permanent closure, ride dismantling/relocation, and site redevelopment:**
  - The [Wayback Machine archive of wheelsinn.com (August 31, 2009)](https://web.archive.org/web/20090831125653/http://www.wheelsinn.com/) and [Wayback Machine archive of wheelsinn.com (December 7, 2009)](https://web.archive.org/web/20091207195827/http://www.wheelsinn.com/) omit Wild Zone Adventures completely and describe only hotel rooms, dining, indoor pool, twin 100' waterslides, fitness facility, and games area, corroborating the mid-2009 closure of the amusement park. Live `https://www.wheelsinn.com/` returned an empty HTTP 200 body and live `https://www.wildzone.com/` failed with HTTP 525.
  - [Daily Commercial News (April 28, 2011, archived December 16, 2019)](https://web.archive.org/web/20191216055401/https://canada.constructconnect.com/dcn/news/projects/2011/04/wheels-inn-now-reborn-as-chatham-ontario-convention-centre-dcn044130w) quotes Brad-Lea Meadows Ltd. president Dean Bradley, municipal project manager Ron Stead, and ADA Architects partner Steve Berrill confirming closure of the 63,000 sq ft indoor amusement park, ride dismantling by Carter Shows Ltd. (most rides sold to a broker in Tennessee, with the roller coaster and Ferris wheel stored in shipping containers on the back lot), interior demolition beginning November 2010, the 2010 opening of the adjacent Holiday Inn Express, and adaptive reuse of the entertainment building shell into the Chatham-Kent John D. Bradley Convention Centre.
  - [Glenwood Springs Post Independent (February 29, 2012, archived May 13, 2012)](https://web.archive.org/web/20120513072538/http://www.postindependent.com/article/20120229/VALLEYNEWS/120229881/1083%26ParentProfile%3D1074) and the [English Wikipedia article Wild West Express Coaster (revid 1348328872)](https://en.wikipedia.org/wiki/Wild_West_Express_Coaster) document the relocation of the junior coaster and Ferris wheel from the former Canadian indoor park to Glenwood Caverns Adventure Park in May 2012 (`glenwood-caverns-wild-west-express` and `glenwood-caverns-mine-wheel`).
  - [Architectural Design Associates Inc.: John D. Bradley Convention Centre](https://www.ada-architect.ca/john-d-bradley-convention-centre-1) confirms the adaptive reuse, renovations, and additions to the former Wheels Inn entertainment building for the Municipality of Chatham (completed 2012), and [Rosati Group: Wheels Inn Conversion Project](https://rosatigroup.com/projects/wheels-inn-conversion-project/) confirms the 72,000 sq ft demolition and conversion of the former Wheels Inn Resort and Wild Zone into a 120-room Holiday Inn Express & Suites.
  - The active [John D. Bradley Convention Centre website](https://ckcc.ca/) and [About Us page](https://ckcc.ca/about/) (copyright 2026) confirm ongoing municipal convention centre operations (over 40,000 sq ft of event space) at 565 Richmond St., Chatham, Ontario N7M 1R2.
  - [The Chatham Voice (March 8, 2018)](https://chathamvoice.com/2018/03/08/old-wheels-inn-land-site-of-new-casino/) quotes Dean Bradley confirming Gateway Casinos' acquisition of the vacant 615 Richmond Street former Wheels Inn parcel for Cascades Casino Chatham (corroborated by the [English Wikipedia article Chatham-Kent](https://en.wikipedia.org/wiki/Chatham-Kent), noting the July 2019 opening of Cascades Casino Chatham).
  - [Roller Coaster DataBase: Wild Zone Adventures](https://rcdb.com/4699.htm) and [Ultimate Rollercoaster: Wild Zone Adventures](https://www.ultimaterollercoaster.com/coasters/parks/wildzone_canada) list Wild Zone Adventures as defunct (with Ultimate Rollercoaster reporting June 30, 2009 as the permanent closure date).

### Duplicate check and disambiguations

- **No duplicate park record (`merges: []`):** Checked `.oadb-agent/park-runs/20261219-8ea1a87bb0/run.json`, `state.json`, all 37 `CA` park files in `src/content/parks/`, all parks within latitudes `41.5` to `43.5` and longitudes `-83.5` to `-80.5`, keyword scans across `src/content/` for `wild-zone`, `wild zone`, `wheels inn`, `wheels`, `chatham`, `bradley`, and `endicott`, `.oadb-agent/reports/unmatched-rides/canada.md`, `.oadb-agent/research-notes/`, `.oadb-agent/reports/park-scope-audit-2026-11-17/decisions.json`, `.oadb-agent/research/excluded-venues/`, and prior run ledgers. Wikidata entity searches for "Wheels Inn", "Wild Zone Adventures", and "John D. Bradley Convention Centre" returned no items.
- **Disambiguations:**
  - `parks/dickens-world-q3026653`: defunct indoor attraction in Chatham, Kent, United Kingdom (`GB`), unrelated.
  - `parks/q93268745` (Storybook Gardens, London, Ontario): distinct operating park in southwestern Ontario.
  - `parks/q2892945` (Glenwood Caverns Adventure Park, Glenwood Springs, Colorado, US): distinct operating US park that received the relocated coaster and Ferris wheel.
  - Current operating successor venues on Richmond Street, Chatham, Ontario (John D. Bradley Convention Centre at 565 Richmond St., Holiday Inn Express & Suites Chatham South at 575 Richmond St., and Cascades Casino Chatham at 615 Richmond St.): non-amusement-park redevelopments occupying the former Wheels Inn site.

### Reviewed records, changes applied, and prior notes

- `src/content/parks/wild-zone-adventures-chatham.json`: preserved `id`, `slug`, `name` (`"Wild Zone Adventures at Wheels Inn"`), `draft: true`, `status: "defunct"`, `address`, `timezone`, `history`, and all 3 existing `sources` entries verbatim. Appended 10 verified `sources` entries documenting the dry amusement park identity, permanent mid-2009 closure, ride dismantling, and site redevelopment. No `openQuestions` were present.
- Existing OADB inventory (`sources.py inventory wild-zone-adventures-chatham`): 0 current attractions, 2 outward relocations (`attractions/glenwood-caverns-mine-wheel` and `attractions/glenwood-caverns-wild-west-express`, both `parkId: "q2892945"`, `status: "operating"`, `draft: false`). Both records were inspected and left untouched under the deferral stop rule.
- Prior workspace files inspected and left untouched under deferral:
  - `.oadb-agent/research-notes/q2892945.md` (line 5): tracks `wild-zone-adventures-chatham` as a draft dependency awaiting exact opening dates, Canadian ride rosters, and older names from hotel brochures and municipal records.
  - Secondary cross-references in `src/content/parks/glenwood-caverns-q2892945.json`, `src/content/attractions/glenwood-caverns-cliffhanger.json`, `src/content/organizations/s-and-mc.json`, and `src/content/parks/celebration-city-q2943892.json` mention Wild Zone Adventures only in source descriptions for the Amusement Today May 2012 survey or Daily Commercial News report.

### Remaining work for the historical pass

Attraction inventory, transfer edits, Commons image review, and publishability assessment were stopped under the deferral rule. Remaining work:

1. **Dates, naming, and scope boundary:** Reconcile Wheels Inn opening (early 1970s / c. 1973) versus Wild Zone Adventures opening (c. 1997 for *Endicott Emerald Mine*); reconcile June 30, 2009 Wild Zone closure versus 2010 Wheels Inn hotel closure versus November 2010 interior demolition versus fall 2011 / 2012 convention centre completion; clarify scope boundary between Wild Zone Adventures (indoor and *Wild Zone Too* outdoor amusement park) and the wider Wheels Inn resort (hotel, Atrium twin waterslides, bowling centre, fitness club, restaurants).
2. **Geography:** Reconcile operating-era address variants (`615 Richmond Street, N7M 1R2` on archived `wildzone.com` and `wheelsinn.com` versus `567 Richmond Street, N7M 5K6` on RCDB and Ultimate Rollercoaster versus post-redevelopment `565 Richmond St.` for the convention centre and `575 Richmond St.` for Holiday Inn Express); verify OpenStreetMap footprint coordinates for the former entertainment building / John D. Bradley Convention Centre and add OSM `administrativeHierarchy`.
3. **Ownership and operation:** Verify legal organization records and dates for Brad-Lea Meadows Ltd. (John D. Bradley founder, Dean Bradley president), Wheels Inn Best Western affiliation, and the Chatham-Kent municipal land/building transfer.
4. **Historical attraction inventory and transfers (not started):** Reconcile the full attraction roster from archived `wildzone.com` (May 17, 2008 and earlier captures), hotel brochures, and municipal records: *Endicott Emerald Mine* / *Runaway Mine Train* (`glenwood-caverns-wild-west-express`), *Ferris Wheel* (`glenwood-caverns-mine-wheel`, verify manufacturer/model and Chatham operating dates), *Gravity Skimmers*, *International Air Race*, *Magic Flying Bus*, *Whirling Dervish*, *Laser Rescue*, *El Laberinto de Cristal* (mirror maze), *Bongo Bounce*, *Zig Zag Adventures*, *Gorilla Golf*, *Games Reserve*, *Wild Zone Too Outdoor Adventures* (*Speed Zone*, *Jungle Rally*, *Spin 'n Splash* bumper boats), *Bowling Centre*, and bumper cars or other rides dismantled by Carter Shows Ltd. and sold via a Tennessee broker. Reconcile `.oadb-agent/research-notes/q2892945.md` item 3 once verified.
5. **Wikimedia Commons media and publishability:** Retry Wikimedia Commons search once CirrusSearch recovers and complete the publishability assessment (`draft: true` retained until then).

### Source access limitations (non-blocking)

- Live `https://canada.constructconnect.com/dcn/news/others/2011/4/Wheels-Inn-now-reborn-as-Chatham-Ontario-convention-centre-DCN044130W` timed out; verified via the December 16, 2019 Wayback Machine capture of the `/projects/2011/04/` canonical URL.
- Live `https://www.wheelsinn.com/` returned an empty HTTP 200 body; live `https://www.wildzone.com/` failed with HTTP 525.
- Live `https://www.ihg.com/holidayinnexpress/hotels/us/en/chatham/xcmtm/hoteldetail` returned HTTP 403; live `https://chatham.cascadescasino.ca/` returned an empty HTTP 202 body.
- Wikimedia Commons CirrusSearch returned `cirrussearch-too-busy-error`.
- None of these blocked historical deferral verification.

## Assignment summary

Assignment base `bd62ee8f3285642ab805375ae1b5c1d490b59f11`.
Deferred to historical.
- `src/content/parks` — 0 added, 1 modified, 0 deleted

`pnpm check` passed.
