# SWAT at Six Flags AstroWorld — research report

Checked 2026-11-15. Scope: full attraction enrichment, park-scoped Houston installation, plus explicitly assigned correction of the existing AstroWorld park lifecycle. Existing codex/wikipedia-ride-installations branch and requested worktree; concurrent changes preserved. No staging or commits.

## Exact changed files

- `src/content/attractions/swat-six-flags-astroworld.json` (new)
- `src/content/parks/six-flags-astroworld-q432237.json` (updated)
- `.oadb-agent/research-notes/wikipedia-sky-swat-41.md` (new)
- `.oadb-agent/research-archive/wikipedia-installations/sky-swat-41-report.md` (new)

## Applied evidence and coverage

- Identity, manufacturer and family: SWAT, S&S Power / Sky Swatter; first installation, independent of Catapult at New England. Existing organization `s-s-worldwide` and park `q432237` reused. Model-family classification supported; no variant/custom claim. Shared model `s-and-s-sky-swatter` became available during research and is referenced; its file was not edited.
- Official park announcement: https://www.ultimaterollercoaster.com/news/archives/2003/stories/020703_01.shtml (published February 7, 2003) supports S&S, Mexicana placement and 105-foot height, converted to 32.004 m. No invented park-region record; location retained in prose. Other sources call the area Plaza de Fiesta; no assertion of a dated rename.
- Actual opening year: https://www.bannister.org/coasters/trips/2003/0602.htm firsthand June 2, 2003 visit observes SWAT in operation. Retrieved with Python urllib after browser 502s. https://www.chron.com/local/history/culture-scene/article/AstroWorld-took-Houston-on-the-ride-of-a-lifetime-8310350.php corroborates operation in a June 17, 2003 photograph caption. Exact opening day not established.
- Closure/status: https://www.tshaonline.org/handbook/entries/astroworld documents October 30, 2005 closure and subsequent clearance. Closure history explicitly distinguishes park closure from the unverified final SWAT dispatch. Top-level removed status reflects removal from Houston.
- Relocation: https://en.wikipedia.org/wiki/Sky_Swatter documents transfer/reopening as Catapult in 2006. Record clarifies year is destination debut, not a precise transport date. Official release https://multivu.prnewswire.com/mnr/sixflags/23669/ inaccessible (web cache miss/direct timeout). No Catapult operational problems or later scrapping date attributed to the Houston record.
- Specifications: supported height applied; speed, capacity, G-force, duration and rider restrictions not found with adequate installation-specific evidence and left absent. Generic family data deliberately excluded.
- Official links: historical park press release preserved as source. No live SWAT official page established; attraction schema has no website field. No unrelated current park link substituted.
- Languages: English is both local and original manufacturer language; local Houston press, park announcement and Utah manufacturer-history leads checked. Sky Swatter Wikipedia links only a French translation, https://fr.wikipedia.org/wiki/Sky_Swat ; indexed result confirms 2003–2005 Houston identity, but page retrieval failed (cache miss and direct HTTP 403). No facts applied solely from its snippets.
- Enthusiast corroboration: firsthand Bannister report retrieved; https://coasterbuzz.com/Forums/Topic/six-flags-astroworld-announces-swat-and-diablo-falls opened, identifying the 2003 S&S announcement. Fandom and Coasterpedia search hits were discovery only. No systematic database extraction; no restricted-database facts copied; no Nominatim calls.
- Commons: search found AstroWorld-specific 2004 images, unlike later Catapult photos. https://commons.wikimedia.org/wiki/File:SWAT_at_Six_Flags_AstroWorld_01.jpg and https://commons.wikimedia.org/wiki/File:SWAT_at_Six_Flags_AstroWorld_02.jpg indexed metadata: Chris Hagerman, June 7, 2004, 1600×1200, CC BY 2.0; respective Flickr sources https://www.flickr.com/photos/hagerman/12592690/ and https://www.flickr.com/photos/hagerman/12592669/ . File-page opens failed; actual image inspection remains blocked. These are candidates, not approved imports. No binary downloads, image records, or asset paths; coordinator owns import and verification.

- Park lifecycle correction: `src/content/parks/six-flags-astroworld-q432237.json` status changed from `operating` to `defunct`; added public opening `1968-06-01` and permanent closure `2005-10-30`, sourced to https://www.tshaonline.org/handbook/entries/astroworld . Existing ID `q432237`, draft flag `true`, slug, Wikidata ID, name and address preserved. This is a targeted lifecycle correction, not full park enrichment.

## Validation

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed after the park correction (6693 entries across 15 collections). `git diff --check` passed; the park diff was reviewed and only status, sources and lifecycle history changed. Initial sandboxed checks failed because the assigned worktree is outside writable roots; approved execution succeeded. New-record diff reviewed for park identity, units, dates, source support and reference integrity. Research notes/archive are git-ignored; coordinator must explicitly include these named files if they should be committed.

## Limitations

Unresolved items are in the companion notes: image verification/import, additional technical data/exact opening day, primary relocation evidence. No schema, organization, model or taxonomy edits.
