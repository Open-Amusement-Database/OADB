# sky-swat-40 — Slammer at Thorpe Park

Checked 2026-11-15. Scope: full park-scoped attraction enrichment and exclusive shared S&S Sky Swatter model dependency. No staging, commits, schema changes, image imports or Nominatim requests.

## Exact files for this chat's separate commit

- `src/content/attractions/slammer-thorpe-park.json` — new attraction, ID `slammer-thorpe-park`, draft false.
- `src/content/rideModels/s-and-s-sky-swatter.json` — new family, ID `s-and-s-sky-swatter`, manufacturer `s-s-worldwide`, draft false.
- `.oadb-agent/research-notes/wikipedia-sky-swat-40.md` — unresolved work.
- `.oadb-agent/research-archive/wikipedia-installations/sky-swat-40-report.md` — this report.

Existing park `q2301819` and manufacturer `s-s-worldwide` reused without modification; park draft true preserved. Concurrent balloon-ride and organization edits left untouched. No park dependency needed. No travelling-unit or relocation identity applies to Slammer; AstroWorld SWAT and New England Catapult are outside this ride assignment and remain separate park identities. The model is reusable by their owners.

## Evidence and coverage

| Lane | Outcome and evidence |
| --- | --- |
| Identity and park | Applied: Slammer at Thorpe Park; official https://www.thorpepark.com/about-thorpe-park/heritage/ supports name, park, 2005 opening and 2017 retirement. No unverified area relationship added. |
| Model/manufacturer | Applied family classification: https://rideentertainment.com/thorpe-park-enjoys-a-season-of-ss-powered-thrills/ directly identifies the S&S Sky Swatter and Slammer. English manufacturer-home-language research prioritized. Current https://www.s-s.com/ does not list this legacy product; historical supplier release provides primary evidence. No standardized variants found, no bespoke flag needed. |
| Model fingerprint | Opposing platforms and vertical forward/backward rotations corroborated by park press release https://www.ultimaterollercoaster.com/news/archives/2003/stories/020703_01.shtml . No reason to introduce extra child models. |
| Opening | Conflicting: 28 March 2005 in contemporary https://www.attractionsmanagement.com/index.cfm?codeID=10739&pagetype=news versus 26 March in https://www.parkerlebnis.de/slammer-thorpe-park-geschlossen-2017_42604.html . Both retained as sourced candidates, not arbitrarily resolved. |
| History | Applied temporary closure 29 March 2005 from contemporary trade report; permanent retirement announcement 4 May 2017 from https://riderater.co.uk/6499/slammer-ride-leaving-thorpe-park/ . Existing downtime and retirement are distinguished from last passenger operation. No supported relocation or renaming found. |
| Present status | Removed: https://www.themeparkguide.co.uk/news-page/Thorpe-Park-Slammer-Removal-Complete reports completed removal on 16 March 2025. Event precision is year because report date is only an upper bound on actual demolition completion. |
| Technical data | Applied 48 riders, two opposing groups of 24, dynamic height 105 ft converted exactly to 32.004 m from supplier release. Did not confuse dynamic height with free-fall drop. Exact speed, forces, cycle duration, throughput and restrictions remain unapplied pending better sources. |
| Official links | Official heritage page stored as source. Attraction schema has no website field; no schema change needed. Wikipedia link is model article's Slammer section, not a fabricated dedicated article. |
| Languages/local sources | English Wikipedia checked for citation discovery; only linked translation is French, direct reading blocked. German Parkerlebnis opened and independently preserves date discrepancy. UK trade and enthusiast reports opened for operational/removal evidence. |
| Commons | Candidates discovered as described below; visual inspection/import blocked/deferred, no image IDs assigned. |

## Commons handoff

Preferred overview candidate: https://commons.wikimedia.org/wiki/File:Slammer_at_Thorpe_Park_-_geograph.org.uk_-_467533.jpg — George Evans; 2007-06-14; CC BY-SA 2.0; 640×480; original provenance https://www.geograph.org.uk/photo/467533 . Metadata describes the correct Thorpe ride rotating around its pivot. Actual image not visually verified because direct retrieval failed.

Detail candidate: https://commons.wikimedia.org/wiki/File:Slammer_at_Thorpe_Park_(J.Thompson)_03.jpg — Jeremy Thompson; 2010-06-06; CC BY 2.0; 2112×2816; https://www.flickr.com/photos/rollercoasterphilosophy/4704432940/ . Commons metadata describes one row of seats and restraints and records Flickr license review. Suitable potential secondary detail image, subject to coordinator visual verification.

Reject `File:Slammer.jpg`: computer-worm illustration, not the ride. `File:Slammer_at_Thorpe_Park.jpg` is only 150×200 and metadata dates conflict; prefer the overview above. No downloads/imports, image records or asset paths created.

## Access/reuse

No systematic database extraction performed. PlanIt Park, Queue Times and Coasterpedia appeared as discovery leads only; no stored values depend on their tables. Applied data comes from official/supplier releases and individually opened editorial reporting, expressed as concise factual summaries. French and Commons direct retrieval were blocked; index snippets are labeled discovery and not treated as visual inspection. Manufacturer, park, trade and local reporting were opened successfully.

## Validation

Final `pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6674 entries across 15 collections. The glob loader noted the existing empty contributors collection. Reviewed the full new-record diffs for IDs, dependency references, evidence and historical precision. Subsequent wording-only correction aligned the removal source description with year precision. No commit or staging performed.
