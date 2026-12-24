# jp-wave8-a backlog

## Dependency requests (out of scope)

- **Grinpa — operator / owner orgs:** Official site is Fujiyama Connect tenant page (`fujiyamaconnect.jp/tenant/44/`); parent PICA resort operator not modeled. Need organization records for immediate operator and owning company before `operatingOrganizationId` / ownership fields.
- **Japan Monkey Park — operator org:** No eligible primary ownership statement reviewed; log coordinator org lane.
- **Ride models:** Hanayashiki Roller Coaster (1953 unit / rebuild history), Monkey Park Spinning Coaster, Highway Coaster, Go! Go! Banana Coaster, Grinpa InMotion and Minna no Kanransha — manufacturers not confirmed to existing `rideModels` from eligible installation-specific sources (RCDB/Coasterpedia discovery only).
- **Manufacturers (candidates):** Grinpa Frog Hopper / Tea Cups likely Zamperla family; verify before linking. Monkey Park SBF Visa group installations need model audit.

## Resolved / not blocking publication

- **Commons park images:** Searched Commons API for 花やしき, グリンパ, 日本モンキーパーク; no eligible subject-fit park overview files confirmed (`notFound`).
- **Japan Monkey Park — ストロベリーカフェ:** Listed on attraction archive but is dining; excluded from attraction inventory (restaurant lane out of scope).
- **Hanayashiki Roller Coaster — TOGO `manufacturerIds`:** Linked with Japanese Wikipedia park history noting 1953 domestic coaster introduction under TOGO-era operation; current rebuilt track may differ — ride-model classification still unresolved.

## Follow-up (optional enrichment)

- Map height restrictions for Grinpa and Monkey Park rides from official detail pages (Hanayashiki heights applied where list.json stated cm minima).
- English display names for Monkey Park rides are romanized working titles; no official English site (`notFound` at `/en/`).
