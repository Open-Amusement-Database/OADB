# PACA manufacturer enrichment (2026-11-23)

## Applied (representative)

- **OK Corral** — `splash-mountain` → Reverchon; defunct `montagnes-du-grand-canyon` → Pinfari (Wikipedia FR coaster table).
- **Magic Park Land** — `strom` → Pinfari; `les-rapides-de-louest` → Reverchon; `lucky-corral` → Soquet (Wikipedia FR).
- **Parc Spirou** — `boule-et-bill-deboulent`, `spirou-parade` → Preston & Barbieri; `rantanplan` → Zamperla (Wikipedia FR).
- **Azur Park** — `crazy-mouse` → Reverchon; `atmosfear` → Technical Park (Wikipedia FR).
- **Antibes Land** — `ai-ron-jet-fighter`, `air-one-maxxx` → Technical Park (park-press pages). Official `og:description` text on 22/26 rides; heights on 6 rides with on-page « Hauteur min. ».

## Blocked / dependency

| Entity | Field | Evidence | Next step |
|--------|-------|----------|-----------|
| Rapides du Colorado (OK Corral) | manufacturerIds | Wikipedia FR → Van Egdom | Create `van-egdom` org |
| Spirou dark rides / tunnels | manufacturerIds | Wikipedia FR → Simworx | Create `simworx` org |
| Nid des Marsupilamis | manufacturerIds | Wikipedia FR → Ride Engineers Switzerland Roller Ball | Create org |
| Splash Piranha | manufacturerIds | Wikipedia FR → RES Water Jumble | Create `res` org |
| Wild Mouse (Antibes) | manufacturerIds | Official page: height 1m10 only; Mack cited on discovery indexes only | Mack project page or park primary |
| Turtle coaster (Antibes) | manufacturerIds | Coasterpedia → EOS Rides | Primary + `eos-rides` org |
| Luna Park Fréjus roster | manufacturerIds | No Wikipedia FR table; fairground attribution in enthusiast lists only | Owner primary docs |
| Magic Park flats (Rodéo, Speedy, Route 66, Crazy Fly, …) | manufacturerIds | Wikipedia FR table leaves constructor blank | Primary OEM or coordinator forain IDs |
| OK Corral / Spirou / Azur / Fréjus | descriptions/heights | OK Corral and Azur sites behind bot challenges; Spirou per-ride URLs not mapped | Browser fetch or PDF access sheets |

## Not investigated further (acceptable gaps)

- OK Corral: `coffee-time`, `dragon-dance`, `tomahawk`, `tornado`, `white-buffalo`, `little-wild-animals`, `montagnes-sacrees` — no constructor on Wikipedia FR; outdoor play / forain without eligible OEM.
- Antibes: travelling flats (Twister, Musik Express, etc.) — constructor absent from primary sources in this pass.

Ledger: `.oadb-agent/research-runs/fr-2026-11-23/paca-mfr.json`.
