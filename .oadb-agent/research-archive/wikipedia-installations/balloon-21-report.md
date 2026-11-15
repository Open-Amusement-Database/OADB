# Balloon 21 — Globos Amigos / Amigo Balloon

Research date 2026-11-15. Worktree /Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb; branch codex/wikipedia-ride-installations.

## Result and identity

Added absent park-scoped ride amigo-balloon-shima-spain-village, draft false. Official Japanese name アミーゴバルーン (Amigo Balloon); Globos Amigos is the Spanish name in the discovery caption and Spanish/Italian articles. Reused park q16669013, organization zamperla and exact variant zamperla-balloon-race-8. Existing q117470333 is generic Parque España, not this ride. Preserved existing park draft flag. No existing shared entities or schemas edited. The authorized dependency follow-up adds two organization records.

## Coverage

| Lane | Outcome | Evidence / limits |
| --- | --- | --- |
| Identity, park, district | applied | Official ride page; Fiesta Plaza in prose, no existing district record found. |
| Current status | applied | Live official attraction page checked 2026-11-15; lifecycle operating. |
| Manufacturer/model | applied, exact variant | Japanese technical report names Zamperla Balloon Race and eight cars; manufacturer sheet matches configuration and photo. |
| Specifications | applied | Official approx. two minutes/four seats; report eight cars and fence diameter 13.4 m. 32 riders derived from 8×4. No installation height/speed/hourly throughput verified. |
| Company roles | applied | Historical Kawasho supplier linked to continuing legal entity jfe-shoji; current sponsor linked to ito-en. Both organization identities sourced and no prior equivalents found. |
| Restrictions | applied | Official preschool guardian rule; no numerical height minimum asserted. |
| Dates/history | notFound | No explicit opening date. April 1994 trade issue is follow-up. No supported closure/relocation/modification event; history empty. |
| Official links | applied | Attraction and usage guidance sources. |
| Commons | eligible verified; import blocked | Inspected thumbnail; remotely verified original; local original HTTP 429. No image or asset written. |

## Main evidence

- https://www.parque-net.com/attraction/amigo_balloon.html — identity, status, district, seating, duration, sponsor.
- https://www.parque-net.com/attraction/information.html — preschool guardian rule and accessibility.
- https://j-amusementpark.com/parque-survey/ — Yu Shioji technical visit report: visit 2024-12-01, published 2024-12-08, updated 2025-07-26. Manufacturer, configuration, introducer, fence diameter; original April 1994 trade issue not inspected.
- https://s3.amazonaws.com/appforest_uf/f1533049088775x903259628219530000/Field%20Reference%20Manual%20%234%201993.pdf#page=4 — June 1991 manufacturer sheet, PDF page 4 visually inspected from existing /private/tmp/zamperla-reference-1993.pdf. Eight suspended four-seat balloons and lifting/tilting motion match installation. Differentiates Balloon Race 8 from 12-car and Samba Balloon variants. Catalog maxima not transferred.
- https://linneee.com/parque-screaming-attractions/ — local historical fallback describes early park ride, insufficient to date opening.
- https://w.atwiki.jp/ssvparque/pages/21.html — park history checked, no ride opening date established.

## Languages and discovery

Opened all available discovery-article languages:
https://en.wikipedia.org/wiki/Balloon_Race_(ride)
https://fr.wikipedia.org/wiki/Balloon_Race
https://nl.wikipedia.org/wiki/Luchtballonnencarrousel
https://de.wikipedia.org/wiki/Samba_Balloon
https://id.wikipedia.org/wiki/Balon_ubur-ubur

Checked park articles in Japanese, Italian (manufacturer home language), Spanish, English, French, Chinese and Korean:
https://ja.wikipedia.org/wiki/志摩スペイン村
https://it.wikipedia.org/wiki/Shima_Spain_Village
https://es.wikipedia.org/wiki/Villa_Española_de_Shima
https://en.wikipedia.org/wiki/Shima_Spain_Village
https://fr.wikipedia.org/wiki/Shima_Spain_Village
https://zh.wikipedia.org/wiki/志摩西班牙村
https://ko.wikipedia.org/wiki/시마_스페인무라

Spanish/Italian corroborate discovery naming; Japanese provides local name. Other translations gave no better dates. Translation copies not counted as independent evidence. Italian/manufacturer-domain searches yielded no installation-specific primary source. Japanese technical/enthusiast coverage supplied stronger evidence. Dutch general eleven-balloon assertion not applied.

