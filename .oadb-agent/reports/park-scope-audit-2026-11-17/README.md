# Park scope review — 17 November 2026

The starting catalogue contained 2,557 parks: 199 published and 2,358 drafts. All records, including historical and planned parks, were screened by identity, linked source classifications and existing research. The preceding inventory work was committed as `08afbd14` before this review.

## Applied outcome

958 park records were removed from `src/content/parks`: 910 drafts and 48 published records. Their original JSON was moved unchanged to `.oadb-agent/research/excluded-venues/2026-11-17/`, together with dependent records whose parent venue is excluded. This archive is outside the content loader and does not publish those venues. Shared organizations, manufacturers, models, image metadata and assets were retained.

| Archived collection | Records |
| --- | ---: |
| parks | 958 |
| attractions | 458 |
| parkRegions | 7 |
| restaurants | 36 |
| shops | 7 |

The catalogue now contains 1,600 parks. Big Red Car Ride was reassigned from the imported ABC Kids World park record to Dreamworld. Guppies was reassigned to a separate historical Wyandot Lake record, preserving the ride while excluding its water-only successor Zoombezi Bay. Wyandot Lake inherits the old import’s draft status; this pass does not publish a new US park.

## Scope judgments

The retained population focuses on fixed amusement venues with a substantive passenger-ride offering. Water-only parks, pools, spas, standalone aquaria/dolphinariums, gardens, museums, food courts, sports/ropes venues, play complexes and show/scenic parks are excluded when their visitor offering does not establish a substantial mechanical amusement area. An incidental visitor train, small carousel or simulator does not by itself make an unrelated venue qualify. This is a scope judgment about the documented offering, not a claim that an excluded venue has never contained any moving equipment.

Mixed parks remain eligible. Bellewaerde, Harry Malter, Eifelpark, Jaderpark, Serengeti-Park, Thüle, Tatzmania, Knuthenborg, Sea World Australia, Adventure World Japan, Le Pal, Touroparc and Öland Zoo and Amusement Park remain. Dedicated family ride areas can qualify alongside indoor play, models or education: KinderRijck, France Miniature and Imsil Cheese Theme Park are retained on that basis. Imsil’s current official Dreamland inventory lists nine attractions; its cheese theme alone would have been misleading.

Historical ride parks are retained even if their rides have closed or their sites have changed use. Coal History Village had the substantial Adventure Family amusement area; Foreldorado offered bumper boats, mini cars and Nautic Jet. Current aquatic labels also do not exclude combined ride parks such as Al Montazah, Dalmaland, Legoland Malaysia, Worlds of Wonder, Splash Planet, Tokyo Summerland and the two Zoomarine parks. Jalavihar’s official dry-ride inventory takes precedence over a broad waterpark label.

Océade was already nested within Bruparck, rather than listed as a standalone park. Bruparck’s four-part leisure complex (Mini-Europe, Océade, Kinepolis and The Village) is archived. Its predecessor Meli Heysel remains as a historical amusement park. Waterpark facilities nested under otherwise qualifying parks/resorts remain; this is not a purge of every aquatic attraction.

Component lands, entrance areas and cross-park themed concepts imported as parks are also archived. Existing area/attraction records under a surviving qualifying parent remain. The original imports are preserved for future collection-level reconciliation. Individual rides mistakenly imported as parks, such as FireWhip and Fort Knalkruit, are archived as erroneous park records; this pass does not invent unsupported new ride records.

## Evidence and limits

`decisions.json` accounts for all 2,557 starting park IDs, original paths, draft flags, source class snapshots, source URLs and reasons. Wikidata’s CC0 classifications were screened for all 2,516 linked park entities. Broad amusement/theme-park labels are useful for initial screening but do not constitute a freshly verified ride inventory. Individual boundary checks used official inventories and maps, government/operator sources, previous sourced park audits and historical fallback articles. The source review depth is recorded per decision.

53 uncertain records remain unchanged and are listed in `follow-up.md`. They are not certified in-scope parks: identity, historical offerings or the scale of a possible ride area needs stronger evidence. In particular, unfamiliar eco/dinosaur venues, historical park boundaries and poorly sourced business imports were retained instead of being deleted from a name or a failed website alone. Thus the full list has been screened, while factual verification of every surviving park’s inventory is not complete.

`archive-manifest.json` records every moved file and its SHA-256 checksum. `dependency-changes.json` records reparenting and the historical Wyandot Lake split. `source-compliance.json` separates access/reuse decisions from factual evidence. Earlier Danish audit reports used a broader visitor-attraction scope; this scope review supersedes those inclusion decisions without rewriting historical reports.

Validation: `pnpm check` passed: Astro reported 0 errors, 0 warnings and 0 hints; data validation passed for 5,874 entries across 15 collections. `git diff --check` passed. Archive checksums, the 2,557-row coverage count, remaining park count and protected mixed zoo/ride-park IDs were checked separately.
