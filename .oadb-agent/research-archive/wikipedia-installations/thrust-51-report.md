# Hypersonic XLC / Thrust Air 2000 completion report

Research date: 2026-11-15. Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; branch: `codex/wikipedia-ride-installations`.

## Exact changed files

- `src/content/attractions/hypersonic-xlc-q1640820.json`
- `src/content/rideModels/s-and-s-thrust-air-2000.json`
- `.oadb-agent/research-notes/wikipedia-thrust-51.md`
- `.oadb-agent/research-archive/wikipedia-installations/thrust-51-report.md`

The last two files are research artifacts and may be ignored by Git. No staging or commits performed. Pre-existing concurrent changes preserved.

## Applied findings and coverage

| Lane | Outcome | Result and evidence |
| --- | --- | --- |
| Identity / park | applied | Existing q1640820, slug hypersonic-xlc, park q2720654 reused. Draft remains true. Candy Apple Grove / later The Grove documented in prose; no existing park-region dependency was available. |
| Status | applied | Corrected operating to removed. Final season 2007, dismantled by 2008 season opening. The 2025 Coaster101 visit still identifies the closed coaster and surviving station. |
| Opening | applied | March 24, 2001, supported by English/German/French Wikipedia and corroborated against the contemporary park's scheduled opening and historical reports of actual 2001 operation. |
| History | applied | August 1, 2000 announcement; 2000 relocation from factory and construction; 2001 public opening; early-2002 temporary closure; reported June 20, 2002 reopening; 2007 closure; 2008 removal. Prototype demonstration in 1999 is historical context, not a separate public-park installation. |
| Date precision | confirmed limitation | Exact October 28, 2007 final day appears on English/French Wikipedia but was not independently established, so closure remains year-only. The original June 20, 2002 reopening article could not be opened; reliance on Wikipedia is explicitly described in the record. No further backlog duplicates these documented limitations. |
| Manufacturer | applied | Reused s-s-worldwide, contemporary name S&S Power. Intermountain Lift fabrication lead remains blocked; no shared organization created. |
| Model | applied | Added s-and-s-thrust-air-2000 and referenced it from q1640820. Model-family classification: historical Thrust Air 2000, no standardized child variant established and no customConfiguration flag. Factory prototype relocation does not require another park or attraction. |
| Specifications | applied | 475.5 m length, 50.3 m height, 40.5 m drop, 128.7 km/h, 90-degree drop, zero inversions, steel track/supports, pneumatic launch/gravity, eight riders per cycle, 137 cm minimum rider height. Imperial originals and conversion provenance retained in sources. |
| Other specs | notFound | No adequately corroborated throughput or train-fleet count; not applied. Wikipedia's 1,380 riders/hour and 4 g lack adequate primary support in reviewed sources. The article's 16-second duration is not necessarily a dispatch-to-dispatch cycle, so it is not placed in cycleTimeSeconds. |
| Official links | applied / notApplicable | Official park announcement, construction release and 2005 map preserved as sources. No current ride product page is expected for a removed attraction; searched park and manufacturer current sites. German Wikipedia links a Kings Dominion archival animation, https://www.youtube.com/watch?v=elitV8hMC08, but that video was inaccessible and not added as verified evidence. |
| Commons | blocked handoff | Category and File metadata reviewed; actual image fetch failed. No download, import, shared image JSON or attraction image relation changed, as assigned. Candidate and provenance below. |

## Key evidence

- Park announcement and fast facts, published 2000-08-01: https://www.ultimaterollercoaster.com/news/archives/august00/stories/080100_01.shtml — manufacturer, section, launch, length, height, passenger count and vertical angles.
- Park construction release, published 2000-10-18 (original release dated October 17): https://www.ultimaterollercoaster.com/news/archives/october00/stories/101800_01.shtml — track shipments and construction underway, steel structure, planned public opening.
- Official 2005 map preserved at https://cpfoodblog.com/wp-content/uploads/2016/02/2005-Paramounts-Kings-Dominion-Map.pdf — park area and 54-inch height requirement.
- https://www.wired.com/2001/03/rollercoaster/ — firsthand factory visit and prototype identity/relocation; date 2001-03-01. Its August relocation timing differs from the park's October shipment report, so only year precision was applied.
- https://newsplusnotes.blogspot.com/2011/02/blast-from-past-s-and-s-powers-thrust.html — relocation, early-2002 downtime, closure/removal history. Retrospective published 2011-02-10, not an event date.
- https://www.coaster101.com/2016/11/07/z-coaster-week-hypersonic-xlc/ — eight-seat train, 133-foot drop, operating years and removal.
- https://www.coaster101.com/2025/05/20/behind-the-scenes-at-twisted-timbers/ — on-site 2025 corroboration of closed coaster and surviving station.
- https://en.wikipedia.org/wiki/Thrust_Air_2000 — discovery and historical model boundary. https://en.wikipedia.org/wiki/Hypersonic_XLC, https://de.wikipedia.org/wiki/HyperSonic_XLC and https://fr.wikipedia.org/wiki/HyperSonic_XLC all reviewed; English is both park-local and original manufacturer's home language. No additional languages were linked for the model article; the ride article linked German/French.
- Current S&S catalog checked: https://www.s-s.com/coaster-pages/air-launch-coaster. Its Air Launch 1800/2700/2900/3100 specifications were deliberately not assigned to this historical 1999 design.

## Commons candidate for coordinator

https://commons.wikimedia.org/wiki/File:PKD-Hypersonic_XLC.jpg

Metadata identifies Hypersonic XLC at Paramount's Kings Dominion; creator Chris Hagerman; own work dated 2005-06-14; CC BY-SA 3.0 available alongside GFDL; JPEG 1024 × 768; 352197 bytes; metadata SHA-1 `51e5ac36494d428736902dd57f91f093cdc995b8`. Appears to show the sign and ride, but actual-image inspection was blocked, so suitability is provisional. Original and thumbnail web opens returned cache misses. No local asset path exists. Coordinator should inspect and verify the original before importing and associating with q1640820.

## Access / reuse decision

RCDB search results and mirrored press releases were discovery only. Its terms at https://rcdb.com/tou.htm require permission for constructing other databases. https://rcdb.com/robots.txt was unavailable through the web tool; direct HTTP returned 418. No RCDB database facts or images were imported; the park announcement/construction facts were sourced to the park releases independently hosted by Ultimate Rollercoaster. Coasterpedia was only used to locate linked original sources; no database extraction. Wikipedia was used for isolated corroboration and explicitly labeled date claims. No systematic database extraction, Nominatim requests or schema changes.

## Validation

`pnpm check` passed: 115 files checked, zero errors/warnings/hints; data validation passed with 6693 entries across 15 collections at check time. An initial sandboxed check failed because the assigned worktree was outside writable roots; the authorized elevated rerun succeeded. `git diff --check` passed. Reviewed owned JSON diff and new model for identity preservation, source coverage, model relationship and unrelated changes. Image verification/import and missing fabricator dependency remain the only unapplied follow-ups in the active backlog.
