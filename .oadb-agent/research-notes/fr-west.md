# France west group — open items

## All parks

- **Commons images:** Import blocked by HTTP 429 from Wikimedia on 2026-11-23 (`File:Plumelin_-_Kingoland_02.jpg`, `File:Lanhélin_-_Cobac_Parc_-_Vue_générale_01.jpg`). Retry imports with backoff; candidates located via Commons API search.
- **Operator / owner organizations:** No in-repo organization records linked on any west park; need coordinator to create or match French operating companies before `operatorOrganizationId` / ownership lanes can close.
- **Ride model & manufacturer classification:** Rosters have baseline identity/sources only; RCDB/manufacturer pages not systematically audited for coasters/towers (Excalibur, Tremor, Vertika, Gravity, Papéa coasters, etc.).
- **Park regions:** No official area map audit performed; `enclosingParkRegionId` unset on all new attractions.
- **OSM attraction coordinates:** Overpass endpoint timed out or at capacity; per-ride `location` not populated.

## Cobac Parc (`q2981127`)

- Excluded from roster: **L'Arche de Coby** (Île enfants animal encounter), **Le Celtic Golf** (mini-golf). Confirm whether **Le Santa Maria** wooden play ship should stay as a kiddie ride.
- Height restrictions and manufacturer IDs not applied from official pages.

## Kingoland (`q20669792`)

- No dedicated per-attraction URLs on the live site; entire roster sourced from https://kingoland.com/attractions/ listing. Excluded: Danse des mascottes (show), Adventure Mini Golf, Salle de Jeux, Moon Walk, Mamamia, Astro Kids, Accro Kids (playgrounds/ancillary).
- **Kingoland** park record still missing street address / postal code (only locality).

## La Récré des 3 Curés (`q3212567`)

- Excluded: photos humoristiques, jeux couverts, châteaux gonflables, Royaume de Margaux, Bassins pour enfants (`1076`), bataille d'eau.

## Papéa Parc (`q3362986`)

- Excluded **Le Spectacle** (show). **La Volière** retained as exhibit/ride TBD — may be `exhibit` not `ride`.
- **Le Village Western** may be a themed area rather than a single ride; needs map placement.

## Parc des Naudières (`q133932822`)

- Roster built from univers pages (shared URLs for multiple attractions on one page). Excluded spectacles, mini-golf, piscines à balles, Kids Land, Maison Ameco, mini-ferme (live animals), zone aquatique/plage as non-mechanical areas unless split into distinct rides later.
- Several gonflable names inferred from home/univers copy; confirm 2026 HollyWeen naming vs. site.

## Le Village Gaulois (`q121422383`)

- Small activity park (6 mechanical/activity stations); no Wikidata P625 — coordinates approximated from OSM relation centroid pending verification.
- Seasonal July–August operation per municipal source; attraction-level seasonal status not modeled.
