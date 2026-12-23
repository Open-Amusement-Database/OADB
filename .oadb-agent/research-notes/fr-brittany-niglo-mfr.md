# Brittany + Nigloland — manufacturer / enrichment backlog

Worker `brittany-niglo-mfr` (2026-11-23). Parks: Cobac `q2981127`, Kingoland `q20669792`, Récré des 3 Curés `q3212567`, Papéa `q3362986`, Naudières `q133932822`, Nigloland `q3341433` (Walygator GE excluded).

## Applied this pass

- Official or Wikipedia-backed **descriptions** on all **163** operating attractions in scope (Kingoland from FR Wikipedia zone inventory where the site has no per-ride URLs).
- **`heightRestrictionCm`** from official pages (Cobac, Papéa, Récré, Nigloland) or Kingoland directory tiers; Récré **26/26** complete after Vertika / Tremor / Jeepo'Dino fixes.
- **`manufacturerIds`** only where French Wikipedia (or `2011 dans les parcs de loisirs` for Naudières Roller Coaster → Zierer) matches an existing org.

### Coverage (after pass)

| Park | Attractions | Mfr | Desc | Height |
|------|------------:|----:|-----:|-------:|
| Cobac | 21 | 1 | 21 | 19 |
| Kingoland | 36 | 11 | 36 | 30 |
| Récré 3 Curés | 26 | 17 | 26 | 26 |
| Papéa | 32 | 21 | 32 | 28 |
| Naudières | 24 | 1 | 24 | 3 |
| Nigloland | 24 | 19 | 24 | 22 |

Ledger: `.oadb-agent/research-runs/fr-2026-11-23/brittany-niglo-mfr.json`.

## Dependency requests (coordinator)

| Org / need | Attractions | Evidence |
|------------|-------------|----------|
| **concept-1900** | `le-carrousel-1900-cobac-parc`, `le-carrousel-1900-papea-parc`, `le-p-tit-poussin-papea-parc`, `le-carrousel-la-recre-des-3-cures` | FR Wikipedia park tables |
| **Van Egdom** | `l-039-aquatico-la-recre-des-3-cures`, `le-niagara-la-recre-des-3-cures` | FR Wikipedia — Récré |
| **EOS Rides** | `maranello-twist-kingoland` | FR Wikipedia — Kingoland (2023) |
| **Safeco** | `le-valador-papea-parc` | FR Wikipedia — Papéa |
| **Royo** | `le-circuit-24-papea-parc` | FR Wikipedia — Papéa |
| **J&J Amusements** | `a-l-abordage-papea-parc` | FR Wikipedia — Papéa |
| **Edsun** | `luge-parc-des-naudieres` | Coasterpedia + `2011 dans les parcs de loisirs` relocation table (discovery); confirm before org |

## Open without org (eligible org missing or no primary attribution)

- **Cobac** — Excalibur, Tempête, Carrousel 1900, family flats: no manufacturer on Cobac official pages or FR Wikipedia inventory beyond Corsaire (Soquet).
- **Kingoland** — Maranello Twist (EOS), Caravelles, Octopus Splash, Crazy Taxi, Nasa Rescue, Philéas & Cie, Bully's, Bumpers Splash, Tacots, Tit'autos, Repère des Pirates, etc.
- **Naudières** — All but Roller Coaster (Zierer): no Wikipedia park article; Guide-O-Parc lists several “Inconnu”.
- **Nigloland** — `envol-des-papillons-q131342860`, `ferme-dantonin-nigloland`, `circuit-de-nigloland-nigloland`, `balade-des-herissons-nigloland`, `maison-de-niglo-q136787494` (exhibit): FR Wikipedia lists ride type but not constructor for these five.

## Heights blocked / thin sourcing

- **Naudières** — `lesnaudieres.com` uses **univers** pages; height tiers appear only for a subset of Adrénaline attractions (3 files updated). No park-wide taille PDF located.
- **Cobac** — `le-labyrinthe-de-coby-cobac-parc`, `le-sentier-des-druides-cobac-parc`: adventure walks; no ride height bands on official pages.
- **Kingoland** — Ciné 6D, Kingo Express, Parcaboul, Repère des Pirates (no cm on directory listing).

## Scripts (reproducible)

- `apply-brittany-niglo-mfr.mjs` — primary fetch + mfr map
- `apply-brittany-pass2.mjs` — Cobac description cleanup, Kingoland copy, Naudières/univers, Vertika URL fix

`pnpm validate:data` passed after edits.
