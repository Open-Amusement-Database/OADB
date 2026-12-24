# jp-wave8-c backlog

## Enakyo Wonderland (`q11492439`)

- **Caribbean Water Park / petting plaza / game corners** — official site lists ふれあいどうぶつひろば, ウォーターパーク「カリビアン」, ゲームスポット, サンプラザ separately from the numbered アトラクション grid; not modeled this pass (pool annex + arcade, not distinct mechanical rides). Next: coordinator decision on seasonal pool/water-park modeling.
- **Operator org** — Japanese Wikipedia credits 株式会社岡本製作所 (Okamoto Seisakusho); out of scope to create org records. Dependency logged.
- **Address locality** — ja.wikipedia lists 中津川市蛭川; OADB/OSM locality remains Nakatsugawa from prior enrichment. No change without reconciling postal address against official site footer.

## Ikoma Sanjō Amusement Park (`q11574916`)

- **PLAY PEAK ITADAKI** — separate paid play structure on official site (`/itadaki/`); not same admission roster as main 24 attractions; lead for later region or sibling inventory.
- **Manufacturer links** — Cycle Monorail and Kurukuru Coaster lack eligible manufacturer pages in this pass (RCDB discovery only). Dependency: Vekoma / SBF-VISA if primary sources found.
- **Operator** — Kintetsu Ikoma Leisure Co., Ltd. (`kinls.co.jp` footer); org record out of scope.

## Izu Granpal Amusement Park (`q97168213`)

- **Commons** — No dedicated Granpal park file with clear subject fit on Commons search (2026-11-28); park published without hero image.
- **Excluded listings** — 恋人神社, のりものと太陽の広場, 無料遊具エリア, toddler subsection on official index (non–ticketed play).
- **Operator / Shaboten Group** — group socials already on park; operating company org out of scope.

## Validation

- Full-repo `pnpm validate:data` fails on unrelated `lagunasia` / `laguna-ten-bosch` records on branch; wave8-c owned JSON follows `generate-wave2-a` / Hirakata stub shape.
