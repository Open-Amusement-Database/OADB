# Japan wave 4-a — backlog

Scope: `rusutsu-resort-q7382688`, `seibu-en-q11628910`, `toshimaen-q423559`. Checked 2026-11-28.

## Operator / owner (coordinator — org records)

| Entity | Gap | Evidence | Next step |
|--------|-----|----------|-----------|
| Rusutsu Resort | No `operatorIds` / `ownerIds` | [Japanese Wikipedia — ルスツリゾート](https://ja.wikipedia.org/wiki/%E3%83%AB%E3%82%B9%E3%83%84%E3%83%AA%E3%82%BE%E3%83%BC%E3%83%88) (加森観光 since 1981) | Create/link 加森観光 org when authorized |
| Seibu-en | No `operatorIds` | [Seibu Leisure company page](https://www.seibu-leisure.co.jp/amusementpark/company/) (西武園ゆうえんち株式会社) | Create/link operator org |
| Toshimaen (historical) | No `operatorIds` | [Japanese Wikipedia — としまえん](https://ja.wikipedia.org/wiki/%E8%B1%8A%E5%B3%B6%E5%9C%92) (Seibu Railway / 豊島園) | Optional historical operator org |

## Inventory gaps

| Park | Gap | Evidence | Next step |
|------|-----|----------|-----------|
| Rusutsu | `Mad Mouse` not on current numbered official directory (item #7 absent) | [Official attractions](https://rusutsu.com/amusement-park/attractions/) + [ja.wikipedia ルスツリゾート](https://ja.wikipedia.org/wiki/%E3%83%AB%E3%82%B9%E3%83%84%E3%83%AA%E3%82%BE%E3%83%BC%E3%83%88) (2003 intro) | Confirm operating status; remove or mark `removed` if retired |
| Rusutsu | `Safari`, `Flying Swinger` on family-summer page but not main numbered directory | [family-summer](https://rusutsu.com/family-summer/) | Reconcile against official status page |
| Seibu-en | `没入型ドラマティック・レストラン`, `夕日の縁日通り`, `わんぱく共和国` omitted (experiential / game, not mechanical rides) | [attraction index](https://www.seibuen-amusement-park.jp/attraction/index.html) | Add as `show`/`game` types only if schema scope expands |
| Toshimaen | Pool / Hydropolis / Nautic Jet not inventoried (ふわふわウォーターランド) | [としまえん#プール](https://ja.wikipedia.org/wiki/%E8%B1%8A%E5%B3%B6%E5%9C%92) | Separate water-park inventory if requested |
| Toshimaen | Carousel El Dorado manufacturer Hugo Haase | [としまえんの乗り物](https://ja.wikipedia.org/wiki/%E3%81%A8%E3%81%97%E3%81%BE%E3%81%88%E3%82%93%E3%81%AE%E4%B9%97%E3%82%8A%E7%89%A9) | Org dependency for historic manufacturer |

## Manufacturers (applied only where org exists)

Rusutsu TOGO on major coasters from regional Wikipedia/historical roster cross-check — not per-ride factory pages. Toshimaen: Arrow on Antique Car, Chance on Miniature Train only.
