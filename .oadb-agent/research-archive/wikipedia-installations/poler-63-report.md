# poler-63 completion report

Date: 2026-11-15. Scope: full enrichment research of the proposed Atlantic City Boardwalk Polercoaster discovered at https://en.wikipedia.org/wiki/Polercoaster.

## Outcome

Research completed with publication blocked by parent-venue identity and unbuilt-status representation. No park or attraction was fabricated, and no operating installation was asserted. Evidence places the proposal in a distinct entertainment development on former Sands land; it does not place it at Steel Pier. All unapplied findings and concrete next steps are in the backlog below.

## Exact changed files

- `.oadb-agent/research-notes/wikipedia-poler-63.md` — new; unapplied facts, source URLs, limitations and unblock conditions.
- `.oadb-agent/research-archive/wikipedia-installations/poler-63-report.md` — new; this report.

No files under `src/` changed in this assignment. No shared models, organizations, images, schemas, immutable IDs or draft flags changed. Both report paths are ignored by the repository; the coordinator will need to include them explicitly if committing them. No staging, commits, merge or cleanup performed.

## Evidence and coverage

| Lane | Outcome |
| --- | --- |
| Identity and venue | Confirmed as an Atlantic City Polercoaster proposal; park parent unresolved. Existing Steel Pier (`q1455092`) excluded. |
| Present status | Unbuilt: [2025-02-19 federal court order](https://law.justia.com/cases/federal/district-courts/florida/flmdce/6:2022cv02338/408959/121/) expressly confirms noncompletion. No later opening found. Formal cancellation date/cause not established. |
| Dates and history | Announced discussions in 2015, planning approval reported that December, 2017 financing/planning material, 2018 stalled-site reporting, and an adopted 2019 tax-exemption support resolution documented in notes. Proposed opening dates were not treated as actual openings. |
| Manufacturer and model | Polercoaster family confirmed; exact variant unresolved. Intamin involvement supported, final Atlantic City supply contract unverified. Concept/IP role distinguished from manufacture. Missing shared dependencies reported, not created. |
| Specifications | Conflicting dated proposal heights verified: 350 feet in 2017 and approximately 325 feet above street level in 2019; final dimension/datum unresolved. No generic model or Orlando specifications applied. |
| Official links | Historical designer and current product-page leads found, content inaccessible; no verified ride-specific website. |
| Commons images | No suitable candidate found; details below. |
| Park dependency | Not added: no supported distinct park identity. Park geography/ownership enrichment is consequently not applicable to a newly created record. No Nominatim requests made. |

Key primary planning source: [NJEDA 2017-04-13 board book](https://www.njeda.gov/wp-content/uploads/pdfs/agendas/04132017_agenda.pdf), ACB Ownership memorandum. Local corroboration: [PhillyVoice planning report](https://www.phillyvoice.com/350-foot-polercoaster-approved-atlantic-city-boardwalk/) and [Route 40 site/status report](https://rtforty.com/the-polercoaster-is-behind-schedule/). The [2016 ThrillCorp offering circular](https://www.sec.gov/Archives/edgar/data/1661226/000164460016000153/offering-circular3.htm) was reviewed as first-party family/business context; it was not used to assign ThrillCorp ownership of this separately developed proposal.

## Languages, discovery and access

[Wikidata Q17152371 entity data](https://www.wikidata.org/wiki/Special:EntityData/Q17152371.json) returned only `enwiki`, so no translations of the Polercoaster article were available. Targeted German, French, Dutch and Spanish Wikipedia searches found no additional article for this proposal. The [German Skyscraper article](https://de.wikipedia.org/wiki/Skyscraper_(Skyplex)) was inspected and concerns Orlando, not Atlantic City. German Coasterfriends searches yielded no usable Atlantic City evidence. English is the local language and US Thrill Rides' home language.

Enthusiast discovery included Theme Park Review's Atlantic City discussion (403 on opening its forum listing) and the [ParkFans 2022 lawsuit discussion](https://parkfans.net/threads/us-thrillrides-polercoaster-llc-sues-intamin.7372/). Forum claims were not accepted as independent confirmation; the later court order was used. Coasterpedia and Fandom search results were discovery-only. No systematic third-party database extraction occurred, so no database reuse approval was inferred.

The original Philadelphia Business Journal and Press of Atlantic City links were inaccessible. The old CRDA approval URL failed. The city council PDF initially defeated text extraction; visual inspection of page 87 verified Resolution 593 and its 325-foot-above-street-level proposal. The reason for the difference from 2017 remains unresolved in the backlog. Wikipedia's Orlando cancellation/land-sale wording was not transferred to Atlantic City's cancellation date.

## Commons and image handoff

The Commons API search for `Polercoaster` in namespace 6 returned `totalhits: 0`:
https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=Polercoaster&srnamespace=6&format=json

Site-restricted web searches for Polercoaster/Atlantic City returned no suitable file. A narrower Commons API retry was blocked with HTTP 403. No eligible Commons File URL or license provenance is available to hand off. News-page concept renderings were not treated as Commons-licensed images. No inspection-service calls, downloads/imports of images, or shared image edits were made; image ownership remains with the coordinator.

## Validation and review

Ran `pnpm check` in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb` on `codex/wikipedia-ride-installations`. Initial sandbox run failed because Astro could not write generated `.astro` files outside the default writable root. The authorized escalated rerun passed: 115 files, zero errors/warnings/hints; data validation passed for 6,684 entries across 15 collections. Existing unrelated concurrent edits were preserved.

Reviewed the two new documents and their scoped diff. Publication remains deliberately blocked, with no outstanding in-scope lane left uninvestigated. The backlog is not empty: it preserves the unsupported venue dependency, formal cancellation detail, final manufacturer/variant specifications, and the dated height/datum discrepancy.
