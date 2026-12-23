# jp-wave22-b backlog

## Organization dependencies (coordinator)

| Entity | Gap | Evidence | Next step |
| --- | --- | --- | --- |
| `q11339218` operator | No `operation` link | [ja.wikipedia こもれび森のイバライド](https://ja.wikipedia.org/wiki/%E3%81%93%E3%82%82%E3%82%8C%E3%81%B3%E6%A3%AE%E3%81%AE%E3%82%A4%E3%83%90%E3%83%A9%E3%82%A4%E3%83%89) names 株式会社ワールドインテック | Create organization record and `operation` row |
| `q11318121 owner/operator | No `ownership` / `operation` | [ja.wikipedia](https://ja.wikipedia.org/wiki/%E3%83%81%E3%83%A3%E3%83%81%E3%83%A3%E3%83%AF%E3%83%BC%E3%83%AB%E3%83%89%E3%81%84%E3%81%97%E3%81%93%E3%81%97) owner 登米市, operator 株式会社いしこし | Create Tome city + Ishikoshi Co. records |
| `q11303945` operator | No historical operator | [ja.wikipedia ゴールドパーク串木野](https://ja.wikipedia.org/wiki/%E3%82%B4%E3%83%BC%E3%83%AB%E3%83%89%E3%83%91%E3%83%BC%E3%82%AF%E4%B8%B2%E6%9C%A8%E9%87%8E) Mitsui Kushikino mine diversification | Optional org for 三井串木野鉱山 context |

## Chacha World Ishikoshi — attraction inventory (partial)

Official [料金案内](https://chachaworld.jp/price_information/) lists more ticketed experiences than modeled. Remaining named rides/activities to add when a worker owns full inventory:

- フワフワレスキュー, スパイダータワー, マジックハウス, ゴーストの館, アニマルランド, ３Ｄシアター, エアースライダー, フワフワランド, ジュラシックシューティング, インモーション, 恐竜乗物, バッテリーカー, メロディペット
- Post-2019 removals from Wikipedia opening roster (e.g. メリーゴーランド, スカイサイクル) need closure evidence if still relevant

## Komorebi Forest Ibaride — attraction inventory (partial)

[ja.wikipedia 遊戯施設](https://ja.wikipedia.org/wiki/%E3%81%93%E3%82%82%E3%82%8C%E3%81%B3%E6%A3%AE%E3%81%AE%E3%82%A4%E3%83%90%E3%83%A9%E3%82%A4%E3%83%89) also names paddle boats, funny bikes, trampoline, pony rides, zip line, and Sylvanian Park as distinct experiences — corroborate on official attraction pages before adding.

## Gold Park Kushikino

- Successor **薩摩金山蔵** (2005–) is a separate visitor facility on the same mine site; do not merge with `q11303945` without explicit entity split research.
- Indoor spiral slide (すべり台) and other mine-tour fixtures were not added as separate attractions; only documented mine train retained.

## Ride model classification

All new attractions lack `rideModel` / manufacturer mapping — deferred pending manufacturer research (Chacha Mach Coaster, rack railway, etc.).
