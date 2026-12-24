# SW France parks — manufacturer / height / description pass (2026-11-23)

Eight exclusive parks: Walygator Sud-Ouest, Fabrikus World, Jacquou Parc, Kid Parc, La Coccinelle, Parc de la Vallée, Animaparc Occitanie, Fraispertuis City.

Rosters committed; parks remain `draft: false`. This pass adds manufacturers (existing orgs only), official descriptions, and height restrictions where primary or Wikipedia FR trade corroboration supports them.

## Coverage (after pass)

| Park | ID | Attractions | Mfr | Descriptions | Heights |
|------|-----|------------:|----:|-------------:|--------:|
| Walygator Sud-Ouest | `q2677029` | 37 | **16**/37 | 37 | 26 |
| Fraispertuis City | `q950545` | 37 | **29**/37 | 30 | 35 |
| Fabrikus World | `q3060716` | 21 | **4**/21 | 21 | 19 |
| Animaparc Occitanie | `q123125629` | 24 | **3**/24 | 24 | 19 |
| Jacquou Parc | `q118530818` | 22 | **1**/22 | 22 | 16 |
| La Coccinelle | `la-coccinelle` | 16 | **2**/16 | 16 | 0 |
| Kid Parc | `q3196370` | 19 | **0**/19 | 19 | 3 |
| Parc de la Vallée | `q118541190` | 32 | **0**/32 | 32 | 0 |
| **Total** | | **208** | **55** | **198** | **118** |

Commons: skipped (campaign 429 backoff).

## Evidence used

- **Wikipedia FR** park articles: Walygator Sud-Ouest, Fraispertuis City, Fabrikus World, La Coccinelle (Gironde); annual tables 2019 / 2023 / 2026 for one-offs.
- **Official per-ride pages** (descriptions + access heights): all parks with URL in `sources`.
- **Trade press**: Parkerlebnis 2020 Animaparc opening (Twister Colorado, Wild Tower → `sbf-visa-group`).
- **Mirapolis Wikipedia**: Gabarots → Mack Rides Sea Storm at Jacquou Parc.

## Notable applies

### Walygator Sud-Ouest

Dry-park inventory from Wikipedia: Vekoma Boomerang, Zierer Coccinelle, Zamperla Mine de Thor, Gerstlauer Titan, Intamin Radja River, Reverchon Drakkar, Preston & Barbieri Splash Battle, Huss pirate ship + Dark Tower, Soquet Express Tour / Melody Road, SBF Bubble Up / Crazy Bus / Midgar, Zamperla Chaises volantes, Mack Tea Cup.

**Open:** Aqualand slides (ProSlide / Aquakita — no OADB org), Aquachutes (Van Egdom — no org), tow rides, carousels, 4-D/holographic, playgrounds without citable OEM.

### Fraispertuis City

Wikipedia manufacturer table + prior Soquet/Vekoma links: 29 flats/coasters linked including Zamperla family row, Bertazzon bumpers/carousel, Fabbri pirate ships, Intamin Golden Driller, Technical Park Draisines / El Molcajete, Severn Lamb Express, Zierer Ours'Hauts (2026 table).

**Blocked:** `cactus-fraispertuis-city` — Wikipedia cites Bear Rides / `swiss-rides`; official page names height only, no OEM (per coordinator rule: no link without primary).

**Still without mfr:** `geyser-city`, `hissez-haut`, `joly-jumper`, `le-rio-grande`, `baby-boules`, `rodeo`, custom play areas — no row in Wikipedia table.

### Fabrikus World

Wikipedia: Vekoma Euroloop, Mack Eurospeed, Interlink Mouse Coaster, Reverchon Crazy River (`bumper-boat`). Other flats lack encyclopedic manufacturer column.

### Animaparc

SBF Far West Express (2019 wiki), Twister Colorado + Wild Tower (2020 Parkerlebnis). Remaining roster: zoo, nets, carousels, small flats — no manufacturer in eligible sources checked.

### Jacquou / Kid Parc / Vallée / Coccinelle (thin mfr)

Only **les-gabarots-jacquou-parc** (Mack), **le-train-de-la-mine** + **lexploreur-la-coccinelle** (Soquet / Emmeln via wiki). Kid Parc Grande roue des Pirates (`technical-park`) is **not** in current roster under that name — do not invent mapping to `la-tour-de-chute-2-kid-parc`.

Descriptions/heights filled from official sites where pages exist; Vallée/Coccinelle/Kid Parc height markup is often absent on listing pages.

## Coordinator dependency requests

| Org / item | Targets | Blocker |
|------------|---------|---------|
| Van Egdom | `aquachutes-walygator-sud-ouest` | No org |
| ProSlide / Aquakita | Walygator aquatique slides | No org |
| `omes` (or equivalent) | `ptits-moussaillons-fraispertuis-city` | Wikipedia names Omes |
| Alterface | Ciné Desperados (not separate JSON ride) | N/A |
| `swiss-rides` | `cactus-fraispertuis-city` | Needs primary OEM citation beyond Wikipedia |
| Kılıç Lunapark | Fabrikus Brucomela (2024) | Not in OADB roster filename |
| Kid Parc | `la-tour-de-chute-2-kid-parc` vs 2023 wiki “Grande roue des Pirates” | Identity/roster alignment |

## Validation

`pnpm validate:data` passed 2026-11-23 after owned attraction edits.

## Script artifact

One-off batch: `.oadb-agent/research-runs/fr-2026-11-23/apply-sw-enrich.mjs` (manufacturer map + official fetch). Jacquou descriptions corrected with per-ride HTML pass same day.
