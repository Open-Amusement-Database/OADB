# jp-wave12-a — research backlog

Scope: `q3363841` Kodomonokuni Theme Park, `q11342840` Mirage Land, `q11642890` Nasu Highland Park.

## Dependency requests (coordinator)

| Entity | Gap | Evidence | Unblock |
|--------|-----|----------|---------|
| Organizations | Kodomonokuni operator is 社会福祉法人こどもの国協会 | https://www.kodomonokuni.org/ footer | Create org + `operatorId` when org lane authorized |
| Organizations | Mirage Land operator (株式会社ミラージュランド系) | https://www.mirageland.net/about/ | Create org + ownership when authorized |
| Organizations | Nasu operator Towa Nasu Resort / Nippon Theme Park group | https://www.nasuhai.co.jp/company | Create org + `operatorId` when authorized |
| rideModels / manufacturers | Nasu coaster fleet (Woopy, Camel Goku, Spinturn, Big Burn, Water Coaster, SHINPI+) | Official roster + JA Wikipedia ride list | Classify with RCDB/JA Wikipedia as discovery only |

## Nonblocking limitations

- **Commons images:** API search from research environment returned errors; no park `primaryImageId` applied. Re-run Commons search with `pnpm image:commons` when network allows.
- **Kodomonokuni:** Large play plazas, farm, seasonal pool/skate, and Treasure Kingdom orienteering are documented on site but not modeled as separate attractions (norimono + signature roller slide only).
- **Nasu:** Eleven dog-park / pet-amenity listings on the official guide were excluded from the ride inventory; documented in ledger exclusions.
- **Nasu opening:** Wikipedia category和 article imply 1969 opening; exact month/day not confirmed from primary source in this pass.
