# Skyline Express — flat-a-102 report

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/skyline-express-skyline-park.json` — new sourced ride record, `draft: false`, park `q1695355`.
- `src/content/organizations/bayerische-berg-huetten-und-salzwerke-ag.json` — minimal sourced BHS manufacturer identity.
- `src/content/rideModels/bhs-metroliner.json` — standalone Metroliner family linked to BHS.
- `.oadb-agent/research-notes/wikipedia-flat-a-102.md` — unresolved research/image handoff; dependency gap resolved.
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-102-report.md` — this report.

The two research files are gitignored. No staging or commits performed. No existing shared park, organization, model or image files edited; concurrent changes preserved.

## Applied findings and evidence

- **Identity/status:** Skyline Express, formerly ICE-Express, is a removed BHS Metroliner. Opened 1999; last operating season 2016; dismantled by March 2017. https://skyfans.de/skyline-express/ gives operation dates and storage; https://www.parkerlebnis.de/skyline-park/videos.html corroborates the final season and removal. Current official directory https://www.skylinepark.de/unsere-attraktionen/ excludes the ride, consistent with removal, but absence alone was not used to establish status.
- **Technical data:** https://www.freizeitparkinfos.de/news/abriss-des-skyline-express-im-skyline-park (published 2017-03-10) provides ride-specific train configuration, speed, track length and dismantling coverage. Values applied to the record. Publication date is not asserted as the exact removal date. Removal photos originate from Skyfans and are not independent photographic confirmation.
- **Classification:** model family is BHS Metroliner. https://schwarzkopf-coaster.net/ESsuperbobHF.htm explains its relationship to the unbuilt Schwarzkopf Super Bob. Added standalone `bhs-metroliner`, with manufacturer `bayerische-berg-huetten-und-salzwerke-ag`, and linked both from Skyline Express after explicit follow-up ownership authorization. No equivalent organization/model existed. No parent or custom-configuration flag: evidence supports a separate BHS family, not a standardized Schwarzkopf variant.
- **Discrepancies:** Freizeitpark-Welt's 2017 endpoint, 50 km/h and anomalous 40-per-gondola value are recorded in the source description but not adopted. The contemporary installation report and explicit 2016 final-season histories were preferred. No misleading exact dates or family-wide maximum speed added.

## Research coverage

English discovery page https://en.wikipedia.org/wiki/Bayern_Kurve has no language links. Reviewed all three available park articles: https://de.wikipedia.org/wiki/Skyline_Park , https://en.wikipedia.org/wiki/Skyline_Park and https://fr.wikipedia.org/wiki/Skyline_Park . French still lists the ride without closure and is unsuitable for current status. German manufacturer-language and park-specific enthusiast sources were prioritized. Official directory and searches for the former name were checked; no current dedicated official ride page or authenticated earlier ownership chain found. No separate district dependency established. Storage is attributed historically; current component whereabouts and condition are not asserted.

## Commons handoff

Candidate: https://commons.wikimedia.org/wiki/File:Allgaeu-Skyline-Park_Skyline_Express-1.jpg . File page was read directly after web-tool failure. Metadata: Rufus46; own work; 3 May 2008; 1800 × 1199 JPEG; 459 KB; selectable CC BY-SA 4.0 (also older CC BY-SA versions/GFDL). Caption names the target attraction. Actual visual inspection and importer verification remain for coordinator: web image did not render, and in-app browser was unavailable. No binary downloaded, import attempted, asset path created or image record changed.

## Access/reuse decisions

No systematic database extraction. Coasterpedia and Captain Coaster search results were discovery only. Freizeitpark-Welt was a single-page discrepancy comparison, not the factual source for adopted technical data. Read https://www.freizeitpark-welt.de/robots.txt (Googlebot-specific exclusions; no blanket access restriction for the article) and https://www.freizeitpark-welt.de/index_kontakt.php?id=1679 (copyright reserved). No prose, photos or tables copied; adopted facts were independently supported by local reporting. Commons licensing was checked separately from factual sources. No Nominatim requests.

## Validation and review

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings, 0 hints; data validation passed for 6739 entries across 15 collections. A glob-loader notice about the existing empty contributors collection appeared. Initial ride-only validation; dependency follow-up validation is recorded below. Image import remains handed off in the backlog.

## BHS dependency follow-up

Coordinator explicitly assigned the missing manufacturer and model. Exact corporate identity is supported by Florian Sepp’s research in Historisches Lexikon Bayerns (https://www.historisches-lexikon-bayerns.de/Lexikon/Bayerische_Berg-,_H%C3%BCtten-_und_Salzwerke_AG_(BHS)) and Margit Ramus’s ride history (https://kulturgut-volksfest.de/enzyklopaedie/fuenfer-looping-1989/). This is the historical Bayerische Berg-, Hütten- und Salzwerke AG, including the Peißenberg ride works. BHS-Sonthofen and BHS Corrugated are separate successor companies and were not substituted. Minimal organization contains identity, country and sources; no unrelated corporate ownership tree or successor records introduced. The existing Schwarzkopf organization/model remains unchanged.

Shared family contains motion/design facts only, with no installation-specific dimensions or inferred standardized variants. Searches covered all organization/model names and legal names before creation. Skyline Express is the only relationship consumer changed.

Follow-up validation: `pnpm check` passed (115 Astro files, 0 errors/warnings/hints; 6770 entries across 15 collections). `git diff --check` passed. Reviewed both new dependency diffs and the two new ride relationships; all references resolve. No staging or commits.
