# Disneyland Park (`q2313567`) — enrichment backlog

## Dependency: custom Intamin looping coaster (ride model)

- **Entity:** `indiana-jones-et-le-temple-du-peril`
- **Gap:** Pinfari TL-59-derived custom Intamin layout; no matching child in `rideModels/`.
- **Evidence:** https://fr.wikipedia.org/wiki/Indiana_Jones_et_le_Temple_du_P%C3%A9ril , https://rcdb.com/957.htm

## Dependency: Vekoma indoor launch coaster family (ride model)

- **Entity:** `star-wars-hyperspace-mountain`
- **Gap:** FR Wikipedia cites Vekoma MK-1200 Looping Coaster custom indoor variant; only `vekoma-wildcat-looping-coaster` exists and lacks standardized children for `customConfiguration`.
- **Evidence:** https://fr.wikipedia.org/wiki/Space_Mountain_(Disneyland_Paris)

## Dependency: Giovanola (organization, optional)

- **Entity:** `indiana-jones-et-le-temple-du-peril`
- **Gap:** FR Wikipedia names Giovanola as subcontractor; no org record to reference in `companiesInvolved`.
- **Evidence:** https://fr.wikipedia.org/wiki/Indiana_Jones_et_le_Temple_du_P%C3%A9ril

## Blocked: Commons batch images (HTTP 429)

- **Files:** `File:Ingresso Hyperspace Mountain.jpeg`, additional Phantom Manor candidates.
- **Next:** Retry imports when Wikimedia download rate limit clears; grep `src/content/images/` before re-import.

## Unresolved: flat and show-system manufacturers

- **Entities:** `mad-hatters-tea-cups`, `mad-tea-party-q2611856`, `main-street-vehicles`, `disneyland-railroad`, `alices-curious-labyrinth-q2836495`, `le-pays-des-contes-de-fees`, `thunder-mesa-riverboat-landing`, walkthroughs/arcades (La Tanière du Dragon, Princess Pavilion, Liberty/Discovery arcades).
- **Next:** Per-attraction FR Wikipedia or Disney official history before assigning `manufacturerIds` or further WDI links. Partial WDI pass: `fr-dlp-wdi.md`.
