# France south-west research backlog

## Luna Park Cap d’Agde (`q125677417`)

- **Entity:** full ride roster
- **Gap:** Official site (`https://www.lunaparkcapdagde.fr/`) has no per-attraction pages—only welcome, services, FAQ, and restaurant copy.
- **Evidence:** Site crawl 2026-11-23; Freizeitparkcheck and Coasterpedia list ~20 rides but are discovery-only under OADB rules.
- **Next step:** Obtain operator-maintained per-ride URLs (e.g. seasonal map PDF, dedicated microsite, or confirmed social post naming each unit with photo) before creating attraction records.

## Luna Park La Palmyre (`q123385278`)

- **Entity:** ride roster beyond **New King**
- **Gap:** Public roster lives in the mobile app; website lists categories only (`https://lunapark-lapalmyre.fr/`, `plan-du-parc/`). Only `https://lunapark-lapalmyre.fr/new-king/` is a dedicated ride page found.
- **Evidence:** WP page index 2026-11-23; Guide-O-Parc inventory is uncorroborated third-party data.
- **Next step:** Inspect app feed/API or operator-provided 2026 map with named attractions; add one JSON file per supported ride page.

## Parc du Bournat (`q3558985`)

- **Entity:** full ride roster
- **Gap:** Rides are named on `https://www.parclebournat.fr/fr/activites/les-attractions/` and the 2026 brochure PDF only—no `/attraction/<slug>/` (or equivalent) pages per unit.
- **Next step:** Operator publishing dedicated ride URLs, or an official height chart linking each manège to its own stable URL, before JSON creation.

## Fabrikus World — Euroloop (`euroloop-fabrikus-world`)

- **Entity:** `manufacturerIds`, `rideModel`
- **Gap:** Official Euroloop page describes history and experience but does not name Gerstlauer or Euro-Fighter variant on-page (checked 2026-11-23).
- **Next step:** Corroborate manufacturer/layout with eligible primary or trade source; then link `gerstlauer-amusement-rides` and `euro-fighter` family without `customConfiguration` unless bespoke layout is documented.

## Cross-park — classification & Commons (Jacquou, Kid Parc, La Coccinelle, Parc de la Vallée, Animaparc)

- **Entity:** all new `parkId` rows from this pass
- **Gap:** Records are identity + official link only; manufacturers, ride models, height restrictions, and images not audited.
- **Next step:** Per-ride enrichment and targeted Commons import where file-page reuse is confirmed.
