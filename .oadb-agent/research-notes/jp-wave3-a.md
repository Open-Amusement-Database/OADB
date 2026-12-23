# Japan wave3-a — Hamanako Palpal, Kijima Kōgen Park, Space World

Checked **2026-11-28**.

## Dependency requests (coordinator)

| Entity | Field | Evidence | URL |
|--------|-------|----------|-----|
| Black Hole Scramble | `manufacturerIds` | German Wikipedia coaster table names manufacturer **Nippon** (製鉄系遊園地向け); no matching org in `src/content/organizations/`. | https://de.wikipedia.org/wiki/Space_World_(Freizeitpark) |
| Hamanako Palpal | operator / owner org links | Japanese Wikipedia cites operator 遠鉄観光開発 (Enshu Railway Tourism Development); org records out of worker scope. | https://ja.wikipedia.org/wiki/%E6%B5%9C%E5%90%8D%E6%B9%96%E3%83%91%E3%83%AB%E3%83%91%E3%83%AB |
| Kijima Kōgen Park | operator org | Wikipedia cites 株式会社城島高原オペレーションズ. | https://ja.wikipedia.org/wiki/%E5%9F%8E%E5%B3%B6%E9%AB%98%E5%8E%9F%E3%83%91%E3%83%BC%E3%82%AF |
| Space World | operator org | Defunct park; Japan Park & Resort / Kasumigaseki group context on Japanese Wikipedia. | https://ja.wikipedia.org/wiki/%E3%82%B9%E3%83%9A%E3%83%BC%E3%82%B9%E3%83%AF%E3%83%BC%E3%83%AB%E3%83%89 |

## Ride-model / enrichment backlog (non-blocking)

- Jupiter, Poseidon 30, Super L&S, Space World coasters: ride-model classification deferred; inventory + manufacturers where org exists applied first.
- Kijima thrill rides: OD Hopkins (Poseidon 30), Gerstlauer/S&S families — verify before `rideModel` assignment.

## Commons

| Park | Outcome |
|------|---------|
| Kijima Kōgen Park | **Applied** `File:Jupiter roller coaster at Kijima Kogen.jpg` → `cdbf82a7-1c58-4728-b927-8a0fb9175143` |
| Space World | **Applied** `File:A_distant_view_of_Space_World.jpg` → `ed3fb1f4-c009-4d24-8053-7e68f470c5ee` (`Space World 01.jpg` blocked: trademark restriction) |
| Hamanako Palpal | **Blocked** `File:Hamanako_Palpal_01.JPG` — importer: incomplete PD license metadata |

## Inventory leads (out of scope)

- Hamanako: arcades / Capcom store / gacha corners on official index excluded (not ride-scale attractions).
- Space World: full dark-ride and walkthrough roster from Japanese Wikipedia history — partial inventory (major coasters + iconic supports at closure).
