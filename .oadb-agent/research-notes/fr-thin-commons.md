# FR thin parks + Commons — backlog

**Scope:** `q3558985`, `q123385278`, `q126286048`, `q125677417`; Commons for Futuroscope / Vulcania / Le Pal / Walibi Rhône-Alpes
**Checked:** 2026-11-23

---

## Parc du Bournat (`q3558985`)

**Applied:** `la-grande-roue-parc-du-bournat` — heritage documentation (Sud Ouest + France 3 + official listing) for the Exposition universelle 1900 grande roue; 2012 anniversary install and 2015 permanent acquisition.

**Still blocked (no apply):** Chenille 1900, Carrousel 1900, Pousse-pousse, Chahut bahut, Papillon, Chevaux galopants — brochure/map names only; no manufacturer or independent provenance beyond generic “1900” marketing copy.

**Publication (nonblocking):** Park remains `draft: false`. Heritage open-air museum character; single documented vintage wheel is representative. Empty remainder is a data gap, not misidentification.

**Next leads:** Park press kit on Chenille restoration; French fairground heritage inventories; `accueil@parclebournat.fr`.

---

## Luna Park La Palmyre (`q123385278`)

**Applied:** Enriched `new-king-luna-park-la-palmyre` — `technical-park` manufacturer (La Nouvelle République operator interview + TURBO KERMIS registry corroboration); 2024 arrival history from official page.

**No new rides:** No other per-ride official URLs or manufacturer-grade press on `lunapark-lapalmyre.fr`.

**Next leads:** Event posts (e.g. King Kong ghost train 2026) once named with independent specs.

---

## Hameau Dubœuf (`q126286048`)

**Applied:** Enriched `mon-beaujolais-q131414439` — indoor environment; official plan guide stop 7 + 2026 presentation PDF (per-ride evidence without a dedicated HTML slug).

**No new rides:** Adventure Golf, Balançoires Rêveuses, rosalies lack per-ride pages; cinéma dynamique / train experiences are facility-level copy only.

---

## Luna Park Cap d'Agde (`q125677417`)

**No change:** `apocalypse-luna-park-cap-dagde` remains the sole eligible ride (Midi Libre 2012). Homepage still has no roster.

**Next leads:** Operator social posts with ride names; Insider/Mondial at Cap d'Agde is travel manifest only — confirm île roster before apply.

---

## Commons (low volume)

| Park | `imageIds` before | Attempt | Result |
|------|-------------------|---------|--------|
| Futuroscope | present | n/a | Skipped — already has image |
| Le Pal | present | n/a | Skipped |
| Walibi Rhône-Alpes | present | n/a | Skipped |
| Vulcania | **none** | `File:Vulcania exterieur 5.jpg` | **HTTP 429** — stopped immediately per run rule; retry after Commons backoff |

**Next leads:** Re-run `pnpm image:commons -- 'https://commons.wikimedia.org/wiki/File:Vulcania_exterieur_5.jpg' --apply` when API allows; set `primaryImageId` on `vulcania-q1475214`.
