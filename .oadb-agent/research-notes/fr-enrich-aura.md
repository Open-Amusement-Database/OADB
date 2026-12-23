# Science / AuRA enrichment — open follow-ups

## Cross-cutting

- **Commons images:** Not imported this pass (parallel 429 risk; coordinator lane).
- **Futuroscope manufacturers / models:** Most motion simulators and custom builds lack eligible org links; use manufacturer press pages or ride-research audit before linking.
- **zero-mfr-aura (2026-11-23):** Combes 11/22 mfr; Fenestre 2/13; Kid/Vallée/Touroparc thin mfr; Terra + France Miniature intentionally 0 mfr. Ledger: `zero-mfr-aura.json`, notes: `fr-zero-mfr-aura.md`.
- **Fenestre heights:** `preparer-sa-visite` table still not ingested; Combes/Vallée/FM heights largely from official HTML.

## Walibi Rhône-Alpes (`q258524`)

- **Timber:** Manufacturer **The Gravity Group** — no organization record; link `manufacturerIds` after coordinator creates org.
- **Flats roster:** Wikipedia section 7 and RCDB remain discovery-only for Mondial/Vekoma flats (Totem done → `s-s-worldwide`).

## Le PAL (`q3225108`)

- **Remaining flats:** King Kong, Chaises volantes, Caravelles, etc. need Wikipedia §7 row or INA / manufacturer citations before `manufacturerIds`.
- **3 rides without height on official pages:** verify on PDF chart or in-park signage.

## Vulcania (`q1475214`)

- **Heights applied** for six cinema/simulator rows from [consignes-des-attractions](https://www.vulcania.com/consignes-des-attractions/) matrix (child-height bands).
- **Draisiennes de Tambora, Machine de Terre, Ouragan, Planète dévoilée, Aventure volcano sidérale:** no row in height matrix — use coordinator or onsite chart.

## Futuroscope (`q1475660`)

- **3 attractions** still without official height on crawled pages (directory-only or missing “Taille min” block).
- **Manufacturer pass:** withheld except where park operator press or RCDB confirms existing org (e.g. Intamin coasters already elsewhere in OADB).

## Dependency requests (coordinator)

| Entity | Evidence | Records to link |
|--------|----------|-----------------|
| **The Gravity Group** | [Walibi FR Wikipedia §4](https://fr.wikipedia.org/wiki/Walibi_Rh%C3%B4ne-Alpes) — *Timber* | `timber-walibi-rhone-alpes.json` → `manufacturerIds` |
| **JoraVision** (scenic, not ride mfr) | [Vulcania FR Wikipedia](https://fr.wikipedia.org/wiki/Vulcania) — *Volcans sacrés* scenic | optional `companiesInvolved` if modeled |
