# Weather Balloons / Wally’s Weather Balloons — report

Checked 2026-11-15 in assigned worktree/branch. No existing park-scoped attraction found. Added wallys-weather-balloons-darien-lake; reused q3016111, zamperla, zamperla-samba-balloon. No shared entity or concurrent changes edited.

## Coverage

- Identity/area/official link: applied from official ride listing, in sources because attraction schema has no website field.
- Status: conflicting; operating reflects official continued listing only. Visitor claim explicitly documented, no closure date asserted.
- History: reported 1996 opening and 1999/2007 names applied with secondary provenance. Review correction removed the inferred 2012 rename event; the known Weather Balloons → Wally’s Weather Balloons transition is retained undated in description/sources because the schema requires dates on history events. English/French Wikipedia are not assumed independent primary sources.
- Model: Samba Balloon family applied; eight-balloon variant not independently confirmed. Manufacturer catalog consulted, catalog specifications not copied to installation.
- Restrictions: official 36–54 inches; historical park guide confirms companion exception below 36 inches. Only unaccompanied 91 cm stored, no misleading absolute maximum excluding adults. Local newspaper-hosted PDF text opened; screenshot failed cache miss. Full official ADA PDF 404, CloudFront 502, local fetch DNS failure; their search excerpts not used for extra specifications.
- Capacity/speed/dimensions/cycle: notFound as installation-specific facts after park/manufacturer/local searches. Relocation/modification: notFound, no events asserted.
- Commons: notFound. Searched current and historical names plus Darien Lake, and opened https://commons.wikimedia.org/wiki/Category:Six_Flags_Darien_Lake (nine files, two subcategories). No identified ride image, no asset import.
- Languages: opened English/French/German/Dutch park articles; Dutch confirms name, German adds no ride detail. Opened German Samba Balloon, French Balloon Race, Dutch Luchtballonnencarrousel discovery translations. No Italian translation linked; Italian manufacturer-language search Darien/Samba/Zamperla/palloni yielded no installation evidence. Official manufacturer English product page used.
- Local/enthusiast fallback: newspaper-hosted park guide opened; Darien Lake fan wiki Beaver Brothers Bay blocked 402; Coasterpedia search-only Junior Balloon Race designation not adopted. Reddit report opened and retained as unverified.
- Reuse: no systematic database extraction, restricted database import or Nominatim requests. Limited secondary historical facts and primary park/manufacturer facts only.

## Exact changed files

- src/content/attractions/wallys-weather-balloons-darien-lake.json
- .oadb-agent/research-notes/wikipedia-balloon-20.md
- .oadb-agent/research-archive/wikipedia-installations/balloon-20-report.md

## Checks

pnpm check passed: Astro 115 files, 0 errors/warnings/hints; data validation passed (6648 entries across 15 collections). Reviewed new-file diff for scope, IDs, references, source qualifications and history. Research notes/archive are gitignored and require explicit inclusion if the coordinator wants them committed. No staging or commits.

## Review correction (2026-11-15)

Removed inferred 2012 date/event and source-description implementation commentary. Rechecked removal via current official map, official site search and local 2026 opening news search. Official directions https://www.sixflags.com/darienlake/directions links https://qr1.be/U00H, whose PDF is https://media.qrtiger.com/files/2026/03/six-flags-darien-lake-2026-park-map.pdf . Downloaded, text-extracted and visually inspected the map: Wally’s Weather Balloons remains listed in Beaver Brothers Bay. Added this source; map listing alone cannot disprove maintenance removal or establish current operation. No official removal announcement found. Local season-opening news fetch failed; no new factual claim taken from its snippet. Conflict remains sourced and in backlog.

Correction validation passed: pnpm validate:data (6676 entries), then pnpm check (115 Astro files, zero errors/warnings/hints; 6677 entries across 15 collections as concurrent work progressed). Confirmed owned record contains no 2012 date and no remaining implementation commentary. No staging or commit.
