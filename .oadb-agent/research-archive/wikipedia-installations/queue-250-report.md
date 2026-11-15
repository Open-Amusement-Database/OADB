# queue-250 — Vliegende Bus at Julianatoren

Checked 2026-11-15. Supported subset added; model and historical/specification details unresolved. Every requested lane investigated; blocked evidence is not claimed verified.

## Exact changed files

- `src/content/attractions/vliegende-bus-julianatoren.json`
- `.oadb-agent/research-notes/wikipedia-queue-250.md`
- `.oadb-agent/research-archive/wikipedia-installations/queue-250-report.md`

## Evidence and applied subset

No existing park-scoped record found. Added stable ID/slug `vliegende-bus-julianatoren`, draft false, existing park `q18770717`. Official https://www.julianatoren.nl/pretpark/attracties/vliegende-bus/ supports identity and vertical bus motion through indexed page text; direct retrieval returned 403. Operating denotes catalogue/lifecycle status, not same-day operation. Official link is in sources (attraction schema lacks website field).

Opened https://www.commissiemer.nl/docs/mer/p20/p2021/2021-02sn.pdf : 13 November 2007 document, existing-layout figure 2.1/page 12 labels vliegende bus. Presence by 2007 retained in description/source, not invented opening event. Parsed document/figure text available; screenshot request failed.

Opened https://fr.wikipedia.org/wiki/Koningin_Juliana_Toren : Zamperla Crazy Bus attribution without inline supporting reference. Opened https://www.zamperla.com/product/crazy-bus : confirms family, not installation. Manufacturer/model fields unset; candidate retained in record sources. Generic flying-carpet type was not promoted to product attribution.

## Coverage

- Identity/park/official link: applied; no park dependency needed.
- Status: applied with explicit live-fetch limitation. Official map https://www.julianatoren.nl/wp-content/uploads/2024/07/JT2024-Plattegrond-v2-web.pdf also includes the ride (indexed content; direct 403).
- Opening/closure/relocation/modifications: presence by 2007 confirmed; exact dates notFound after historical/local searches.
- Manufacturer/family/variant: unresolved. Existing shared Zamperla family available if corroborated; no shared model/organization edits.
- Specifications: notFound. Generic height-filter values and catalogue capacities excluded.
- Wikipedia languages: opened Dutch https://nl.wikipedia.org/wiki/Julianatoren and English https://en.wikipedia.org/wiki/Koningin_Juliana_Toren (no ride details), French page above (candidate attribution). Language links show no German/Italian park translation. Original generic Dutch flying-carpet article fetch blocked. French mirrors are not independent sources.
- Dutch enthusiast searches (Polypweb, Themeparkfreaks, Pretpark.club), Italian manufacturer-language search, and English Flying Bus searches with Zamperla/SBF/Sartori produced no corroborated installation details.
- Historical fallback https://www.moodkids.nl/thema/er-op-uit-thema/2019/07/17/challenge-julianatoren names it in indexed 2019 visit text; opened page anti-bot screen, not used for additional facts.

## Commons/reuse

Exact name and park searches plus https://commons.wikimedia.org/wiki/Category:Julianatoren (19 files) produced no verified suitable File URL. Opened https://commons.wikimedia.org/wiki/File:Julianatoren_20120924_112357.jpg (roller coaster) and https://commons.wikimedia.org/wiki/File:Julianatoren_20120924_165403.jpg (tower); rejected as wrong subjects. Generic 2012 files 124227, 124916, 163558, 163635, 165236 and 165245 returned cache misses. Indexed metadata identifies 124227 as fountain/boats/chair-lift and 163558 as carousel. No actual ride image verified, original downloaded or shared image record touched; no import candidate handed off.

No systematic third-party database extraction. Rides.eu/Lord Park/comparison sites were discovery only. No database values copied. No Nominatim requests, schema/shared entity edits, staging or commits.

## Validation

Pending pnpm check and final diff review.
