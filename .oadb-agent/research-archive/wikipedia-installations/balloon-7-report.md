# Balloon 7 — Méga Parc Montgolfières / Balloon Race

Research checked: 2026-11-15. Assigned worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; existing branch `codex/wikipedia-ride-installations`.

## Applied result and ownership

Added `montgolfieres-mega-parc`, the formerly missing park-scoped attraction, under its locally documented name **Montgolfières**. Its description preserves the English Wikipedia discovery label **Balloon Race**. Set indoor ride, removed status and final operating day **2017-09-04**. Reused existing park `q3332761` without changing its `draft: true`. New attraction uses `draft: false`. No other park dependency was required. No shared organizations, models or taxonomy were edited. No images imported. No staging, commits, merges or worktree cleanup performed.

## Coverage and evidence

| Lane | Outcome | Evidence / decision |
| --- | --- | --- |
| Identity and park | Applied | French on-site reporting names Montgolfières at Méga Parc, Les Galeries de la Capitale, Québec City. Wikipedia supplies the English discovery label. |
| District | Not found | No named subarea established; park relationship is sufficient. |
| Indoor environment | Applied | Local reporting describes the indoor park and skating-rink location; current official directory confirms the indoor venue. |
| Current lifecycle | Applied | Removed in the 2017 reconstruction. November 2017 site report establishes physical clearance, and official December 2018 release lists the four retained rides, excluding Montgolfières. This is established historical removal, not an inference from an unrendered current directory. |
| Opening | Not found | Wikipedia says 1988; reporting confirms park opening in 1988 and ride existence by 2009, but does not establish this installation’s opening. No publicOpening event added. |
| Closure | Applied | On-site report published 4 September 2017 (updated 5 September) explicitly describes final balloon rides that Monday. Exact dismantling date remains unknown. |
| Relocation/modifications | Not found | General intended sale of old rides is not evidence of this ride’s buyer or subsequent installation. No relocation or modification events invented. |
| Manufacturer/model | Unresolved | Candidate Zamperla Balloon Race 12, versus smaller Samba family/other balloon suppliers. No installation-specific primary technical evidence or clear inspected fingerprint resolved this. `rideModel: unknown`; no manufacturer relation or custom flag. |
| Specifications and rider restrictions | Not found | Wikipedia’s 12 balloons is uncorroborated. Seats, capacity, throughput, height, speed, cycle duration and height restrictions omitted; catalog values are not installation specifications. |
| Official links | Applied in sources / historic page blocked | Official park directory and official reopening release retained in sources. No ride website field exists in the live schema. Historic ride-specific page not recovered; Wayback CDX inaccessible. |
| Commons | Blocked for final visual review | Category search found mall/Ferris-wheel files, but no identified subject photo. Metadata inspected; actual-image access failed. No import or subject linkage. |

### Exact supporting URLs

- https://www.journaldequebec.com/2009/04/25/les-usagers-en-securite — local name, indoor context, location by skating rink; on-site reporting with park staff. Does not establish ride opening year.
- https://www.journaldequebec.com/2017/09/04/le-megaparc-pour-une-derniere-fois — final operating day and retained-ride list; contemporary reporting with park management.
- https://www.tvanouvelles.ca/2017/11/03/le-mega-parc-transforme-en-mega-chantier-de-construction — completed clearance of old park by November, and retained rides. Same media group as Journal de Québec; not treated as independent confirmation of the same copied story (different dated site report).
- https://www.tacticmarketing.ca/le-mega-parc-ouvrira-ses-portes-le-18-janvier-2019-les-prochaines-etapes-dici-louverture/ — official park release dated 12 December 2018; four retained rides explicitly named. Primary corroboration for removal/non-retention.
- https://www.mega-parc.com/attractions/ — current official park context. Dynamic list not available in text; linked map https://megaparcapiprd.wpenginepowered.com/wp-content/uploads/2024/02/carte-FR.pdf exceeds web tool size limit (62,720,208 bytes).
- https://en.wikipedia.org/wiki/Balloon_Race_(ride) — discovery only for unconfirmed 1988 opening, Zamperla and 12-balloon variant.

### Language and fallback coverage

