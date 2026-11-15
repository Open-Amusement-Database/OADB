# Pallokaruselli — enrichment report

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Coverage

| Lane | Outcome |
| --- | --- |
| Identity | Added missing park-scoped pallokaruselli-linnanmaki, using Finnish spelling Pallokaruselli. German discovery caption spells it Pallokarusselli. |
| Park | Reused q1635596, preserved draft flag and all content; no district entity needed. |
| Status/dates | Removed; opening 1997, final operating season 2015, removed by replacement season 2016. Exact days not found. |
| History | Internal relocations in 1998 and 2001; no uncorroborated foreign relocation asserted. |
| Manufacturer/model | Reused zamperla and zamperla-samba-balloon; model-family classification, no exact child or custom flag. No missing dependencies or shared edits. |
| Specifications | Applied historical 100 cm unaccompanied rule from 2002 guide. Installation capacity, dimensions and duration not found; current catalog values not copied. |
| Official links | Current directory and original park redevelopment release included as sources. Dedicated historical ride page not verified. |
| Commons | Candidate found, eligibility blocked; no import. |

## Evidence

Record sources describe the exact support for each applied fact:

- https://huvipuisto.net/lost.html — Finnish historical account, updated 2026-10-12.
- https://www.huvipuisto.net/uutuus01.html — contemporary 2001 move report.
- https://fincoasters.wordpress.com/flats/ — local enthusiast family/manufacturer and operating years.
- https://www.lintsi.info/lintsi/huvipuisto.htm — 2002 visitor guide.
- https://www.sttinfo.fi/tiedote/44404144/linnanmaen-valloittavat-virtuaalilasit-nakoalaterassi-ja-uusi-minimaen-alue?publisherId=3179 — official redevelopment release.
- https://yle.fi/a/3-8832118 — contemporary 2016 opening-day report.
- https://www.sttinfo.fi/tiedote/68758142/linnanmaella-on-otettu-kayttoon-suomen-ensimmainen-pyoratuolivaunu-propelli-laitteeseen?publisherId=3179 — official 2018 retrospective additionally confirms successor Propelli arrived in 2016.
- https://www.linnanmaki.fi/laitteet/ and https://www.linnanmaki.fi/laite/propelli/ — present successor context.
- https://www.zamperla.com/product/samba-balloon8 — Italian manufacturer’s official English page, not installation-specific specifications.

Wikipedia translation review: German Samba Balloon and linked English Balloon Race (ride), French Balloon Race, Dutch Luchtballonnencarrousel; Finnish Linnanmäki and Luettelo Linnanmäen laitteista; English and French Linnanmäki; Swedish Borgbacken; Russian Линнанмяки. No Italian park translation was listed; direct Italian lookup failed and Italian-language installation/manufacturer search found no stronger evidence. Finnish historical/enthusiast sources prioritized. The English unnamed foreign destination claim remains a lead only; the French attraction list is historical, not current-status evidence.

Additional fallback opened: https://huvipuistot.com/linnanmaki-poistuneet-laitteet/ agrees on family and years, with a general warning about uncertain dates; not needed for applied evidence. Finnish Wikipedia’s archived 2015 official directory link failed to fetch: https://web.archive.org/web/20151118134646/http://www.linnanmaki.fi/laitteet-ja-pelit .

## Access/reuse

Targeted single-installation factual review, not systematic database extraction. No restricted commercial database supplied applied values. Historical editorial material and local guides were narrowly paraphrased with source attribution, without copying prose, tables, or photos. Robots.txt requests to huvipuisto.net and huvipuistot.com were inaccessible through web tools; this is not treated as reuse permission. No bulk extraction performed. Wikipedia used for discovery/cross-checking, independent sources for applied facts.

## Commons decision

https://commons.wikimedia.org/wiki/File:Pallokaruselli_Linnanmäki_Helsinki.JPG was found in Balloon Race (ride) and Amusement rides in Linnanmäki categories (640 × 480). File page fetch failed; local canonical-URL inspection reported incomplete license metadata and the OADB Research Tools inspector independently rejected missing creator/unsupported license/additional restrictions. No visual or license approval claimed, and no image record, asset, or subject link written. File: title syntax also failed before the canonical URL attempt; tooling left unchanged.

## Exact changed files

- src/content/attractions/pallokaruselli-linnanmaki.json
- .oadb-agent/research-notes/wikipedia-balloon-22.md
- .oadb-agent/research-archive/wikipedia-installations/balloon-22-report.md

## Validation

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,654 entries across 15 collections. The initial sandboxed attempts failed on Astro-generated-file permissions; the authorized-worktree rerun passed. Reviewed the entire new attraction diff against sources and checked whitespace with `git diff --check`; no issues found. The research notes/archive paths are ignored by existing Git rules, but both files exist on disk. Pre-existing and concurrent changes untouched. No staging or commits.
