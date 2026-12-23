# Japan wave12-b research backlog

Scope: Tokyo Summerland (`q5368597`), Legoland Discovery Center Tokyo (`q30934236`), Small Worlds (`q30926669`). Checked 2026-11-28.

## Dependency requests (coordinator)

| Entity | Gap | Evidence | Next step |
|--------|-----|----------|-----------|
| Tokyo Summerland Co., Ltd. | `operation.organizationId` for `q5368597` | Japanese Wikipedia states operator is 株式会社東京サマーランド (Tokyo Keiba subsidiary); corporate page at summerland.co.jp/corporate/ | Create/update organization record and link `operation` on park |
| Small Worlds operator | `operation.organizationId` for `q30926669` | Company page at smallworlds.jp/company/ identifies corporate entity | Create organization record when legal name and role are confirmed |

## Resolved (no backlog action)

- **Tokyo Summerland inventory:** 36 attractions from official area pages (Adventure Dome 9, Adventure Lagoon 17, Funfun Town 6, Wild Mountain 4). Wikipedia mentions removed rides (e.g. Snake Slide closed 2023); omitted from roster because absent from current official guide.
- **LDC Tokyo:** 10 attractions from `/tokyo/what-s-inside/attraction-overview/`; Merlin operation linked via existing `merlin-entertainments`.
- **Small Worlds:** 9 exhibit areas from `/area/`; classic ride inventory `notApplicable` at area level (`rideModel` on child exhibits).
- **Commons:** Park primary images imported for all three parks.
- **Publication:** All three parks set `draft: false` after inventory + geography + sources.

## Nonblocking limitations

- Summerland outdoor lagoon attractions are seasonal (marked 夏季のみ on official site); status remains `operating` with seasonal operation implied in sources.
- Small Worlds street address taken from company page; verify against ticket/access copy if a distinct building name is required in `streetAddress`.
