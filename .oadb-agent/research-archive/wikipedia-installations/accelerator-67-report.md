# Accelerator 67 — Matugani at Lost Island Theme Park

Researched November 15, 2026 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed files

- `src/content/attractions/matugani-q134966734.json`
- `.oadb-agent/research-notes/wikipedia-accelerator-67.md`
- `.oadb-agent/research-archive/wikipedia-installations/accelerator-67-report.md`

No park, organization, model, schema, image, or asset edits. No staging or commits. Existing immutable ID `q134966734`, park ID `q105806364`, Wikidata ID, slug and `draft: true` preserved. The separately scoped Kanonen record was inspected but left untouched. Concurrent files were re-read before mutation.

## Applied findings and evidence

- Current identity/status: Matugani, operating attraction at Lost Island Theme Park, Yuta realm, outdoor steel hydraulic-launch coaster. Official current page fetched successfully directly via Python after web fetch returned 502: https://www.thelostisland.com/amusement-park/attractions/rollercoasters/launch-coaster/ . A seasonal closure on the park calendar is not permanent ride closure.
- Manufacturer: Intamin, reused `intamin`. Refurbishment was with Intamin, with no supported change of manufacturer or launch family.
- Model family: reused the newly arrived `intamin-accelerator-coaster` record owned by Desert Race. Inspected its Intamin 2008 brochure evidence. No exact variant or `customConfiguration` asserted. Independent identification in ACE's 2024 conference page: https://www.aceonline.org/m/event_details.asp?id=1762325 ; corroboration https://www.themeparkarchive.com/parks/lost-island/matugani . The ACE event page was available in full indexed text; direct fetch returned 403. Theme Park Archive was opened.
- Opening: May 20, 2023, not the discovery table's 2005. ACE's firsthand report by Tom Nickerson, “Matugani Is Alive,” in its 2023 digest, explicitly describes that date and Intamin refurbishment. https://higherlogicdownload.s3.amazonaws.com/ACEONLINE/7b159721-f2d7-4afc-8d7e-0199fe2b5ad4_file.pdf . The web tool successfully opened the indexed signed PDF and returned the article at extracted lines 5182–5238. Canonical unsigned URL currently returns 403; signed expiring query credentials are deliberately not stored. The article's printed issue label says April 2023 despite describing May opening; event date comes from the explicit narrative, not the issue label.
- History/prose: original Kanonen at Liseberg 2005–2016; acquisition in 2018; green repaint and serpent trains; 2022 planned debut postponed to 2023 due to parts, scheduling and testing. https://www.coaster101.com/2025/06/25/20-in-2025-kanonen-matugani/ (opened), ACE article above. Original installation dates are contextual prose rather than a false 2005 opening event for this park-scoped record. The 2022 announced plan and actual 2023 public opening are recorded in history.
- Specifications: 440 m track, 24 m height, two inversions. ACE's event material lists 1,443.5 ft and 78.7 ft, rounded back to nominal metric values. The contemporary technical interview at http://www.coastersandmore.de/rides/kanonen/kanonen_eng.shtml confirms 440 m track, 24 m top hat in its narrative, loop and in-line twist, hydraulic propulsion and manufacturer. Read over HTTP because HTTPS hostname validation failed. The table's 25 m height differs from the 24 m top hat narrative; current ACE material supports 24 m.
- Current rider restriction: official 52 inches, stored as 132 cm rounded to schema integer precision, with original unit in source description.
- Official link is retained as a source because attraction records have no website field.
- Park/district corroboration: https://www.inparkmagazine.com/placing-lost-island/ (opened) interviews the project team about exchanging the Matugani/Yuta Falls sites for soil reasons, with the midway under Matugani's top hat. No shared park-region record was created.

## Languages, scope and reuse

Opened available relevant English, German, Swedish and French Wikipedia pages: https://en.wikipedia.org/wiki/Matugani , https://de.wikipedia.org/wiki/Kanonen , https://sv.wikipedia.org/wiki/Kanonen , https://fr.wikipedia.org/wiki/Kanonen . Followed Swedish official Liseberg press release https://www.mynewsdesk.com/se/liseberg/pressreleases/legendariska-1576685 and the German enthusiast publisher Coastersandmore's English technical interview. These corroborate historical identity; the English article's unsupported duration/restriction and different launch-speed figures were not adopted. Manufacturer-site search found current general catalogs rather than a Matugani project page; no generic current LSM product was substituted for the hydraulic system.

RCDB, Coasterpedia, Captain Coaster, Coaster.cloud and other specialist-database search results were discovery leads only. No systematic database extraction or reuse was performed. Facts were sourced from park pages, firsthand interviews/reports, ACE event material and the independently read encyclopedia discovery pages. No Nominatim requests.

## Unapplied or limited fields

- Speed: conflicting era/source claims documented in record source descriptions. Park advertises acceleration to 40 mph; original Kanonen technical interview gives 75 km/h, while ACE's historical narrative says 45 mph. No verified current maximum-speed value asserted. This discrepancy is already documented, so no duplicate backlog item.
- Capacity/train count: historical two 16-seat trains and 930 riders/hour are explicitly scoped to Liseberg in source description. Current train fleet/throughput not independently established by accessible official material; omitted. Contemporary Lost Island eyewitness report is approximately 90 seconds, historical sources use other duration definitions; no operational cycle time inferred.
- Drop height, current maximum G-force and track gauge: not found in the official/current and contemporary fallback sources checked; omitted.
- No evidence of a new model/manufacturer conversion. Refurbishment is recorded in the public opening description and general history.

## Commons handoff

Preferred metadata candidate: https://commons.wikimedia.org/wiki/File:Matugani_Top_Hat.jpg — FigmentJedi, own work, August 7, 2025, CC BY 4.0, 4608 × 3456, JPEG, 3.27 MB; description says Matugani viewed through trees. Full indexed File metadata was read; direct page access failed (403/cache miss), actual image was not visually verified. This is a candidate, not an approved image.

Alternates: https://commons.wikimedia.org/wiki/File:Lost_Island_IMG_20230818_153753194.jpg and https://commons.wikimedia.org/wiki/File:Lost_Island_IMG_20230818_154839219_HDR.jpg — indexed as Matugani, Alex234, CC0. Historical https://commons.wikimedia.org/wiki/Category:Kanonen,_Liseberg also found; current-site candidates preferred. Coordinator must complete visual inspection and importer verification. No downloads, imports, shared image records, image links or asset paths created.

## Validation

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6709 entries across 15 collections. `git diff --check` passed for the attraction. Diff reviewed for identity, preserved draft status, ownership, current versus historical specifications and source coverage.

Coordinator review: the separate Kanonen record now has removed status and sourced 2016 closure, preserving its Liseberg identity. Removed the resolved cross-record correction from the backlog; image and optional area dependency remain.
