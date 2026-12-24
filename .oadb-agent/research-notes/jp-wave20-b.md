# Japan wave20-b — active backlog

## Dependency requests (coordinator)

| Entity | Gap | Evidence | Unblock |
|--------|-----|----------|---------|
| Organization — Tedori Kankō Co., Ltd. (手取観光) | `operatorOrganizationId` for Tedori Fish Land | [ja.wikipedia 手取フィッシュランド](https://ja.wikipedia.org/wiki/%E6%89%8B%E5%8F%96%E3%83%95%E3%82%A3%E3%83%83%E3%82%B7%E3%83%A5%E3%83%A9%E3%83%B3%E3%83%89) | Create org + link `q11496930` |
| Organization — Shidax Daishintō Human Service | Designated manager for Shuzenji Niji no Sato since 2019 | [ja.wikipedia 修善寺虹の郷](https://ja.wikipedia.org/wiki/%E4%BF%AE%E5%96%84%E5%AF%BA%E8%99%B9%E3%81%AE%E9%83%B7) | Create org + operator link on `q3459356` |
| Organization — NPO Torokko Okoku Bifuka | Operator of `q11322179` | [ja.wikipedia トロッコ王国美深](https://ja.wikipedia.org/wiki/%E3%83%88%E3%83%AD%E3%83%83%E3%82%B3%E7%8E%8B%E5%9B%BD%E7%BE%8E%E6%B7%B1) | Create org + operator link |
| Ride models | Coaster/swing/train model classification for Tedori roster | Official names only on [tedori.jp/attraction.html](https://tedori.jp/attraction.html) | RCDB/Coasterpedia discovery + model records |

## Nonblocking limitations

- **Shuzenji Niji no Sato — Commons:** Category photos (e.g. entrance, British Village) reject import for incomplete license metadata (`pnpm image:commons`).
- **Tedori Fish Land — coin rides:** Official “各種バッテリーカー” (¥200 coin-op) excluded from inventory as pay-per-play midway, not ticketed ゆうえんち rides.
- **Torokko Okoku Bifuka — seasonality:** Self-drive torokko marked `seasonal` (winter closure); park remains `operating`.
- **Ultraman Stadium:** Separate Wikidata park at same site (`q11289253`); out of wave20-b ownership.
