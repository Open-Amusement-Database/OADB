# Balloon 10 — Balloon Race at Waldameer

Research completed 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/balloon-race-waldameer.json` — new complete published ride record, immutable ID `balloon-race-waldameer`.
- `.oadb-agent/research-notes/wikipedia-balloon-10.md` — unresolved precision, specification and image follow-ups.
- `.oadb-agent/research-archive/wikipedia-installations/balloon-10-report.md` — this report.

The two research documents are ignored by the repository’s `.oadb-agent/` rule. Nothing staged or committed. Existing concurrent changes were preserved. No park, organization, model, schema, taxonomy or image records changed. Reused park `q3565299` (draft flag left true), manufacturer `zamperla`, and shared model `zamperla-samba-balloon-8`; dependencies resolve and no missing dependency remains.

## Coverage and decisions

| Lane | Outcome | Evidence / decision |
| --- | --- | --- |
| Public identity and park | applied | Official Balloon Race page; no existing attraction linked to `q3565299` found. Existing identically named Plopsaland ride belongs to a different park and was preserved. |
| Current status | applied | Current official attraction page and inventory list the ride. `operating` describes its lifecycle, not availability during the winter off-season. |
| District | notFound | Park markets it among Kiddie Rides; this marketing category does not establish a named park-region dependency. No district invented. |
| Manufacturer and exact variant | applied | 2017 trade announcement names Zamperla Samba Balloon with eight balloons; current park page independently confirms eight spinning vehicles; manufacturer’s eight-arm Samba Balloon 8 matches. Exact variant classification, no custom flag. |
| Announcement | applied | August 2017 announcement, planned for 2018; month precision avoids turning a publication day into an exact announcement day. |
| Opening | applied / precision blocked | 2018 supported by installed ride report and retrospective Screamscape track record. May 5 reported by Wikipedia remains unasserted pending its inaccessible contemporary citation. |
| Closure, relocation, modification | notFound | Official current listing, official history, local reporting leads and contemporary enthusiast coverage found no supported transitions for this ride. No negative claim invented. |
| Technical specifications | applied / notFound | Eight gondolas verified. Park height restrictions retained in original inches and rounded to integer centimetres. Up-to-32 passenger pre-opening report retained as a qualified note; current model catalog values not copied to installation dimensions, speed, cycle or throughput. |
| Official links | applied | Direct official attraction and inventory URLs retained as sources; schema has no attraction website field. |
| Commons images | notFound | Park category has 16 files, no ride-specific file. Commons API broad `Waldameer balloon` search returned only an unrelated 1909 Billboard PDF; subsequent exact quoted name/Samba searches returned HTTP 403. Web site-specific search also yielded no ride-specific photo. No asset imported. |

## Key sources opened

- https://waldameer.com/park-attractions/balloon-race/ — identity, current listing, eight rider-spun vehicles, motion, 30/36-inch minimums and one rider above 54 inches per gondola.
- https://waldameer.com/park-attractions/ — current inventory and Kiddie Rides classification.
- https://blooloop.com/theme-park/news/waldameer-adds-two-new-attractions-2018/ — 2017-08-14 announcement, manufacturer, Samba family and eight vehicles.
- https://www.zamperla.com/product/samba-balloon8 — model variant and model-level catalog data; does not establish installation-specific dimensions or operating cycle.
- https://coasternation.com/waldameer_additions/ — 2018-04-20/21, assembled ride and reported 32-passenger maximum. Prospective May 25 park opening is not evidence of the ride’s actual opening day.
- https://screamscape.com/html/waldameer_park.htm — retrospective 2018 Samba Balloon addition.
- https://amusementtoday.com/backissues/AT-October-2017-LoRes.pdf — page 15, 2018 announcement of eight-basket Zamperla Samba Balloon; corroborating coverage likely shares announcement origin with Blooloop, not counted as independent confirmation of opening.
- https://en.wikipedia.org/wiki/Balloon_Race_(ride) — discovery only.
- https://en.wikipedia.org/wiki/Waldameer_%26_Water_World — May 5 opening-day lead and citation to Greg Wohlford.

## Languages, local sources and access/reuse

Opened the available French park translation https://fr.wikipedia.org/wiki/Waldameer_Park (2018/Zamperla listing), plus relevant German https://de.wikipedia.org/wiki/Samba_Balloon , French https://fr.wikipedia.org/wiki/Balloon_Race and Dutch https://nl.wikipedia.org/wiki/Luchtballonnencarrousel model articles. These supplied no stronger installation-specific facts. Italian manufacturer-language searches (`Waldameer Zamperla palloni 2018`) supplied no additional direct installation source; the manufacturer’s official product page was checked. German enthusiast coverage at https://www.parkerlebnis.de/waldameer-water-world-2018-neuheiten-ankuendigung_48698.html was a matching discovery lead, but direct opening failed, so it is not a record citation.

Local-source leads: https://www.goerie.com/story/news/local/2018/05/06/waldameer-opens/12285953007/ returned browser cache miss and direct HTTP 402; no paywall bypass attempted. https://www.goerie.com/story/special/2021/05/12/waldameer-park-water-world-timeline-look-when-rides-opened/7235600002/ was robots-blocked. Official history https://waldameer.com/about/park-history/ contains no Balloon Race entry. Erie Reader June 6, 2018 and Chautauquan Daily July 12, 2018 park-ad PDFs were discovered but could not be fully parsed, so no facts were applied from snippets. Erie Yacht Club July/August 2018 PDF opened but ad screenshot failed; not used as a record citation.

Specialist database search hits (Coasterpedia, Coaster.cloud and Lord Park) remained discovery leads; no systematic database extraction or restricted database facts were applied. The record uses independently sourced facts with original concise prose. No Nominatim requests.

## Image search and provenance

https://commons.wikimedia.org/wiki/Category:Waldameer_Park examined. https://commons.wikimedia.org/wiki/File:Waldameer_overview.png has only park-wide metadata, and the preview failed to load; it was not accepted as a Balloon Race photo. There is no selected image, image record or asset path. Commons source/license verification is therefore not applicable to this change. Park promotional photographs were not imported.

## Validation and review

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed 6,637 entries across 15 collections. The content loader emitted its existing empty-contributors-directory notice. `git diff --check` passed. Reviewed the new file using `git diff --no-index -- /dev/null src/content/attractions/balloon-race-waldameer.json` for identity, relationship IDs, source coverage and unsupported precision. Research notes contain only actionable remaining gaps; no changes to shared entities or other chats’ files.
