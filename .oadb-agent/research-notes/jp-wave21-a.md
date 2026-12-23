# Japan wave21-a — research backlog

Scope: `q564554`, `q11666878`, `q21993283`. Checked 2026-11-28.

## Dependency requests (out of worker scope)

| Need | Entity | Evidence | Unblock |
| --- | --- | --- | --- |
| Child park records | Tokyo Dome City estate | Wikidata P527 lists Tokyo Dome (Q733748), LaQua (Q5368622), Korakuen Hall, hotel, etc.; OADB already has `q564646` (Tokyo Dome City Attractions) with 22 operating rides + defunct Jet Coaster | Coordinator to add destination/resort model or additional child parks and link via `destinationId` |
| Yoro Park destination | Site of Reversible Destiny | Paid art park sits inside 養老公園; shared ticketing/socials with broader resort | Optional `destinationId` to a Yoro Park destination record if modeled |
| Operator org | Takamori Spring Tunnel Park | Operated by Takamori Town (municipality) | Create/link municipal operator org if ownership lane required sitewide |

## Inventory outcomes

| Park | Ride inventory | Notes |
| --- | --- | --- |
| `q564554` | **notApplicable** (estate) | 22 rides under `q564646`; do not duplicate on parent |
| `q11666878` | **notApplicable** | Walk-through art (Critical Resemblance House, Elliptical Field); not ride inventory |
| `q21993283` | **notApplicable** | Tunnel walkway + Water Pearl exhibit; no mechanical rides |

## Publication

All three parks set `draft: false` after enrichment (identity, geo, address, sources, Commons image, inventory decision documented).
