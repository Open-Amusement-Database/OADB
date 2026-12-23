# PACA research backlog (unresolved only)

## Commons imports (all PACA parks)

- **Gap:** No park or ride images imported; Wikimedia download API returned HTTP 429 during `pnpm image:commons --apply`.
- **Evidence:** Candidate files identified in Commons search match the reviewed thumbnails (e.g. `File:Sep '20 OK Corral (50585734153).jpg`, `File:OK Corral Sign.jpg`).
- **Next:** Retry imports with backoff; attach park `primaryImageId` on OK Corral first, then coasters with eligible Commons files.

## Operator / owner organizations

- **Gap:** `operation` and `ownership` unset on all six parks; legal-notice pages name operating companies but no matching organization records were created (out of scope).
- **Evidence:** OK Corral mentions légales — https://www.okcorral.fr/mentions-legales/ ; Parc Spirou mentions légales — https://www.parc-spirou.com/mentions-legales/
- **Dependency:** Create operator organization entities and link `operation[]` on each park record.

## Ride model classification

- **Gap:** Most new attraction rows have `manufacturerIds` where Wikipedia states a maker, but `rideModel` classification was not completed except where existing ride-model IDs already matched repo families.
- **Next:** Per-ride audit against official attraction pages + RCDB/Wikidata for coasters (Gold Rush, Pioneer, Spirou coasters, Magic Park Strom, etc.).

## Manufacturers missing from organizations catalog

- **Entities:** Simworx (immersive/dark rides at Parc Spirou), RES (Splash Piranha), Preston & Barbieri (several Spirou/Antibes flat rides), Pinfari (Magic Park Strom history), Van Egdom (OK Corral Rapides du Colorado), Soquet (Magic Park Lucky Corral per Wikipedia).
- **Use on:** `les-schtroumpfs-et-le-grimoire-magique-parc-spirou`, `gaffe-a-gaston-parc-spirou`, `marsu-aventures-parc-spirou`, `splash-piranha-parc-spirou`, `boule-et-bill-deboulent-parc-spirou`, `spirou-parade-parc-spirou`, `strom-magic-park-land`, `rapides-du-colorado-ok-corral`, `lucky-corral-magic-park-land`.

## Azur Park official roster

- **Gap:** Attraction inventory reconciled from French Wikipedia equipment list; official `azurpark.fr` per-ride URLs not yet mapped to each record.
- **Next:** Browser pass on current site map / attraction pages to replace Wikipedia-only sourcing where possible.

## Parc Spirou official per-attraction URLs

- **Gap:** Roster supported by French Wikipedia + park homepage; CMS slugs for individual attraction pages need extraction from https://www.parc-spirou.com/ (WordPress structure changed; `/decouvrez-le-parc/nos-attractions/` 404).
- **Next:** Use official attractions index once located; update `sources[].url` on each Spirou ride.

## Luna Park Fréjus — excluded on-site activities

- **Gap:** Official roster also lists token games (`Pot à lait`, `Stardust`), `Lasergame`, `Paintball`, `Trampoline`, and inflatable play — excluded as non-mechanical per inventory rules; confirm annually if any become permanent rides.

## Antibes Land — missing 2024–2026 names on dedicated pages

- **Lead:** Homepage carousel references **SOCCER BOWL**, **Shaker's**, **Jumping**; only **AI RON – Jet Fighter** added with listing-page source until individual URLs appear.

## Park regions

- **Gap:** No `parkRegions` records created; OK Corral and Parc Spirou market themed areas on maps but enclosing regions were not established in this pass.
- **Next:** Region audit from official PDF/site maps.
