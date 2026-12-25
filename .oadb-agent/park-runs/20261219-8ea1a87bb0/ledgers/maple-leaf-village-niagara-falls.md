# Maple Leaf Village Amusement Park (`maple-leaf-village-niagara-falls`)

## Research checklist

### Park research
- [x] `identity` Resolve park identity and duplicates
- [x] `status` Verify operating status
- [x] `disposition` Check for permanent closure or a primarily water park

## Findings

### Disposition and permanent closure evidence

- **Historical deferral (`--defer historical`):** Checked 2026-12-24 on assignment base `1459b5c69f8d67706b4f3b3cedda3ac688623c6c` for the Canada queue (`Review all parks in Canada`). Maple Leaf Village Amusement Park (`maple-leaf-village-niagara-falls`, duplicate of `q6753939` / Wikidata `Q6753939`) was a former outdoor amusement park and shopping/entertainment complex near the Rainbow Bridge and Clifton Hill in Niagara Falls, Ontario, Canada. Permanent closure takes queue priority over water-park screening and halts this assignment before attraction inventory, transfer edits, duplicate merges, Commons image review, and publishability assessment.
- **Dry amusement park and entertainment complex (not a water park):** [Amusement Park Historical Society of Niagara (APHAN): Maple Leaf Village Amusement Park](https://www.aphan.ca/mlvp.php), [APHAN: Maple Leaf Village Chance Turbo](https://www.aphan.ca/mlvpturbo.php), [Coaster Enthusiasts of Canada: Closed Canadian Parks](http://cec.chebucto.org/ClosPark/Maple.html), and [Niagara Falls Public Library item 302270](https://nfpl.historicniagara.ca/s/All/item/302270) establish a dry carnival-style amusement park (flat rides including the Chance Turbo, Giant Wheel, carousel, bumper cars, kiddie rides, games, and walk-through *Showboat* funhouse) paired with an indoor shopping mall, museums, theatre, and observation tower, with no water-park presentation.
- **Permanent closure, ride liquidation, and Casino Niagara redevelopment:**
  - [Niagara Falls Museums (The Exchange): The History of the Casino Niagara Property (archived 2 August 2025)](https://web.archive.org/web/20250802150506/https://nfexchange.ca/museum/discover-our-history/history-notes/the-history-of-the-casino-niagara-property) traces the parcel from the former Oneida silverware factory to Maple Leaf Village and Park (plans early 1977, $22 million project, grand opening June 21, 1979), documents severe tax problems in the late 1980s and early 1990s and receivership in January 1993, notes the ride auction and subsequent sale/closure of Village stores, and records Ontario's November 1995 casino announcement, April 1996 site selection, April 20, 1996 groundbreaking, and December 9, 1996 opening of interim Casino Niagara.
  - [Niagara Falls Public Library item 302270 (March 1993)](https://nfpl.historicniagara.ca/s/All/item/302270) documents Ken Jones Jr.'s March 1993 photograph of the dismantled Chance Turbo packed onto two trailers at the end of Maple Leaf Village's final season.
  - [APHAN: Maple Leaf Village Amusement Park](https://www.aphan.ca/mlvp.php) and [APHAN: Maple Leaf Village Chance Turbo](https://www.aphan.ca/mlvpturbo.php) document York Hanover Hotels' bankruptcy, the post-1992 ride auction and dispersal (including the Giant Wheel sold for $560,000.00 to Asia, Tea Cups to Darien Lake, and Chance Turbo to Old Indiana Fun Park and later Conneaut Lake Park), and conversion of the empty mall into Casino Niagara.
  - [Coaster Enthusiasts of Canada: Closed Canadian Parks](http://cec.chebucto.org/ClosPark/Maple.html) corroborates the May 1979 opening, closure after the 1992 season, early 1993 ride auction, and conversion of the former amusement area into Casino Niagara's parking lot in 1996. (As also noted in `.oadb-agent/park-runs/20261219-8ea1a87bb0/ledgers/q6753939.md`, secondary sources place final mall closure in 1995.)
  - [Casino Niagara: About Us](https://casinoniagara.com/about.html) (copyright 2026) confirms Casino Niagara (`5705 Falls Ave, Niagara Falls, ON L2E 6T3, Canada`, governed by Ontario Lottery and Gaming Corporation and operated by Mohegan) remains actively operating on the redeveloped site after opening on December 9, 1996.

### Duplicate check and disambiguations

- **Confirmed duplicate park record (`parks/q6753939`), NOT merged during deferral (`merges: []`):** `src/content/parks/maple-leaf-village-niagara-falls.json` (`Maple Leaf Village Amusement Park`, `draft: true`, `status: "defunct"`, row 21 in `run.json`) and `src/content/parks/maple-leaf-village-q6753939.json` (`Maple Leaf Village`, `draft: true`, `status: "defunct"`, Wikidata `Q6753939`, row 20 in `run.json`, already deferred to `historical` in receipt `1459b5c69f8d67706b4f3b3cedda3ac688623c6c`) represent the exact same defunct amusement park in Niagara Falls, Ontario. Both records draw on APHAN's Maple Leaf Village documentation (`https://www.aphan.ca/mlvp.php` and `https://www.aphan.ca/mlvpturbo.php`) and NFPL item 302270 (`https://nfpl.historicniagara.ca/s/All/item/302270`), with `attractions/old-indiana-turbo` referencing `maple-leaf-village-niagara-falls` in `history` and `attractions/darien-lake-tea-cups` referencing `q6753939` in `history`. No merge, deletion, or reference redirect is applied during this deferral because `scripts/park-desk/finish.py` and `scripts/park-desk/runs.py` forbid merges on deferrals (`"A deferral cannot include merges."`), require the deferred park to remain a committed `draft: true` record, and `q6753939` is deferred rather than fully resolved. In the historical pass, merge with `--merge parks/maple-leaf-village-niagara-falls parks/q6753939`, retaining `parks/q6753939` and redirecting `attractions/old-indiana-turbo` `history` `parkId` values from `maple-leaf-village-niagara-falls` to `q6753939`.
- **Search scope:** Checked `.oadb-agent/park-runs/20261219-8ea1a87bb0/run.json`, `state.json`, keyword scans across `src/content/parks/` for `maple`, `niagara`, `clifton`, `oneida`, and `frontier`, all `src/content/*/*.json` files for references to `maple-leaf-village-niagara-falls`, `q6753939`, and `Q6753939`, `sources.py inventory maple-leaf-village-niagara-falls`, `.oadb-agent/reports/unmatched-rides/canada.md`, `.oadb-agent/research-notes/`, `.oadb-agent/research/excluded-venues/`, and prior ledgers. No additional duplicate park exists.
- **Disambiguations:**
  - `parks/q1043956` (Marineland of Canada, Niagara Falls, ON): distinct park in Niagara Falls.
  - `parks/q92327193` (Crystal Beach Park, Crystal Beach, ON, defunct): distinct former Ontario amusement park and reported origin of Maple Leaf Village's Allan Herschell boat ride and Mack car carousel.
  - `parks/q6774786` (Niagara Amusement Park & Splash World, Grand Island, NY, US): distinct park across the Niagara River.
  - Excluded venue `fallsview-indoor-waterpark-q5432560` (`.oadb-agent/research/excluded-venues/2026-11-17/parks/fallsview-indoor-waterpark-q5432560.json`): distinct indoor water park in Niagara Falls.
  - Operating Casino Niagara and neighboring Clifton Hill attractions (including Skylon Tower and Niagara SkyWheel) are distinct operating venues.

### Reviewed records, changes applied, and prior notes

- `src/content/parks/maple-leaf-village-niagara-falls.json`: kept `id` (`"maple-leaf-village-niagara-falls"`), `slug` (`"maple-leaf-village-niagara-falls"`), `draft: true`, `name` (`"Maple Leaf Village Amusement Park"`), `status: "defunct"`, `address`, and both existing `sources` entries verbatim. Appended 4 verified sources (`nfexchange.ca` Wayback capture, `aphan.ca/mlvp.php`, `casinoniagara.com/about.html`, and `cec.chebucto.org/ClosPark/Maple.html`) documenting permanent closure, Casino Niagara redevelopment, and the duplicate match to `q6753939`. No `openQuestions` were present.
- `src/content/parks/maple-leaf-village-q6753939.json`, `src/content/attractions/old-indiana-turbo.json`, and `src/content/attractions/darien-lake-tea-cups.json`: inspected and left untouched under deferral.
- Existing OADB inventory (`sources.py inventory maple-leaf-village-niagara-falls`): 0 current attractions, 1 outward transfer (`attractions/old-indiana-turbo`, `parkId: "q7084273"`, `status: "removed"`, `draft: false`).
- Prior workspace files inspected and left untouched under deferral:
  - `.oadb-agent/research-notes/conneaut-lake-park-us-audit.md`: notes the Chance Turbo reached Conneaut Lake Park as inactive equipment and leaves Maple Leaf Village and Old Indiana operating history to their audits.
  - `.oadb-agent/research-archive/historical-parks/q7084273.md`: documents the Turbo photographs in Ontario and Indiana and explains why the draft venue record was created for `old-indiana-turbo`.
  - `.oadb-agent/park-runs/20261219-8ea1a87bb0/ledgers/q6753939.md`: earlier historical deferral receipt (`1459b5c69f8d67706b4f3b3cedda3ac688623c6c`) documenting the same venue and full remaining-work checklist.
  - `.oadb-agent/park-runs/20261203-9750522809/ledgers/q3016111.md`: documents `darien-lake-tea-cups` moving from `q6753939` after 1992 and appearing at Darien Lake by 1996.
  - `.oadb-agent/research-archive/wikipedia-installations/combined-queue.json` and `.oadb-agent/research-archive/wikipedia-installations/flat-b-inventory.json`: reference Maple Leaf Village for Huss Rainbow serial `47724` before Playland Vancouver.
  - `.oadb-agent/reports/unmatched-rides/canada.md`: no entry for `maple-leaf-village-niagara-falls` or `q6753939`.

### Remaining work for the historical pass

Attraction inventory, transfer edits, duplicate merge, Commons image review, and publishability assessment were stopped under the deferral rule. Remaining work:

1. **Merge duplicate park record:** Retire `parks/maple-leaf-village-niagara-falls` into retained `parks/q6753939` (`--merge parks/maple-leaf-village-niagara-falls parks/q6753939`) and redirect `attractions/old-indiana-turbo` `history` `parkId` values from `maple-leaf-village-niagara-falls` to `q6753939`.
2. **Complete historical audit on retained `parks/q6753939`:** Follow the remaining checklist documented in `.oadb-agent/park-runs/20261219-8ea1a87bb0/ledgers/q6753939.md` (reconcile opening, closure, receivership, mall closure, and Casino Niagara opening dates; verify operating-era address, OSM footprint, timezone, and `administrativeHierarchy`; verify ownership and operator history; reconcile the full historical attraction and transfer inventory including `old-indiana-turbo`, `darien-lake-tea-cups`, Huss Rainbow, and other documented rides; run Wikimedia Commons image review; and assess publishability while keeping `draft: true` until complete).

### Source access limitations (non-blocking)

- All 6 cited sources opened directly via `pnpm research:fetch` (using the August 2, 2025 Wayback Machine capture for Niagara Falls Museums / The Exchange). None blocked deferral verification.

## Assignment summary

Assignment base `1459b5c69f8d67706b4f3b3cedda3ac688623c6c`.
Deferred to historical.
- `src/content/parks` — 0 added, 1 modified, 0 deleted

`pnpm check` passed.
