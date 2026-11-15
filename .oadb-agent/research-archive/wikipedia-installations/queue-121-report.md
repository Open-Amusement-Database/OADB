# Queue 121 completion report — London Bus, Europa-Park

Research and content edits completed 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`. Image handoff and documented factual uncertainties remain below. No staging or commit performed.

## Exact changed files

- `src/content/attractions/london-bus-europa-park.json` — new complete record, draft false.
- `src/content/rideModels/zamperla-crazy-bus.json` — existing immutable family ID and draft flag preserved; clarified family and added historical catalog source.
- `src/content/rideModels/zamperla-crazy-bus-park-model.json` — new standardized historical variant.
- `src/content/rideModels/zamperla-crazy-bus-trailer-model.json` — new standardized historical variant.
- `.oadb-agent/research-notes/wikipedia-queue-121.md` — unresolved follow-up only.
- `.oadb-agent/research-archive/wikipedia-installations/queue-121-report.md` — this report.

## Coverage and evidence

| Lane | Outcome |
| --- | --- |
| Identity, park, area | Applied: London Bus at Europa-Park, existing park ID q159144; England area described in prose. No existing corresponding park-region record was found and none was created outside ownership. No name collision with unrelated London Bus rides was merged. |
| Present status | Applied: operating, supported by current official attraction and seasonal listing checked 2026-11-15. |
| Dates | Applied: press opening 2008-03-13 and public opening 2008-03-15, distinguished using official release, eyewitness press report and same-day local news. |
| Earlier history | Applied in source description: London Bus and Crazy Taxi occupy the former Baron William’s Mystery Hall site. No prior operating location, renaming or relocation evidence found. |
| Later modification | Blocked: indexed 2023 overhaul lead could not be opened/corroborated; see backlog. No closure/reopening invented. |
| Manufacturer/model | Applied: Zamperla Crazy Bus family. Park World’s contemporary report directly identifies the product. Exact chassis unresolved; no customConfiguration flag. |
| Specifications | Applied: 7 m, 24 seats in one gondola, claimed 400 people/hour, 120 cm unaccompanied. Two-minute ride and under-six accompaniment described in prose. Ride time is not treated as total cycle time. Installation-specific speed, power, footprint and loading time not found in reviewed official, historical and enthusiast sources; family catalog values not copied onto ride. |
| Official link | Applied as source: https://www.europapark.de/de/freizeitpark/attraktionen/london-bus . No standalone attraction website field exists. |
| Commons | Candidate metadata and license verified; visual review/import handed to coordinator. |

Key evidence:

- https://www.europapark.de/de/freizeitpark/attraktionen/london-bus — current identity, status, manufacturer, operating requirements and installation specifications; English counterpart also checked via search. Park page’s 7 m takes precedence over changing catalog specifications.
- https://parkworld-online.com/europa-park-strengthens-english-offering/ — dated 1 June 2008; specifically identifies the themed Crazy Bus. Browser fetch failed, but direct HTTP retrieval returned the full article and was read.
- https://presse.europapark.com/de/presse/nachricht/datum/2008/03/13/saisonstart-im-europa-park-mit-englischem-fest/?type=2 — official opening-weekend and press-event dates.
- https://onride.de/forum/-2/groszer-bericht-zur-presseeroffnung-europa-park-2008-42808 — eyewitness report of the 13 March press event, posted 14 March; ribbon cutting and rides confirmed.
- https://www.eichwaelder.de/eichwald04-2008presse-03.html — preserved 15 March local news confirms public operation that morning.
- https://epfriends.de/index.php?thread/211-london-bus/ — local enthusiast confirmation of family and one 24-seat gondola.
- https://s3.amazonaws.com/appforest_uf/f1533049088775x903259628219530000/Field%20Reference%20Manual%20%234%201993.pdf#page=20 — primary manufacturer sheet dated June 1991; page visually rendered and inspected. Its explicit Park Model/Trailer Model distinction supports the two child records. Both existing family consumers, Gekke Koets and Graffiti Shuttle, retain valid family references; no new mandatory invariant or change to other attractions.
- https://www.zamperla.com/product/crazy-bus — current family and alternative themes. Current webpage/cached results disagree on 7.1 versus 7.8 m and passenger mixture; no new variant inferred from that drift and no catalog values imposed on London Bus.

## Language and fallback coverage

The discovery article https://fr.wikipedia.org/wiki/Tapis_volant_(attraction) was read as a broad type lead. Its available English translation https://en.wikipedia.org/wiki/Ali_Baba_(ride) was checked; the Dutch https://nl.wikipedia.org/wiki/Vliegend_tapijt_(attractie) failed twice. German https://de.wikipedia.org/wiki/Crazy_Bus and German, English and Italian Europa-Park articles were checked for alternate terms; Italian uses Flying bus. German official releases, onride and epfriends provided stronger corroboration. Italian searches including Parksmania produced no additional Europa-Park-specific manufacturer evidence. Contemporary Park World and the manufacturer catalog resolved the product without relying on Wikipedia’s generic type label. No standalone London Bus Wikipedia identity was established.

Access/reuse: this was a targeted single-attraction investigation, not systematic extraction of a third-party database. Search hits from Coasterpedia, Coaster.cloud and Freizeitpark-Welt were discovery only; none supplied applied facts. Primary manufacturer documents were used directly. No Nominatim request, shared park/organization edit or schema change.

## Commons handoff

File page: https://commons.wikimedia.org/wiki/File:Europa-Park_-_London_Bus_(01).JPG

- Subject metadata: London Bus, Europa-Park, Rust, Germany; own work, 2012-08-09.
- Creator: Jérémy-Günther-Heinz Jähnick.
- License: CC BY-SA 3.0, importer license ID `cc-by-sa-3-0`.
- Verified original: image/jpeg, 3648 × 2736, 4,365,359 bytes; SHA-1 `22381011adc1e5f4e6f20319de6fcd000b2f5f20`.
- OADB inspection status verified at 2026-11-15T19:31:50.971Z. File page and metadata read. No asset path or image ID created.
- Selection: promising subject-specific candidate, pending coordinator visual confirmation. In-app browser unavailable and browser inventory empty; web image retrieval supplied only a display placeholder to this session. Do not treat metadata verification as completed visual review.

## Validation and scope review

`pnpm check` passed: Astro checked 115 files with zero errors, warnings or hints; data validation passed for 6,786 entries in 15 collections. `git diff --check` passed. Reviewed all four content files for identity, resolved relationships, chronological history, supported units, draft preservation and scope. Existing unrelated concurrent files were left untouched. Remaining work is limited to the three explicit backlog items; no investigated lane is silently omitted.
