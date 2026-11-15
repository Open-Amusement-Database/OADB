# Accelerator 64 — Desert Race handoff

Researched 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/desert-race-q833115.json`
- `src/content/rideModels/intamin-accelerator-coaster.json`
- `.oadb-agent/research-notes/wikipedia-accelerator-64.md`
- `.oadb-agent/research-archive/wikipedia-installations/accelerator-64-report.md`

No shared park/organization/image/taxonomy records changed. No staging, commit, or cleanup performed. Existing ID q833115, park q702179, slug, Wikidata ID and draft:true preserved. New complete family uses draft:false and existing manufacturer intamin.

## Applied evidence and coverage

- Identity/current status/official links: https://www.heide-park.de/entdecken/attraktionen-shows-entertainment/attraktionsuebersicht/desert-race/ and https://www.heide-park.de/entdecken/attraktionen-shows-entertainment/attraktionsuebersicht/ opened. Current promoted attraction; operating lifecycle retained despite seasonal daily closure. Official source is in sources because the attraction schema has no website field.
- Official specifications applied: 650 m, 19 m, 102 km/h, 4.7 g, height restriction 140–195 cm. Ride duration 49 seconds retained as a note, not a dispatch-cycle interval.
- Manufacturer/family/launch/train configuration: https://www.heide-park-world.de/infos/parkguide/fahrgeschaefte/achterbahnen/desert-race opened. Intamin Accelerator, hydraulic launch, two five-car/20-seat trains. Its dated original diary entries establish passholder preview 2007-05-14 and general public opening 2007-05-15 at 15:00. Detail-page links failed, but entries are readable on the parent page.
- History: https://freizeitparkweb.de/cgi-bin/dcf/dcboard.cgi?az=show_thread&forum=DCForumID31&om=578&viewmode=all opened using Python urllib after browser cache miss. Contemporary reproduced opening report confirms 2006-08-14 foundation ceremony and 2007-05-15 opening; contemporaneous posts independently confirm preview. No supported later relocation/conversion, rename, or permanent closure found.
- Outdoor setting, station launch, desert/helicopter theme corroborated by contemporary independent visit: https://www.parkscout.de/magazin/desert-race-und-eine-ueberraschung/heide-park-soltau (28 August 2007).
- Family primary source: http://www.hullygully.nl/intamin.pdf — actual manufacturer brochure fetched through HTTP and parsed in memory with pypdf after HTTPS web failures. Imprint 08/08; second PDF page lists Accelerator with/without inversions, Dragster, Kingda Ka and Wing Rider, separately from LSM Launch Coaster: Blitz. Indicative configurations are not proof of standardized child models. Created only broad family `intamin-accelerator-coaster`; no customConfiguration flag and no one-off child.
- German specialist corroboration: http://www.coastersandmore.de/rides/xcel/xcelerator.shtml opened through HTTP with urllib after HTTPS certificate/timeout failures. Explains hydraulic cable-winch system, Xcelerator 2002 premiere and Desert Race's Rita-derived layout with added airtime hill and 180-degree turn. Not a claim that Rita and Desert Race are one standardized variant.

## Wikipedia, local-language and access coverage

Opened German, French and Dutch Desert Race articles, the available interlanguage set:
https://de.wikipedia.org/wiki/Desert_Race
https://fr.wikipedia.org/wiki/Desert_Race
https://nl.wikipedia.org/wiki/Desert_Race

English https://en.wikipedia.org/wiki/Desert_Race redirects to unrelated desert racing; it was not stored. Opened discovery https://en.wikipedia.org/wiki/Accelerator_Coaster and followed historical manufacturer brochure links (Wayback unavailable). Current Intamin Desert Race project path could not be retrieved. Also consulted official historical school pack https://www.heide-park.de/media/mpyfk4jr/referatspaket.pdf, confirming 2007 opening and older 2.4-second launch claim.

Wikipedia's 100 km/h, 5 g and 35/49-second differences are superseded by the current official ride figures. Historic launch acceleration and 640/650 m disagreement are documented in source descriptions. Throughput left unset: local site 1,200/hour versus German/Dutch Wikipedia 800/hour, with no authoritative reconciliation. No need for a follow-up merely to repeat this documented conflict. Inversion count, detailed track elements and designer relationship were not taken solely from Wikipedia.

Access/reuse decision: no systematic third-party database extraction, RCDB/Coasterpedia scraping, or Nominatim requests. Search/index/Wikipedia values served discovery. Applied facts come from official pages, original contemporary reports, a manufacturer brochure and targeted local specialist documentation; text is paraphrased. No protected photos reused.

## Commons candidate (coordinator-owned)

https://commons.wikimedia.org/wiki/File:Desert_Race_at_Heide_Park.jpg

File-page metadata inspected: Martin Lewison; photograph 2010-09-12; Flickr original https://www.flickr.com/photos/9036889@N06/4987652047; Commons Flickr upload/license review 2011-09-19; CC BY-SA 2.0; 3264 × 2448 JPEG, 2,312,049 bytes; Commons SHA-1 556f29d3d92f068a0d4a5c1f2b1b7ee14f0e0ed5. No matching existing image record found. Subject fits by metadata; actual visual verification remains pending because image opens returned cache misses. No asset path assigned, download/import, image JSON, or image relationship changed. Coordinator can inspect/import once shared service throttling clears.

Other candidates discovered at https://commons.wikimedia.org/wiki/Category:Desert_Race: File:Desert_Race_Heide-Park_Soltau.jpg and File:Desert_Race_Luftbild.JPG. Their file-page opens failed, so they are not selected.

## Checks and limitations

- Reviewed attraction diff and complete new family JSON; references resolve to existing park and organization plus new family.
- `git diff --check` passed for scoped content changes.
- `pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,712 entries across 15 collections. A non-fatal content-sync notice reported the already-empty contributors collection.
- Research note/archive paths are ignored by Git in this worktree; they exist on disk and are included in this handoff. Coordinator owns any force-staging decision.
- Remaining follow-ups are confined to the notes: image verification/import, shared Land der Vergessenen region, and independently verified Stengel designer attribution. No schema changes made.