Searched French and English park/ride names, Montgolfières, montgolfieres, Balloon Race, Zamperla, Galeries de la Capitale, historic/current park domains, closure, construction, technical details and manufacturer project coverage. Opened French park article https://fr.wikipedia.org/wiki/M%C3%A9ga_Parc and all linked ride translations: https://fr.wikipedia.org/wiki/Balloon_Race, https://de.wikipedia.org/wiki/Samba_Balloon, https://nl.wikipedia.org/wiki/Luchtballonnencarrousel, https://id.wikipedia.org/wiki/Balon_ubur-ubur. No independent installation-specific technical lead resulted. Wikipedia mirrors are one evidential origin and were not treated as corroboration. Tried Wayback CDX for old official montgolfière pages; inaccessible. Local contemporary reporting provided the useful historical fallback.

### Commons provenance and access/reuse decision

Searched Commons under Méga Parc, Mega Parc, Montgolfières and Galeries de la Capitale; reviewed https://commons.wikimedia.org/wiki/Category:Galeries_de_la_Capitale (13 files). The read-only OADB Research Tools inspector verified:

- https://commons.wikimedia.org/wiki/File:Galeries_de_la_Capitale_-_Grande_roue.jpg — René Bélanger, CC0, 2,496,564 bytes, SHA-1 `be6d9537b5e4102a8e56c4b77834cab975dac6d1`; metadata describes the Ferris wheel. File page date says 2012-08-03, EXIF says 2015-02-14, so no date inference used.
- https://commons.wikimedia.org/wiki/File:Ville_de_Qu%C3%A9bec_284.JPG — JOFphoto, CC BY-SA 3.0, 6,580,773 bytes, SHA-1 `d0acc4849dc88f6b83481c93115d373b945e26b3`; metadata describes IMAX.
- https://commons.wikimedia.org/wiki/File:Ville_de_Qu%C3%A9bec_285.JPG — JOFphoto, CC BY-SA 3.0, 7,278,346 bytes, SHA-1 `a9e67c92e53257c57c9faf819676b89273f0a096`; metadata describes shopping centre.

No positive subject fit established. Web thumbnail retrieval failed, shell Commons API/original-image fetches returned HTTP 403, and in-app browser fallback reported unavailable. Metadata verification is not visual inspection. Image lane remains explicitly blocked, with no repository assets or image JSON written. Another category candidate, `File:Galeries de la Capitale, Quebec City (15).jpg`, could not be opened and category lists it at 17.82 MB, above the inspector’s 15 MB limit. No suitable image claimed.

No external ride database was systematically extracted. Search snippets from Coasterpedia/Guide-O-Parc were discovery only and supplied no applied facts; consequently no restricted database reuse was performed. Commons provenance inspection was read-only through the dedicated plugin, not its commit-producing import tool.

## Dependencies and remaining limitations

Shared `zamperla-balloon-race`, `zamperla-balloon-race-12`, `zamperla-balloon-race-8` appeared during concurrent work. None is required by the current unknown mapping, and no missing shared dependency blocks this record. The 12-balloon model is only a candidate pending installation evidence. Active unresolved items are in `.oadb-agent/research-notes/wikipedia-balloon-7.md`. This is the supported enrichment subset, with unresolved technical/opening facts and blocked image inspection, not a claim that every field is known.

## Exact changed paths

1. `src/content/attractions/montgolfieres-mega-parc.json` (new)
2. `.oadb-agent/research-notes/wikipedia-balloon-7.md` (new; ignored by Git)
3. `.oadb-agent/research-archive/wikipedia-installations/balloon-7-report.md` (new; ignored by Git)

## Validation and diff review

`pnpm check` passed: Astro diagnostics on 115 files reported 0 errors, 0 warnings, 0 hints; data validation passed for 6,635 entries across 15 collections. A separate content-loader notice reports no contributor files (existing empty collection). Reviewed the new JSON via `git diff --no-index /dev/null`; IDs, park reference, sources, supported date precision and scope are correct. Reviewed concurrent status and left other workers’ files untouched. Only later edits clarified source prose without changing schema shape or values. Final focused validation and whitespace check recorded below.

Final `pnpm validate:data` passed (6,637 entries across 15 collections; concurrent workers added records). `git diff --no-index --check /dev/null src/content/attractions/montgolfieres-mega-parc.json` passed without whitespace errors. The attraction remains untracked for the coordinator to stage by name.
