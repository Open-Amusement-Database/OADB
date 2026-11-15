# Accelerator 73 — Stealth, Thorpe Park

Checked 2026-11-15. Full attraction enrichment, supported subset applied. Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; existing branch retained. No staging or commits.

## Exact changed paths

- `src/content/attractions/stealth-thorpe-park.json` — new park-scoped record; no prior Stealth/name/Q2335312 match existed.
- `.oadb-agent/research-notes/wikipedia-accelerator-73.md` — remaining verification work.
- `.oadb-agent/research-archive/wikipedia-installations/accelerator-73-report.md` — this report.

## Applied findings and evidence

- Identity: Stealth at Thorpe Park, Q2335312; existing park `q2301819` and manufacturer `intamin` reused. New record `draft: false`; existing park draft untouched. No park-region dependency created.
- Operating lifecycle status, outdoor steel ride; the annual park off-season is not a permanent closure. Official ride page https://www.thorpepark.com/explore/theme-park/rides/stealth/ and operator's 2026 anniversary article https://backstage.merlinentertainments.biz/2026/stealth-turns-20-thorpe-park-hosts-sky-high-birthday-celebration-on-iconic-rollercoaster/ confirm continued offering.
- Public opening 15 March 2006: English and German Wikipedia agree; Merlin confirms March 2006 and contemporaneous Attractions Management (17 March 2006) confirms opening that month. https://en.wikipedia.org/wiki/Stealth_(roller_coaster), https://de.wikipedia.org/wiki/Stealth_(Thorpe_Park), https://www.attractionsmanagement.com/attractions-news/Stealth-flies-high/14399.
- Official figures: hydraulic launch, 0–80 mph in 1.8 s, 62.5 m height, 140 cm minimum; stored speed 128.7 km/h is rounded conversion. Zero inversions and 90-degree descent corroborated across English/German/French Wikipedia. Twenty riders per train supported by contemporary trade reporting.
- Intamin https://www.intamin.com/project/stealth/ verified via curl after web fetch timeouts. Manufacturer confirmed; page counters rendered zero and were not imported. Its LSM product breadcrumb does not establish conversion, contradicted by the current park's hydraulic description. Family classification: Accelerator Coaster; reused newly available `intamin-accelerator-coaster` from the Desert Race owner. No shared records edited.
- Official link retained in sources (attraction schema has no website field). Public description covers drag-racing theme and launch. No supported relocation, closure, or manufacturer conversion found. The 2007 launch adjustment remains follow-up rather than a fabricated history event.

## Discovery and reuse review

Reviewed available English, German, French and Spanish Wikipedia articles (all four linked editions). German prioritizes the manufacturer's home language; https://fr.wikipedia.org/wiki/Stealth_(Thorpe_Park) adds no independently established detail. https://es.wikipedia.org/wiki/Stealth_(monta%C3%B1a_rusa) contains unsourced 2008/78.5 m/137 km/h claims contradicted by the operator and was not used for those facts. QID confirmed there.

Local/contemporary fallbacks: https://www.the-independent.com/news/uk/this-britain/the-ride-of-your-life-rollercoaster-is-faster-than-motor-racing-car-6106643.html read; supports 20 riders, opening context and launch. Its US timestamp is 15 March 19:00 EST (16 March UK); relative “yesterday” should not be naively interpreted as 14 March. Its physically suspect negative G claim was not adopted. Theme Park Review opening-day posts were found but direct page returned 403. German Coastersandmore EAS 2006 and records pages were discovered but HTTPS access failed (certificate hostname mismatch via Python); no bypass attempted. Archived German launch-change source unavailable. RCDB and other commercial indexes used only as search leads, no systematic extraction or database copying. Wikipedia facts independently selected; no article prose copied.

Length omitted: trade report says 500 m, translations say 400 m; source descriptions preserve conflict. Uncorroborated force, hourly capacity and historical timing omitted. No exact variant/custom configuration asserted.

## Commons handoff

Candidate: https://commons.wikimedia.org/wiki/File:Stealth_Thorpe_Park_2.jpg. File-page metadata inspected: Neil Lewin / Neilzone, CC BY-SA 2.5, 1944 × 2592, JPEG, 2.44 MB. Original upload 9 June 2006; EXIF 15 March 2006. Description explicitly identifies the Thorpe Park ride. Actual thumbnail fetch failed (cache miss), so suitability is provisional pending visual review. No local asset path or image ID; downloads/imports/shared records reserved to coordinator under assignment. No import attempted during reported service rate limit.

## Validation and scope review

`pnpm check` passed: Astro checked 115 files, 0 errors/warnings/hints; final data validation after model attachment passed 6715 entries in 15 collections. Benign empty contributors glob log only. New record reviewed in full and `git diff --check` run; dependencies resolve for applied fields. Record was reread before validation. Existing concurrent edits untouched; newly available model reread and linked after final dependency check. Research files are documentation only. No schema, shared organization, park, model, or asset changes.
