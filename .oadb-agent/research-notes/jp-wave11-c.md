# Japan wave11-c — research backlog

**Checked:** 2026-11-28
**Parks:** `q11266011`, `q11281524`, `q25113094`

## Dependency requests (coordinator)

| Park | Field | Need |
|------|-------|------|
| Kenji World | `operatorOrganizationId` | Hotel Tohoku / Hotel Mori no Kaze Yubae group (historic operator) |
| Luna Park | `operatorOrganizationId` | Maebashi city designated manager — currently 株式会社オリエンタル群馬 (per ja.wikipedia operator table) |
| Okinawa World | `operatorOrganizationId` | Wikidata P137 Q11408656 (南都子在沖縄-related entity) — link after org record exists |

## Kenji World

| Topic | Outcome | Evidence |
|-------|---------|----------|
| Operating status | **corrected to `defunct`** | Closed 2013-08-25 per ja.wikipedia; OADB had `operating`. |
| Commons image | `notFound` | `File:Kenji World.png` lacks complete license metadata in importer. |
| Esthe / restaurants / Tarzan jump events | `notApplicable` | Spa, F&B, and seasonal events — not distinct permanent ride inventory. |
| Successor Flower & Garden Mori no Kaze | `notApplicable` | Separate post-2014 facility on same resort site; out of park scope. |

## Luna Park (Q11281524 identity)

| Topic | Outcome | Evidence |
|-------|---------|----------|
| Wikidata identity | **confirmed** Maebashi site | Q11281524 = 前橋市中央児童遊園 / るなぱあく, Gunma; not overseas Luna Park venues. |
| Geo vs name | **confirmed** | P625 36.3953, 139.063069 matches OADB record; slug `luna-park-otemachi` retained (Maebashi central / Ōtemachi area naming). |
| Official site fetch | `blocked` (nonblocking) | `lunapark-maebashi.com` returned empty via curl and browser error; roster corroborated via ja.wikipedia + Wikidata. |
| 11 small coin rides | `notApplicable` | 10-yen children's rides omitted; eight large rides + Mokuba-kan horses cover visitor inventory. |
| Old Radio Tower (`旧ラジオ塔`) | `notFound` for ride record | Registered structure adjacent to Mokuba-kan; not a vehicle attraction — coordinator may add parkRegion later. |

## Okinawa World

| Topic | Outcome | Evidence |
|-------|---------|----------|
| Ride-style inventory | `notApplicable` at ride-model level | Cultural theme park; distinct admissions features modeled as exhibit/theater with `rideModel: notApplicable`. |
| Paid craft experiences | `notApplicable` (separate activity menu) | `taiken/` workshops are à-la-carte; official seven-point map used for park admission features. |
| Nanto Brewery / restaurants / shops | `notApplicable` | F&B and retail support, not inventoried as attractions. |
| ja.wikipedia | `notInvestigated` in depth | Page exists; primary roster taken from official site (sufficient for publish). |
