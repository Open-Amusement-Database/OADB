# Japan — USJ + Fuji-Q (2026-11-28)

## Fuji-Q — Fujiyama manufacturer

- **Entity/field:** `q788077` `manufacturerIds`
- **Gap:** TOGO built Fujiyama (Wikipedia + RCDB); no `togo` org in `src/content/organizations/`.
- **Evidence:** https://en.wikipedia.org/wiki/Fujiyama_(roller_coaster)
- **Next:** Coordinator creates TOGO org, then add `manufacturerIds`.

## Fuji-Q — ZOKKON manufacturer

- **Entity/field:** `q119156676` manufacturer / ride model
- **Gap:** Official Fuji-Q page confirms ride type; manufacturer not established from primary source this run.
- **Evidence:** https://www.fujiq.jp/attraction/
- **Next:** Official spec sheet or manufacturer press release; avoid RCDB-only classification.

## Fuji-Q — Attack on Titan THE RIDE

- **Missing entity** at `q1192174`; official directory lists 進撃の巨人 THE RIDE; `q11221395` Gundam marked defunct.
- **Evidence:** https://www.fujiq.jp/attraction/
- **Next:** Add attraction with Wikidata/Japanese article QID when API rate limit allows.

## Fuji-Q — Red Tower / Panic Rock / Thomas Land

- **Gap:** Listed on official directory; no OADB records yet.
- **Evidence:** https://www.fujiq.jp/attraction/
- **Next:** Inventory pass for secondary-thrill and Thomas Land areas (Wikidata items if available).

## USJ — park geography

- **Entity/field:** both parks `administrativeHierarchy`, `geo.lat`/`lng` normalized
- **Gap:** Prefecture known via `administrativeRegionLevel1`; OSM hierarchy lane blocked for workers (Nominatim).
- **Next:** Coordinator `location:parks` apply for `universal-studios-japan-q1375103` and `fuji-q-highland-q1192174`.

## USJ — inventory tails

- **Gap:** Paid game booths (Space Killer, Banana Cabana, boardwalk games), Wand Magic, and some seasonal-only Cool Japan installs not modeled.
- **Evidence:** ja.wikipedia attraction list vs Express Pass regular lineup
- **Next:** Decide whether carnival games belong in attraction inventory or separate amenity taxonomy.

## Commons — Eejanaika

- **Field:** `q1295262` images
- **Gap:** `File:Eejanaika_coaster_FujiQ_1024.jpg` uses CC BY 2.5 (importer rejected).
- **Next:** Search alternate CC BY-SA 3.0+ or CC0 installation photos.

## Historical ride identities

- **Fuji-Q — Angler**. A [March 2008 site account](https://geo.d51498.com/kawasima_kikuo/sub28.html) identifies the X-Dome simulator before Gundam The Ride as Angler. Check contemporary operator documents for its installation and whether the conversion retained the original ride hardware.
- **USJ — Space Fantasy The Ride**. The [operator’s Swordsmith Village release](https://www.usj.co.jp/company/company_e/news/2024/0513/) identifies the underlying coaster. Reconcile its permanent identity and temporary programmes in a USJ inventory pass.
