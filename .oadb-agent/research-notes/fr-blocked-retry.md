# FR blocked-exclusive parks — research backlog

**Scope:** `q16833479`, `q125677417`, `q3558985`
**Checked:** 2026-11-23
**Run artifact:** `.oadb-agent/research-runs/fr-2026-11-23/blocked-retry.json`

---

## Parc du Petit Prince (`q16833479`) — unblocked for application (7 rides)

**Gap resolved:** Manufacturer-backed identities exist without relying on the undifferentiated `/attractions` grid alone.

**Eligible rides (ready to apply):**

| Ride | Manufacturer / product | Primary evidence |
|------|------------------------|------------------|
| Z'Hopla | Zierer (junior tower) | [Press 10 June 2026](https://parcdupetitprince.com/content/medias/R2/W9GH/original.pdf) |
| Troublion | Zamperla Magic Bikes | Same press PDF |
| Le Serpent | Zierer Force Two | [L'Alsace opening 9 Apr 2017](https://www.lalsace.fr/haut-rhin/2017/04/09/deux-nouvelles-attractions); [Zierer catalogue Force Two](https://www.zierer.com/fileadmin/user_upload/www.zierer.com/Downloads/ZIERER_Product_Catalogue_2022.pdf) (Serpent listed in Force completed table) |
| Pierre de Tonnerre | Reverchon spinning coaster | [L'Alsace 21 Jul 2019](https://www.lalsace.fr/economie/2019/07/21/une-nouvelle-attraction-du-tonnerre) |
| Le Grand Ballon Captif | Aérophile ballon captif | [Aérophile client page](https://www.aerophile.com/clients/parc-du-petit-prince/) |
| L'Aérobar du Buveur | Aérophile Aerobar | [Aérophile Aerobar client page](https://www.aerophile.com/clients/parc-du-petit-prince-2/) |
| Les Chaises Volantes | Zierer Wave Swinger | [Coasterpedia installation](https://coasterpedia.net/wiki/Chaises_Volantes_(Parc_du_Petit_Prince)) corroborated by park heights on [official attractions](https://www.parcdupetitprince.com/attractions); seek Zierer reference list if stricter primary needed |

**Not yet eligible:** Atlantique Sud — [France 3 Jan 2017](https://france3-regions.franceinfo.fr/grand-est/haut-rhin/parc-du-petit-prince-annonce-deux-nouvelles-attractions-printemps-2017-1184381.html) names ride + opening; Soquet manufacturer unconfirmed without primary source.

**Sources tried — insufficient alone:**

- `https://www.parcdupetitprince.com/attractions` — single grid, no per-ride URLs (404 on guessed slugs).
- `https://app.parcdupetitprince.com/` — Thrill Focus SPA; `GET /api/v1/map/` returns 404 without session; not a public ride directory.

**Next leads:**

- Official height PDFs: `https://www.parcdupetitprince.com/content/medias/R2/M5WB/original.pdf` (named roster + cm limits) for family/toddler attractions after coasters are applied.
- `La Renardière` — Zierer cited on Wikipedia/Coasterpedia; find park press or Zierer reference before apply.
- Ballon retire 2026: [ActuRhin Sep 2026](https://acturhin.fr/ballon-captif-parc-petit-prince-derniers-vols-2026/) — update status/history when applying.

**Park enrichment (optional):** Add source for mobile app `https://app.parcdupetitprince.com/` (wait times only, not inventory).

---

## Luna Park Cap d'Agde (`q125677417`) — still blocked (bulk); 1 ride eligible

**Gap:** Official `https://www.lunaparkcapdagde.fr/index.html` has no named ride roster; FAQ states each attraction is independently operated.

**Eligible ride:**

| Ride | Manufacturer | Evidence |
|------|--------------|----------|
| Apocalypse | Vekoma MK-1200 Corkscrew with Bayerncurve | [Midi Libre 23 Jun 2012](https://www.midilibre.fr/2012/06/23/l-apocalypse-s-abat-sur-l-ile-des-loisirs,521888.php) — names ride, Vekoma, operator Pierrick Pubill, dimensions |

**Not applied without stronger primary:**

- **Luna Pomme** — Güven Brucomela per Coasterpedia/Captain Coaster only; no operator press found.
- **Grande roue 60 m** — press links wheel to Luna Park patron ([ICI Mai 2017](https://www.ici.fr/infos/culture-loisirs/la-plus-grande-roue-de-france-trone-desormais-au-cap-d-agde-1494417546)) but ride is on **place Jean Racine**, not île des Loisirs; Italian manufacturer unnamed.
- Other stalls — no named manufacturer/operator pages; homepage poster insufficient.

**Next leads:**

- Facebook/Instagram ride posts naming specific manèges with specs.
- Traveling **Tattoo** (Mondial) relocated 2025 per Coasterpedia — confirm absence at Cap d'Agde before removal record.
- RCDB/Coasterpedia as discovery only until regional press or operator statement corroborates each addition.

---

## Parc du Bournat (`q3558985`) — still blocked

**Gap:** No per-attraction HTML pages (unlike Dennlys `attraction.php?name=…`). Listing page and brochures name groups only.

**URLs tried:**

- `https://www.parclebournat.fr/fr/activites/les-attractions/` — category copy, ~15 rides mentioned, no dedicated URLs.
- `https://www.parclebournat.fr/wp-content/uploads/2026/03/bournat-brochure-2026-bd.pdf` — named rides (chenille, carrousel 1900, grande roue, chahut bahut, etc.) but **no manufacturers or stable web slugs**.
- `https://www.parclebournat.fr/wp-content/uploads/2024/03/plan-bournat-2024-2.pdf` — map labels only.

**Named roster (application blocked on manufacturer/spec rule):** Chenille 1900 (restoration 2026–27), Carrousel 1900, Grande roue, Pousse-pousse, Chahut bahut, Papillon, Chevaux galopants, mini-carrousels, fair games (pêche aux canards, rigolarium, chamboule-tout).

**Next leads:**

- Request park media kit or historic manège documentation from `accueil@parclebournat.fr`.
- French fairground heritage registers (manèges historiques) for chenille/carrousel provenance.
- Tourism body pages are descriptive only ([Lascaux Dordogne](https://www.lascaux-dordogne.com/a-voir-a-faire/decouvrir/les-parcs-a-theme/decouverte/le-parc-du-bournat-un-voyage-authentique-en-1900/decouvrez-les-attractions-et-animations-depoque-au-parc-du-bournat/)) — not sufficient alone.

---

## Publication

All three parks remain **publishable** (`draft: false`); empty rosters are pre-existing and nonblocking per run instructions.
