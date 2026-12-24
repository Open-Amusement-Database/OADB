# Japan wave13-b — research backlog

Scope: `q11230816` M78 Ultraman Park, `q11437813` Marble Village Lockheart Castle, `q132181320` PokéPark Kanto. Checked 2026-11-28.

## Dependency requests (coordinator)

| Entity | Gap | Evidence | Unblock |
|--------|-----|----------|---------|
| Organization — Sampo / 株式会社サンポウ | Operator of Marble Village Lockheart Castle | [JA Wikipedia](https://ja.wikipedia.org/wiki/%E5%A4%A7%E7%90%86%E7%9F%B3%E6%9D%91%E3%83%AD%E3%83%83%E3%82%AF%E3%83%8F%E3%83%BC%E3%83%88%E5%9F%8E) | Create org + `operation` on `q11437813` |
| Organization — PokéPark KANTO LLC / 合同会社ポケパーク・カントー | Joint operator with Pokémon, Yomiuriland, Yomiuri Shimbun | [JA Wikipedia](https://ja.wikipedia.org/wiki/%E3%83%9D%E3%82%B1%E3%83%91%E3%83%BC%E3%82%AF_%E3%82%AB%E3%83%B3%E3%83%88%E3%83%BC) | Create org + `operation` on `q132181320` |
| Organization — Fuji Kyuko (M78 operator per JA Wikipedia) | Parent park operator for Grinpa zone | [M78 JA Wikipedia](https://ja.wikipedia.org/wiki/M78%E3%82%A6%E3%83%AB%E3%83%88%E3%83%A9%E3%83%9E%E3%83%B3%E3%83%91%E3%83%BC%E3%82%AF) | Link via Grinpa `q11265813`, not M78 record |
| Ride models — Pika Pika Paradise / Vee Vee Voyage | Custom Pokémon-themed installs; manufacturer not on official pages | Official attraction pages | Manufacturer org + ride model audit when trade press identifies builder |

## Follow-ups

| Entity | Gap | Next step |
|--------|-----|-----------|
| `q11437813` | No mechanical ride inventory; stone-theme walkthrough/museum estate | Add further `exhibit` children (William's Garden, St. Lawrence Church) if full estate audit is requested |
| `q132181320` | Forest walkthrough and shows not modeled as attractions | Optional `exhibit`/`theater` records for Pokémon Forest, Professor Sekkoku Lab, Kayatsuri Gym shows |
| `ultra-seven-coaster-mach-7-m78-ultraman-park` | Exact closure date relies partly on discovery-only RCDB/CoasterFriends | Corroborate 2022-06-10 closure in Japanese trade or operator press |
| `q11265813` Grinpa | M78 zone rides now `parkId` `q11230816` | Coordinator: refresh Grinpa roster count / zone documentation on parent park |
| PokéPark Commons logo | `File:PokéPark Kanto logo.png` missing complete license metadata on Commons | Use official OGP or revisit when Commons metadata fixed |
