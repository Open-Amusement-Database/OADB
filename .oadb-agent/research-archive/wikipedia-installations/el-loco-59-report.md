# Twist Coaster Robin completion report

Checked 2026-11-15 in the assigned codex/wikipedia-ride-installations worktree.

## Exact changed files

- src/content/attractions/twist-coaster-robin-yomiuriland.json
- src/content/organizations/sansei-technologies.json
- .oadb-agent/research-notes/wikipedia-el-loco-59.md
- .oadb-agent/research-archive/wikipedia-installations/el-loco-59-report.md

## Applied findings

Created a published park-scoped attraction; reused park q1046970 without changing its draft flag. Five embedded sources support identity, original specifications, capacity, height restriction, opening-day closure, 2015 modifications, retirement and removal. MLIT is the primary manufacturer/specification evidence; the official park statement confirms investigation; the Japanese eyewitness documents opening and later changes. Amusement Today supplies competing model attribution. Blooloop corroborates demolition; its erroneous March 14 heading was rejected. Manufacturer relationship now references sansei-technologies. Created that minimal organization under exclusive follow-up authorization, using official Japanese/English company profiles and histories for legal identity, establishment on 27 February 1951 and the 2014 rename from Sansei Yusoki (三精輸送機株式会社). Exact model remains unresolved. No other shared entities or Do-Dodonpa records were edited.

Original 93-degree geometry describes the operating configuration; unmeasured 2015 changes are in history. No district, relocation, reopening or hourly capacity was inferred. The local report lists 70 seconds riding time, not a dispatch cycle, so cycleTimeSeconds is omitted.

## Source coverage and access

Opened English ride Wikipedia (no linked translations), German Yomiuriland and Japanese よみうりランド. Japanese Wikipedia says 370 m; primary 313 m measurement preferred. Read Japanese regulator/park documents and local enthusiast eyewitness report. Followed references to Amusement Today; Kirmes & Park Revue and Livedoor failed with cache misses. Official retired notice https://www.yomiuriland.com/topic/2016/01/post_28.html also failed; the Japanese report quotes and links it. Accessible official statement stored as a source. No RCDB or Coasterpedia dataset extracted: search results used only for discovery, not systematic database reuse.

## Commons search

No suitable candidate found. Searched indexed English/Japanese ride names and inspected https://commons.wikimedia.org/wiki/Category:Yomiuriland and https://commons.wikimedia.org/wiki/Category:Roller_coasters_at_Yomiuriland. Coaster category lists Bandit, Momonga, White Canyon and Wan Wan, not Robin. Coasterpedia photos are not Commons files and were not selected. No candidate File URL; no downloads/imports or shared image records changed.

## Validation

pnpm check passed: Astro checked 115 files with zero errors, warnings or hints; data validation passed for 6,687 entries across 15 collections. Initial sandbox attempt could not write generated Astro files; the authorized worktree run succeeded. git diff --check passed, and the new JSON and notes were read back and reviewed for identity, references, evidence and scope. No staging or commits; unrelated concurrent changes preserved.

Follow-up organization/relationship validation passed: pnpm check reported zero Astro errors, warnings or hints and validated 6,715 entries across 15 collections. git diff --check passed; new organization, ride relationship and reconciled notes were read back and reviewed. Reusable organization ID: sansei-technologies.
