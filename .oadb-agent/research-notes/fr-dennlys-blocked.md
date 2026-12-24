# fr-dennlys-blocked — active backlog (2026-11-23)

## Dennlys Park (`q3023222`) — publish blocker

- **Gap:** `administrativeHierarchy` missing on park record.
- **Evidence:** Wikidata Q3023222; park `geo` 50.5705556, 2.1541667.
- **Next step:** Coordinator fills hierarchy via approved Nominatim/location script (workers must not call public Nominatim). Then re-assess `draft: false`.

## Dennlys Park — enrichment lanes (post-roster)

- **Gap:** Manufacturers, ride models, Commons images, per-ride OSM coordinates for 31 new stubs.
- **Evidence:** Official pages e.g. https://www.dennlys-parc.com/pages/attraction.php?name=le_nitro&cat=sensation
- **Next step:** Manufacturer pass + targeted Commons import.

## Dennlys Park — historical roster (optional)

- **Gap:** Removed attractions (Cannibal Pots 2006–2024, Choupette, Mirages, Aéro Mexico, etc.) not in current official directory.
- **Evidence:** https://fr.wikipedia.org/wiki/Dennlys_Parc#Anciennes_attractions
- **Next step:** Add `removed` records only with opening/closure primary sources beyond Wikipedia.

## Parc du Petit Prince (`q16833479`) — blocked roster

- **Gap:** No per-ride official HTTP URLs; SPA lists 34 attractions without slug pages.
- **Evidence:** https://www.parcdupetitprince.com/attractions (POI slider CMS blocks only).
- **Next step:** Inspect https://app.parcdupetitprince.com for public per-attraction deep links or documentable API; otherwise park brochure/press PDF with named rides.

## Luna Park Cap d’Agde (`q125677417`) — blocked roster

- **Gap:** No per-ride pages on operator site; independent units per FAQ.
- **Evidence:** https://www.lunaparkcapdagde.fr/index.html
- **Next step:** On-season photo map, municipal leisure-island signage, or operator social posts naming units with stable URLs.

## Parc du Bournat (`q3558985`) — blocked roster

- **Gap:** Single listing page; ride names in sections, no dedicated URLs.
- **Evidence:** https://www.parclebournat.fr/fr/activites/les-attractions/
- **Next step:** Parse listing + official map/brochure PDF for distinct ride names; create records only if equivalent primary source per ride (not Wikipedia alone).
