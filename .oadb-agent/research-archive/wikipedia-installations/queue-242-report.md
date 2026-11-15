# Queue 242 completion report — Der lustige Papagei

Checked 2026-11-15 in the assigned worktree/branch. Immutable ID, park/region references, draft=false and existing restrictions preserved. No shared entity edits, image imports, staging or commits.

## Exact changed files

- src/content/attractions/phantasialand-der-lustige-papagei.json
- .oadb-agent/research-notes/wikipedia-queue-242.md
- .oadb-agent/research-archive/wikipedia-installations/queue-242-report.md

## Applied evidence and coverage

Identity/current operating offering/Fantasy/outdoor location confirmed by https://www.phantasialand.de/de/themenpark/einzigartige-attraktionen/der-lustige-papagei/ . Added original factual description and ride-specific Dutch Wikipedia link. Official page confirms forward/backward motion and four people including at most two adults per row.

Model-family classification: Zamperla Crazy Bus, reusing existing `zamperla` and `zamperla-crazy-bus`. Contemporary 2010-03-20 report https://www.parcplaza.net/2010/03/phantasialand-devoile-ses-nouveautes.html explicitly identifies both; corroborated by the German installation article https://www.freizeitpark-welt.de/freizeitparks/phantasialand/attraktionen/der-lustige-papagei-r899 . Generic flying-carpet terminology describes motion rather than a competing manufacturer product. No customConfiguration flag: themed body alone does not establish a bespoke mechanical configuration. Manufacturer https://www.zamperla.com/product/crazy-bus confirms family/theme flexibility. No missing dependencies.

Opening 2010-04-01 supported by first-hand https://www.rideonblog.com/vor-ort/phantasialand/2010/01-april : explicitly dates the season opening and describes Papagei as immediately available, while distinguishing future Würmling Express. Corroborating park press release reproduced 2010-04-01: https://www.freizeitpark-welt.de/freizeitparks/phantasialand/news/phantasialand-startet-die-saison-2010-n1937 . Exact date is not based solely on publication date. Added publicOpening history.

Specifications: installation article reports 7 m, 24 riders, 480/hour; https://www.solars.de/cgi-bin/p.pl/parks/freizeitparks/phantasialand/der_lustige_papagei.html corroborates height and https://www.pretparken.be/NL/Attractie/4309/ corroborates seating. Hourly figure stored as estimated. Catalog dimensions, duration and restrictions were not transplanted onto this 2010 ride. Installation speed/cycle duration unresolved, documented in backlog.

Closure/relocation/modification lane: targeted searches in German and historical RideOnBlog review found no supported later event. Current official offering supports operating status. No claim that undocumented maintenance never happened.

## Language and source lanes

Opened https://nl.wikipedia.org/wiki/Der_lustige_Papagei and https://de.wikipedia.org/wiki/Crazy_Bus . Dutch ride article links only a German counterpart; direct German ride-title fetch failed. Opened park pages in German, English, French, Italian and Dutch: https://de.wikipedia.org/wiki/Phantasialand , https://en.wikipedia.org/wiki/Phantasialand , https://fr.wikipedia.org/wiki/Phantasialand , https://it.wikipedia.org/wiki/Phantasialand , https://nl.wikipedia.org/wiki/Phantasialand . Where detailed, they agree on Zamperla/Crazy Bus/2010. Original generic Dutch discovery URL failed, but ride-specific article was accessible. Italian manufacturer-home-language search found no stronger installation primary material. Spanish park-page discovery added no specifications. French ParcPlaza and Spanish ParquePlaza are sister reports, not independent sources. German official park, first-hand RideOnBlog and Solar plus Dutch Pretparken cover local/enthusiast evidence. Coasterpedia/coaster.cloud/W8baan were discovery only. Wikidata Q2219959 appeared through Wikipedia/Commons; direct entity fetch returned 403, so no ID added.

## Access/reuse decision

Single-ride factual research, not bulk extraction. https://www.freizeitpark-welt.de/robots.txt and https://www.freizeitpark-welt.de/impressum.php fetched HTTP 200 via terminal after web-tool failures. Robots disallows selected legacy/database paths for Googlebot, not public article/news URLs used. Publisher retains copyright; no reuse license inferred. Used only small corroborated factual values with attribution and original prose; no copied article text/photos. Solar labels text CC BY-SA 4.0. Pretparken served as corroboration only. Dutch Wikipedia technical figures derive from Freizeitpark-Welt and are not independent evidence.

## Commons handoff

https://commons.wikimedia.org/wiki/File:Der_lustige_Papagei.jpg — own work Stefan Scheer, 2010-09-13, CC BY-SA 3.0, JPEG 3168 × 4752, 4,498,900 bytes, SHA-1 `1948689b4723374f26390eb56bbcb4b920138a6c`. OADB inspect connector verified original/provenance at 2026-11-15T19:32:24Z. Current description identifies the ride; original upload comment mistakenly says Würmling Express. Commons page/redirect rendering failed, so visual review remains with coordinator. No matching existing image record found. No local asset path: downloads/imports/linking reserved for coordinator.

## Limitations and validation

Image visual review/import pending coordinator. Installation speed/duration remain unsupported. No installation-specific manufacturer drawing or serial number found; family attribution supported by contemporary/local sources. All enrichment lanes investigated; remaining limits recorded in backlog.

Validation: `pnpm check` ran after edits. Astro: 115 files, zero errors/warnings/hints. Data validation failed only on unrelated `src/content/attractions/q4396386-q4396386.json` history.2 (unrecognized statusAfter) and history.3 (invalid input); no edits made to that other owner’s file. Initial unprivileged check could not write Astro cache, so reran with approved worktree access. `git diff --check` passed; reviewed scoped attraction diff for identity, references, source coverage and preservation. Both research files are gitignored and will need explicit force-add by the coordinator if committing them. Browser visual fallback also unavailable (`iab` not available).

Focused validation passed: attraction Zod schema and existing park, park region, manufacturer and ride-model ID references.
