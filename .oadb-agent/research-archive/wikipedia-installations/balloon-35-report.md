# Balloon 35 — Walibi Holland

Research date: 2026-11-15. Worktree: /Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb. Branch: codex/wikipedia-ride-installations.

## Exact changed files

- src/content/attractions/q14941890-q14941890.json
- src/content/rideModels/sbf-visa-wonder-flight.json
- src/content/rideModels/sbf-visa-wonder-flight-8.json
- .oadb-agent/research-notes/wikipedia-balloon-35.md
- .oadb-agent/research-archive/wikipedia-installations/balloon-35-report.md

The research directories are ignored by Git. Added the Wonder Flight family and eight-vehicle variant under explicit follow-up ownership. No image, park, organization or taxonomy files changed. No staging or commits. Existing ID q14941890, slug fibis-bubble-swirl, Wikidata ID, draft:true, park/region references and source preserved. Other workers’ changes left untouched.

## Coverage and evidence

| Lane | Outcome |
| --- | --- |
| Public identity | Applied: Bubble Swirl, formerly Fibi’s Bubble Swirl. Official https://www.walibi.nl/nl/park/attracties/bubble-swirl confirms current name. |
| Park/area | Confirmed existing Walibi Holland / Walibi Play Land references against official attraction page. |
| Status | Confirmed operating lifecycle from official current lineup; seasonal daily closure does not imply permanent closure. |
| Opening/history | Applied 2000 opening as Elmer’s Weather Balloons; 2005 Bonte Ballonnen; 2011 Fibi’s Bubble Swirl; 2026 Bubble Swirl. Local history https://walibi24.nl/parkinformatie/attracties/walibi-play-land/fibis-bubble-swirl/ and https://www.pretparken.be/NL/Attractie/3090/fibis-bubble-swirl support the first three periods. Exact opening day not found. |
| Recent modification | Applied completed 2026 repaint/retheme in rename history, from https://www.looopings.nl/weblog/32257/Walibi-Holland-geeft-vijf-attracties-een-andere-naam-themagebied-wordt-getransformeerd.html (published 2026-04-05; event during prior winter). |
| Manufacturer/model | Applied SBF Visa manufacturer. Exact variant Wonder Flight 8 linked as sbf-visa-wonder-flight-8, child of sbf-visa-wonder-flight. Two Dutch specialist accounts identify this installation; manufacturer brochure https://www.sbfvisa.com/resources/Wonder-flight_New.pdf confirms eight vehicles/32 seats and matching radial-arm/tilting geometry. No installation-specific primary certification found; historical code not assigned. |
| Specifications | Eight gondolas, four seats each and claimed theoretical 640/hour applied with secondary-source qualification. Approximate five-metre installation height in description, not trajectory height. Approximate three-minute ride retained in source description rather than exact cycle time. No speed/drop figures found. |
| Restrictions | Applied official 105 cm unaccompanied minimum. No accompanied minimum explained in prose because numeric schema requires a positive value. |
| Closure/relocation | No permanent closure or relocation evidence found in official/local histories. No event invented. |
| Official links | Current official attraction URL retained in sources; schema has no attraction website field. |
| Commons | No import. Current/former-name searches and Commons park category found no verified subject image. Dutch Wikipedia gallery captions are a remaining lead; direct HTML access returned HTTP 403. Backlog records concrete next step. |

## Language and source checks

Opened discovery https://nl.wikipedia.org/wiki/Luchtballonnencarrousel and ride article https://nl.wikipedia.org/wiki/Bubble_Swirl. The ride article has no linked translations. Checked park articles in English, German, French and Italian: https://en.wikipedia.org/wiki/Walibi_Holland, https://de.wikipedia.org/wiki/Walibi_Holland, https://fr.wikipedia.org/wiki/Walibi_Holland, https://it.wikipedia.org/wiki/Walibi_Holland. English corroborates the manufacturer/year/rename periods; the other three retrieved texts have no Bubble entry. Italian manufacturer-home-language search did not locate an installation document; manufacturer’s English product listing was available. Dutch specialist histories and Looopings supplied stronger ride-specific detail.

Dutch Wikipedia gives Bonte Ballonnen for 2000–2010, omitting Elmer’s Weather Balloons; local histories are preferred. Its late-2010 rename text versus 2011 season table is explicitly documented in the record. No unqualified assertion of an exact rename day.

## Access/reuse

Targeted single-entity reading and independent factual paraphrases only; no systematic database extraction. Pretparken.be treated as a secondary corroborating specialist source alongside Walibi24 and primary manufacturer/park sources. Coasterpedia search results used only as discovery, with no content or images imported. Commons search is permitted provenance research; no license claim made for unidentified files.

## Checks

- pnpm check: passed, Astro 115 files, zero errors/warnings/hints; data validation passed with 6679 entries across 15 collections in the concurrent checkout.
- git diff --check -- src/content/attractions/q14941890-q14941890.json
- src/content/rideModels/sbf-visa-wonder-flight.json
- src/content/rideModels/sbf-visa-wonder-flight-8.json: passed.
- Reviewed scoped diff for identity, immutable references, draft preservation and source attribution.

## Remaining limitations

TH012 historical code is unverified. Commons image lead remains unresolved. Exact opening day and primary historical installation specifications were not found; uncertainties are explicit in record sources/backlog. Wonder Flight dependency is resolved; the existing manufacturer was reused.

## Manufacturer brochure verification

Follow-up authorized exclusive Wonder Flight model ownership. Opened https://www.sbfvisa.com/catalogos/catalogos.html and followed its Wonder Flight link to https://www.sbfvisa.com/resources/Wonder-flight_New.pdf. Browser PDF screenshots failed; downloaded the two-page brochure to /tmp and rendered both pages with pdftoppm. Visually reviewed all pages. Page 1 shows balloon gondolas and themes; page 2 specifies eight vehicles, 32 seats and an eight-arm plan. The family/variant split follows the existing model hierarchy and allows uncertain installations to reference the family. Only the supported eight-vehicle child is added. No catalog geometry or electrical values copied into the installation record. Current catalog codes T.02.51/T.02.82 and historical secondary TH012 are not asserted as equivalents.

Brochure is manufacturer-authored (SBF/VISA logos and Italian company contacts), hosted by its Spanish catalog portal. No brochure images imported as attraction media. Historical uncertainty is factual source text, not repository-dependency wording in public prose.

Follow-up validation: pnpm check passed after model linking (115 Astro files, zero diagnostics; 6679 data entries across 15 collections). Reviewed both new model JSON files and the ride reference; scoped git diff --check passed. No staging or commits performed.
