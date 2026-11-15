# Catapult, Six Flags New England — research report

Checked 2026-11-15. Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; branch: `codex/wikipedia-ride-installations`.

## Exact files for this chat

- `src/content/attractions/catapult-six-flags-new-england.json` (new)
- `.oadb-agent/research-notes/wikipedia-sky-swat-42.md` (new)
- `.oadb-agent/research-archive/wikipedia-installations/sky-swat-42-report.md` (new)

No shared model, organization, taxonomy, park or image files edited. No staging or commits. Existing park `q846548` and manufacturer `s-s-worldwide` reused; park draft flag preserved. No record for this attraction existed before the edit. New stable ID and draft false follow the research skill.

## Evidence and coverage

- Identity/status/history applied: https://en.wikipedia.org/wiki/Sky_Swatter (opened and read) supports New England operation 2006–2012, refurbishment/reopening in 2008, and removal March 2013. AstroWorld is a separate park identity, mentioned only as equipment provenance.
- Contemporary corroboration: https://therollercoasterblog111.blogspot.com/2013/03/catapult-to-be-removed-from-six-flags.html (opened and read) reports removal confirmation on March 4, 2013 and identifies S&S Sky Swat and the 2006 move. Speculated further relocation excluded.
- Manufacturer/model: S&S Sky Swatter family confirmed, no evidence for a custom variant. Existing manufacturer reused; linked the newly available shared model `s-and-s-sky-swatter` without modifying its file. https://www.s-s.com/ was opened; current manufacturer site does not provide historical Catapult specifications.
- Official links/specifications: https://multivu.prnewswire.com/mnr/sixflags/23669/ is the historical official release URL, but inaccessible. The complete syndicated release was returned by search at https://www.advfn.com/stock-market/NYSE/PKS/stock-news/14323056/multimedia-news-release-doubling-the-fun-again-i; direct opening failed. Its 105-foot height and North End location remain unapplied pending readable primary verification. No live ride-specific official page confirmed. Live schema has no attraction website field; official references can go in sources when verified.
- Exact opening and closing days not found; retained year precision. Installation capacity, duration, speed, G-force and rider restrictions not verified. Model-wide numbers omitted.
- Translation coverage: English Sky Swatter exposes only one language counterpart, https://fr.wikipedia.org/wiki/Sky_Swat. French indexed text corroborates 2006–2012 and March 2013 removal; its table says 2006–2013, apparently reflecting removal rather than operation. Direct opening failed (403/cache miss), so not an independently applied source. No other language counterpart listed. English is manufacturer and installation home language.
- Local/enthusiast paths: SFNE Online original/archived removal story blocked; Theme Park Review February 28, 2013 posts surfaced in search but direct opening failed. MassLive access disallowed by robots. Fandom’s late-2013 chronology conflicts with contemporary March reporting and was not used. Coasterpedia search results were discovery only, never extracted into the record.
- Commons search: queried Catapult with Six Flags New England, Sky Swatter and SWAT; opened https://commons.wikimedia.org/wiki/Category:Six_Flags_New_England, attempted ride and model subcategories. No verified New England candidate found. https://commons.wikimedia.org/wiki/File:SWAT_at_Six_Flags_AstroWorld_01.jpg metadata identifies the earlier AstroWorld installation (Chris Hagerman, 2004-06-07, CC BY 2.0; Flickr original https://www.flickr.com/photos/hagerman/12592690/). Candidate only for separate AstroWorld identity; actual image not inspected due access failure. Slammer photos rejected as another installation. Coordinator owns all imports; no assets downloaded or shared image records modified.

## Access/reuse decision

No systematic extraction of a third-party database. Wikipedia used as individually cited secondary narrative and corroborated where accessible. Restricted/indexed enthusiast database leads were not used as direct factual sources. No Nominatim requests. Full factual claims paraphrased; no source prose copied.

## Validation

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,674 entries across 15 collections. The empty contributors-directory loader notice is pre-existing. Scoped new-file diff reviewed for identity, status/date separation and references. Final `pnpm validate:data` after linking the shared model also passed (6,677 entries); `git diff --check` passed. Research notes and archive are ignored by Git; coordinator must explicitly force-add these two requested files if including them in the commit.
