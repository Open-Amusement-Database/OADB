# Japan wave14-a backlog

## Dependency requests (coordinator)

| Entity | Field | Evidence | Unblock |
|--------|-------|----------|---------|
| Keisei Electric Railway | `operation.organizationId` on `q11633027` | [ja.wikipedia 谷津遊園](https://ja.wikipedia.org/wiki/%E8%B0%B7%E6%B4%A5%E9%81%8A%E5%9C%92) — Keisei directly operated the park until 1982-12-21 | Create org with Wikidata Q57518 |
| Wakayama Marina City | `operation.organizationId` on `q11339346` | [Porto Europa official site](https://www.marinacity.com/porto/) — park is part of Marina City resort | Create operator org when resort ownership lane is in scope |
| Nippon Sharyo | `manufacturerIds` on `vona-experimental-line-yatsu-yuen` | ja.wikipedia cites Nippon Sharyo VONA test line (1972) | Create org if manufacturer linkage is desired |

## Nonblocking limitations

- **Tama Tech / Yatsu Yūen Commons:** Category and ja.wikipedia lead images exist but `pnpm image:commons` rejects incomplete license metadata on the best subject-fit files; no park primary image applied.
- **Tama Tech kiddie roster:** Inventory covers headline Motopia rides at 2009 closure plus major removed thrill rides; pool complex and duplicate kiddie kart variants from ja.wikipedia are not broken out as separate attractions.
- **Porto IR plan:** Wakayama IR planning may redevelop amusement zones; current official roster verified 2026-11-28 while park remains operating.
