# France north group — open backlog

## Frozen / do not edit this run

- **Parc Bagatelle** (`q3363781`) — manufacturer pass **`7de53a1b`**.
- **Le Fleury** (`q51880358`) — **`51f7b7a3`**.
- **Parc Astérix** (`q377592`) — out of scope.
- **Dennlys Park** (`q3023222`) — stays `draft: true`.

## Manufacturer commits on `main` (do not re-touch classified rows)

| Park | Commit | Notes |
|------|--------|--------|
| Parc Saint-Paul | `c733f907` | 11+ rows; Wood has Gravity Group sources but **no** `manufacturerIds` (no org). |
| La Mer de Sable | `97010389` | Silver Mountain → Vekoma **`junior-coaster`** family (not 335 m); Wild Buffalo GCII. |
| Parc Ange Michel | `4d2f8845` | Six rides from official constructeur copy. |
| Parc du Bocasse | `03439066` | Samba Tower 8, Jurassic Twister, Galleon baseline. |
| Festyland 1066 | `af3e9509` | Wikidata Soquet lead; no `manufacturerIds`. |

## Source rule

Apply only with **park, manufacturer, trade publication, or Wikidata**. FPW/RCDB/Coasterpedia → discovery. `rideModel: unknown` unless variant is established. No new org/ride-model rows → **`dependencyRequests`**: **Soquet**, **Gravity Group**, **Preston**, **DAL**.

## Uncommitted extensions (2026-11-23 session)

- **Festyland:** `piratak-festyland` — Technical Park Jumping Ship (`global-europe` table).
- **Bocasse:** `sidecar-factory` (TP Sidecar); `orochi` (Vekoma ref → `vekoma-suspended-family-coaster-450`); `family-swinger`, `barnyard`, `sky-tower` (ParcPlaza 2013 Zamperla batch); `splash-o-saure` — Soquet source only (org dependency).
- **Still open:** MDS family flats; Saint-Paul Preston/DAL/Gravity; Bocasse Fort d’Odin (Soquet needs non-RCDB corroboration); Flying Twist slug map; Festyland beyond Pirat’ak/1066.

## Commons

Not run for these parks this pass.

## Validation

`pnpm validate:data` — **passed** after uncommitted patches.
