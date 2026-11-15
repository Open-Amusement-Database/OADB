# Balloon installation 18 — Up, Up and Away, Enchanted Kingdom

Research date: 2026-11-15. Scope: full attraction enrichment. Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; branch: `codex/wikipedia-ride-installations`.

## Applied result

Added `up-up-and-away-enchanted-kingdom`, draft false, beneath existing park ID `q5375375`. The park remains draft true and unchanged. No pre-existing ride record was found. Shared organizations, models, taxonomy and park-region records were not changed. All concurrent attraction additions were preserved.

| Lane | Outcome and evidence |
| --- | --- |
| Identity and present status | Applied official name and operating status from https://www.enchantedkingdom.ph/rides-and-attractions/ and https://www.enchantedkingdom.ph/up-up-and-away/ , checked 2026-11-15. Official attraction listing is current evidence; daily park opening-hours state does not mean the attraction is defunct. |
| Park/area | Existing Enchanted Kingdom `q5375375` reused. Original Midway Boardwalk placement supported by InterPark; no local region record exists, so area retained in prose without creating a shared dependency. |
| Opening | Applied 1995-10-19. https://interpark.co.uk/features/enchanted-kingdom-philippines/ describes initial park lineup including this ride and gives that opening date. Page dated 2022-03-29; underlying reporting is explicitly May/June 2020. |
| Later history | Not found: no ride-specific closure, relocation, replacement or modification established through official pages, InterPark, Filipino reporting and targeted historical/refurbishment searches. Park-wide pandemic closures were not guessed into ride-specific history. |
| Manufacturer/model | Morgan attribution confirmed by InterPark; linked manufacturerIds to `d-h-morgan-manufacturing` after re-reading the shared organization added by the Knott’s worker. The organization was not edited. Exact Balloon Flight product remains an uncorroborated specialist-index lead; model remains unknown. Not a justified Zamperla assignment. |
| Specifications | Applied official 10 gondolas, 4 guests/gondola, calculated 40 simultaneous riders, 109 cm unaccompanied threshold. Outdoor setting and rising/rotating motion described. No sourced installation height, speed, footprint, duration or hourly throughput found; catalog maxima not substituted. |
| Official links | Official attraction and inventory URLs retained in sources; live attraction schema has no website field. |
| Commons | Candidate located and remotely verified, local download/visual verification blocked; no import. Details below and in backlog. |

## Discovery and language coverage

- Discovery: https://en.wikipedia.org/wiki/Balloon_Race_(ride) lists Enchanted Kingdom, ten balloons and 1995. The umbrella article discusses Zamperla and competing manufacturers; it does not establish this installation as Zamperla.
- Language links checked through Wikipedia API: Balloon Race has German, French, Dutch and Indonesian translations. Opened https://de.wikipedia.org/wiki/Samba_Balloon , https://fr.wikipedia.org/wiki/Balloon_Race , https://nl.wikipedia.org/wiki/Luchtballonnencarrousel and https://id.wikipedia.org/wiki/Balon_ubur-ubur ; none furnished an Enchanted Kingdom-specific corroborating attribution. No Italian translation is listed. English is the relevant Morgan home language; searches for Morgan Balloon Flight catalogs and installation evidence found no stronger product source.
- Park translations: English links Tagalog and Egyptian Arabic. Opened https://tl.wikipedia.org/wiki/Enchanted_Kingdom ; it supplies general park history, not this attraction’s detailed specification. No separate attraction translation was found.
- Local Filipino evidence: https://www.abante.com.ph/2025/11/25/bagong-rides-sa-enchanted-kingdom/ describes the balloon ride as a continuing favorite. Official English-language park materials supply the strongest technical data.
- Enthusiast discovery: https://coasterpedia.net/wiki/Up%2C_Up_And_Away_%28Enchanted_Kingdom%29 and https://coasterpedia.net/wiki/Balloon_Flight_(Morgan_product) surfaced Morgan/Balloon Flight. Used only as leads; manufacturer and date corroborated independently by InterPark, capacity by operator. No systematic specialist-database extraction or restricted database reuse. An attempted independent historic trip report at https://www.bannister.org/coasters/trips/2009/0903.htm timed out and was not used as evidence.
- Access/reuse: discrete official and journalistic pages read for attributed facts; Wikimedia API used for language-link and Commons discovery. No Nominatim calls. No source text copied into descriptions.

## Image evidence

Commons search used current ride and park names via the Commons API after web search did not surface the candidate. File page: https://commons.wikimedia.org/wiki/File:EK_Up_Up_and_Away_entrance_view_2019jwilz.jpg . Metadata identifies ride entrance, 2019-10-16, JWilz12345, CC0 1.0. OADB Research Tools inspection verified original MIME image/jpeg, 2,679,918 bytes, 4128 × 2322 and SHA-1 `bed5cb7b6c5b182b898f05128dc81467edc1a5e3`. Local `pnpm image:commons` inspection with canonical URL failed HTTP 429; web thumbnail access failed, and a direct original retry also received 429. Actual image not visually inspected, so no image selected/imported and no local asset path exists. Remote import was not invoked because it commits and commits belong to the coordinator.

## Exact changed files

- `src/content/attractions/up-up-and-away-enchanted-kingdom.json`
- `.oadb-agent/research-notes/wikipedia-balloon-18.md`
- `.oadb-agent/research-archive/wikipedia-installations/balloon-18-report.md`

## Validation

Manufacturer follow-up: public source description no longer contains internal dependency wording; resolved manufacturer backlog removed. Model remains unknown and Commons import remains assigned to the coordinator. Follow-up `pnpm check` passed: 115 files, 0 errors/warnings/hints, and 6,671 entries across 15 collections. Final attraction diff reviewed; `git diff --check` passed.

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,648 entries across 15 collections. Initial sandboxed attempt failed because Astro could not write generated caches; the approved rerun passed. `git diff --check` passed. Reviewed the complete new attraction diff and both research files for park-scoped identity, supported precision, reference integrity and preserved concurrent files. Research notes/report are ignored by the repository and require explicit inclusion if the coordinator wants them committed. No staging, commit, merge or worktree cleanup performed.

Coordinator image follow-up: verified Commons File-page metadata and actual image. Entrance sign and balloon ride visible; photographed 2019-10-16 by JWilz12345, CC0. Imported the verified original with the repository CLI and linked image 45475128-32cc-4ae9-80ef-6ac992ff1979. Asset public/uploads/45475128-32cc-4ae9-80ef-6ac992ff1979.jpg; provenance and license retained on its image record.