## Access/reuse

No systematic database extraction. https://coasterpedia.net/wiki/Parque_Espana-Shima_Spain_Village and product-table search results used only as discovery leads, corroborated by official/Japanese technical sources. Parkz and ThrillWiki search results not used for facts. No Nominatim. Source prose summarized.

## Commons

https://commons.wikimedia.org/wiki/File:La_Villa_Espa%C3%B1ola_de_Shima,_Parque_Espa%C3%B1a_-_Globos_Amigos.jpg

Own work by Yanajin33, 2014-03-15, CC BY-SA 3.0. File-page HTML and 960px thumbnail inspected. Depicts subject with suspended balloon baskets and blue map-themed central base, suitable primary image. Remote OADB Research Tools inspect verified original JPEG 4128×3096, 1,950,136 bytes, SHA-1 a70b50e6eb9352ebff07cae09960ebe688ce5990. Local standard importer twice failed with original HTTP 429. Initial File: title attempt exposed existing URL-only CLI behavior; canonical URL used thereafter. No remote mutating import because it commits externally. No repository image ID or asset path exists.

## Exact changed files

- src/content/attractions/amigo-balloon-shima-spain-village.json
- src/content/organizations/jfe-shoji.json
- src/content/organizations/ito-en.json
- .oadb-agent/research-notes/wikipedia-balloon-21.md
- .oadb-agent/research-archive/wikipedia-installations/balloon-21-report.md

Research notes/archive are gitignored. No staging/commits; coordinator owns commits.

## Validation

`pnpm check` passed: Astro checked 115 files, 0 errors, 0 warnings, 0 hints; data validation passed for 6,660 entries across 15 collections. The first sandboxed attempt failed on generated .astro file permissions; rerunning with authorized worktree access passed. Reviewed the full new-file diff, unresolved notes and immutable references; park, manufacturer and model each resolve exactly once. Existing concurrent changes preserved. No staging, commits, merge or cleanup performed.


## Authorized organization follow-up (2026-11-15)

Re-searched all organization records for Kawasho, 川鉄, JFE Shoji, Ito En, Itoen and 伊藤園 immediately before creating dependencies; no equivalents found. Added minimal published company records and two companiesInvolved relationships, preserving all other ride values.

- **jfe-shoji / supplier:** Historical ride supplier is Kawasho Corporation (川鉄商事), credited as 導入 by https://j-amusementpark.com/parque-survey/ . https://www.jfe-shoji.co.jp/wp-content/uploads/2014/09/20040802a.pdf explicitly names Kawasho as surviving merger corporation (page 7), pairs its English/Japanese names (page 4), and gives successor name (page 10). https://www.jfe-shoji.co.jp/corporate/history/ confirms completion on 2004-10-01 and the English-name change in 2020. https://en.jfe-shoji.co.jp/corporate/profile/ confirms current name and January 1954 establishment. One continuing organization avoids duplicating a renamed legal entity. Role notes preserve the historical Kawasho credit without implying current maintenance or manufacturing. The report’s separate KCA mention concerns a different ride and is not substituted for Amigo Balloon’s named supplier.
- **ito-en / sponsor:** https://www.itoen.co.jp/company/profile/ explicitly equates 株式会社伊藤園 with ITO EN, LTD., established 1966-08-22 in Japan. https://www.parque-net.com/attraction/amigo_balloon.html directly credits that Japanese company as sponsor; no subsidiary or start date inferred.

Organization relationship blocker removed from active notes. Opening date and Commons download remain unresolved. Follow-up `pnpm check` passed: 115 Astro files, zero errors/warnings/hints; 6,693 data entries across 15 collections validated. Reviewed both new organization records and the ride relationship additions; both organization IDs uniquely resolve. `git diff --check` passed. No staging or commits.

## Coordinated Commons retry

2026-11-15: imported visually verified Amigo Balloon original, Yanajin33, 2014-03-15, CC BY-SA3.0. Image018f9c09-71f7-43d5-9c6c-9bbbda64d808; src/content/images/018f9c09-71f7-43d5-9c6c-9bbbda64d808.json and public/uploads/018f9c09-71f7-43d5-9c6c-9bbbda64d808.jpg linked to ride. Canonical Commons source and checksum verified by importer. Earlier download blocker resolved.
