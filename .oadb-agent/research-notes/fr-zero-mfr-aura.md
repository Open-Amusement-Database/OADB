# AuRA zero-mfr pass — follow-ups

Worker `zero-mfr-aura` (2026-11-23). Parks: Parc des Combes `q20669825`, Parc Fenestre `q99528874`, Terra Botanica `q3518517`, France Miniature `france-miniature`, Kid Parc `q3196370`, Parc de la Vallée `q118541190`, Touroparc Zoo `touroparc-zoo` (rides only).

## Applied

- **Manufacturers** only with French Wikipedia park/annual tables, Soquet manufacturer catalog, or regional press (Woodside 66). Removed parallel-worker links that cited the incomplete Combes Wikipedia list without per-ride rows.
- **Descriptions** from official per-ride URLs (Combes, Fenestre Joomla URLs, France Miniature, Kid Parc, Vallée, Terra Botanica).
- **Heights** from official HTML (Combes, France Miniature, Vallée, Touroparc directory). Fenestre height matrix at `parcfenestre.com/preparer-sa-visite` is table-only and not fully parsed.

### Coverage

| Park | ID | Attractions | Mfr | Desc | Height |
|------|-----|------------:|----:|-----:|-------:|
| Parc des Combes | `q20669825` | 22 | 11 | 22 | 11 |
| Parc Fenestre | `q99528874` | 13 | 2 | 13 | 0 |
| Terra Botanica | `q3518517` | 7 | 0 | 7 | 1 |
| France Miniature | `france-miniature` | 10 | 0 | 10 | 8 |
| Kid Parc | `q3196370` | 19 | 2 | 19 | 3 |
| Parc de la Vallée | `q118541190` | 32 | 2 | 32 | 24 |
| Touroparc Zoo | `touroparc-zoo` | 7 | 2 | 7 | 6 |

Ledger: `.oadb-agent/research-runs/fr-2026-11-23/zero-mfr-aura.json`.

## Not linked (eligible evidence missing)

### Parc des Combes

Flats without row in Wikipedia annual tables or park article: Aeroplanes, Escadrille, Montgolfières, Nautic Jet, Petites chaises volantes, Ronde des écureuils, Tyrolienne, Vertingo, Luge d'été (Wiegand product — no eligible row beyond Alpine Coaster), Bis2fly (RES Rides 2027 announced), Carrousel (Concept 1900).

### Parc Fenestre

Le T'es à Bord, Niouk Pearl, Fenes'Tower, tapsis volants, carrousel 1900, etc. — no manufacturer on official pages; Le T'es à Bord opening 2021 lacks French Wikipedia new-install row in tables checked.

### Terra Botanica / France Miniature

Botanical and miniature exhibits are park-built or scenic; do not invent OEMs.

### Kid Parc / Parc de la Vallée

Most family flats lack Wikipedia manufacturer column; 2023 « Grande roue des Pirates » (Technical Park) does not map clearly to `la-tour-de-chute-2-kid-parc` without park confirmation. Chenille Vallée (Pinfari 2020, Vallée) may not match `MAGIC POMME` naming — verify before linking.

### Touroparc

Torrent des Grottes — STY Waterparks appears on Turkish manufacturer project list (discovery); no OADB org. Monorail, tacots, carrousel — no primary OEM.

## Dependency requests (coordinator)

| Need | Evidence | Link after create |
|------|----------|-------------------|
| **Concept 1900** | Carrousels 1900 Fenestre + Touroparc | `le-carrousel-1900-*` |
| **STY Waterparks** (or withhold) | Manufacturer project portfolio lists Touroparc | `torrent-des-grottes-touroparc-zoo` only if primary corroborated |
| **Pinfari** (if Chenille identity confirmed) | 2020 dans les parcs — Chenille Vallée | candidate coaster at Vallée |

## Heights blocked

- **Fenestre** — numeric tiers on `preparer-sa-visite` (Tailles/Âges anchor); needs structured scrape or PDF.
- **Kid Parc** — many listing pages without cm bands.

## Scripts

- `apply-zero-mfr-aura.mjs` — manufacturers + first fetch pass
- `apply-zero-mfr-aura-pass2.mjs` — descriptions/heights cleanup (Fenestre, Vallée, Kid, FM)
