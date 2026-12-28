# Tokyo Disney Resort research backlog

## Park regions (lands)

- **Entity:** all attractions — `enclosingParkRegionId`
- **Gap:** Official area names on attraction directory (World Bazaar, Lost River Delta, Fantasy Springs, etc.) not yet in `parkRegions`.
- **Evidence:** [TDL attraction directory (EN)](https://www.tokyodisneyresort.jp/en/tdl/attraction.html), [TDS attraction directory (EN)](https://www.tokyodisneyresort.jp/en/tds/attraction.html).
- **Next step:** Region audit worker or coordinator pass.

## Height restrictions (bulk)

- **Entity:** reconciled attractions — `heightRestrictionCm`
- **Gap:** Official English guest guide URL returned 404; per-attraction pages not bulk-scraped in this pass.
- **Next step:** Use current Japanese rider guidelines PDF or app-accessible height chart when URL is confirmed.

## Closed 2026: Aquatopia

- **Entity:** missing attraction record — Aquatopia, Tokyo DisneySea
- **Gap:** Official 終了施設 list shows closure 2026-09-14; no OADB record.
- **Evidence:** [TDS attraction page closures](https://www.tokyodisneyresort.jp/en/tds/attraction.html).
- **Next step:** Add defunct record with history linking replacement context (area still has other Port Discovery attractions).

## Planned: Sugar Rush — Sweet Rescue

- **Entity:** Tokyo Disneyland Tomorrowland
- **Gap:** Official directory lists opening April 15, 2027; not added (planned).
- **Evidence:** [TDL attraction directory (EN)](https://www.tokyodisneyresort.jp/en/tdl/attraction.html).
- **Next step:** Add `planned` attraction after press kit confirms identity.

## Legacy entertainment records (outside official ride roster)

- **Entities:** `starlight-fantasy-q37939640`, `small-world-stage-q37939317`, `donalds-ducky-kids-q37939448`, `roger-rabbits-toontown-hour-q37939556`
- **Gap:** Omitted from official attraction directory; may belong in `shows` collection or need `defunct` status review.
- **Next step:** Classify as show/event vs removed walk-up entertainment.

## Commons: Enchanted Tale of Beauty and the Beast

- **Entity:** `q65042943`
- **Gap:** Suitable Commons originals exceed 15 MB importer limit.
- **Next step:** Import a smaller derivative or different eligible file from [Commons category](https://commons.wikimedia.org/wiki/Category:Enchanted_Tale_of_Beauty_and_the_Beast).
