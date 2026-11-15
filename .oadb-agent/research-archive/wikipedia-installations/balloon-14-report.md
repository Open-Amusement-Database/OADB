# Balloon 14 — Flying Ace Balloon Race, Carowinds

Checked 2026-11-15. Entity enrichment completed with documented evidence limitations. Work performed only in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`. No staging or commits.

## Exact changed paths

- `src/content/attractions/flying-ace-balloon-race-carowinds.json` — new published attraction, ID `flying-ace-balloon-race-carowinds`.
- `.oadb-agent/research-notes/wikipedia-balloon-14.md` — unresolved variant/specification and Commons-image follow-ups.
- `.oadb-agent/research-archive/wikipedia-installations/balloon-14-report.md` — this report.

Research notes/archive are ignored by Git and remain local unless the coordinator deliberately includes them. No image files, park records, organizations, ride models, taxonomy or schemas changed. Existing `q2940113` park retains its draft flag. Existing `zamperla` and `zamperla-balloon-race` dependencies resolve; no missing dependency.

## Identity and coverage

| Lane | Outcome |
| --- | --- |
| Identity | Applied. Boots' Balloon Race is the earlier name of this installation, not a second ride. French Wikipedia's “Boots' Ballon Race” is a stale name/spelling. |
| Park/area | Applied. Existing Carowinds park ID `q2940113`; Camp Snoopy in description. No existing Carowinds region record was found; no shared region added. |
| Current status | Applied operating, supported by the current official attraction page and 2026 accessibility guide. |
| Opening/history | Applied 1987 opening as Boo Boo's Balloon Race; 1995 Peter Potomus' Magic Flying Balloons; 2005 Boots' Balloon Race; 2010 Flying Ace Balloon Race. Only year precision supported. Official 2004 map spells Potomus; Potamus is also documented. |
| Closure/relocation/modification | No supported closure or relocation found. Theme/name changes represented; Camp Snoopy area's 2018 retheming described in source coverage rather than fabricated as a separate ride opening. |
| Manufacturer/model | Applied Zamperla and Balloon Race family. English discovery list specifies eight balloons, but exact variant is deliberately unassigned pending stronger installation evidence. No customConfiguration flag. |
| Specifications | Applied reported 32 riders/cycle, explicitly attributed to Coasterpedia. Applied minimum unaccompanied height 122 cm (48 in = 121.92 cm rounded). Guide permits a supervising companion below that height; no absolute minimum asserted. Dimensions, speed, cycle time and hourly throughput notFound in installation-specific primary evidence; catalog maxima not copied. |
| Official links | Applied in sources: ride page and linked 2026 guide. The live attraction schema has no website field. |
| Commons | No suitable verified image found/imported; access limits and next step retained in backlog. |

## Key evidence

- Official current name, operation and Peanuts theme: https://www.sixflags.com/carowinds/attractions/flying-ace-balloon-race
- Official guide linked via https://qr1.be/GKJX: https://media.qrtiger.com/files/2026/08/cc-26-0110-guest-accessibility-guide.pdf — printed page 30 / PDF page 16 explicitly distinguishes riding alone from accompanied riding. Downloaded and extracted with pypdf.
- 1987 opening: https://www.coaster101.com/2024/07/17/50-years-of-family-fun-at-carowinds-part-1-the-taft-broadcasting-years-1975-1992/
- 1995 and Nickelodeon renaming continuity: https://www.coaster101.com/2024/07/24/50-years-of-family-fun-at-carowinds-part-2-the-paramount-years-1993-2006/
- Official 2004 map, attraction 15: https://cpfoodblog.com/wp-content/uploads/2018/03/2004-Carowinds-Map.pdf
- 2010 Planet Snoopy and 2018 Camp Snoopy chronology: https://www.coaster101.com/2024/07/31/50-years-of-family-fun-at-carowinds-part-3-the-cedar-fair-years-2006-2024/
- Contemporary name transition corroboration: https://coastercritic.com/2009/10/22/spongebob-vs-snoopy-whats-your-take/ — the 2010-01-29 reader comment explicitly maps Boots to Flying Ace, used alongside the retrospective chronology rather than as sole proof of completed retheming.
- Park-scoped manufacturer/family, 32-rider report and 2005 renaming: https://coasterpedia.net/wiki/Flying_Ace_Balloon_Race_(Carowinds)
- Historical manufacturer sheet inspected visually, PDF page 4: https://s3.amazonaws.com/appforest_uf/f1533049088775x903259628219530000/Field%20Reference%20Manual%20%234%201993.pdf#page=4 — June 1991 Balloon Race 8, 8 baskets x 4 adults and 12-balloon alternative. Generic sheet does not establish this installation's variant or operating settings.

## Languages and discovery corroboration

Opened English and French Balloon Race articles, German linked Samba Balloon article and Dutch Luchtballonnencarrousel article. French lists Boots at Carowinds; German/Dutch model articles provided no additional Carowinds evidence. Opened Carowinds pages in English, French, German, Italian, Spanish and Dutch; manufacturer-home-language Italian page had no balloon-ride detail. German park chronology says 1988, inconsistent with the documented 1987 expansion in Coaster101; the stronger 1987 history was retained and the weaker discrepancy recorded in a source description. Italian search for Carowinds/Zamperla balloon information yielded no stronger installation-specific source. English-language local/enthusiast history (Coaster101, Coaster Critic and the park-map archive) supplied the useful corroboration.

Discovery URLs: https://en.wikipedia.org/wiki/Balloon_Race_(ride), https://fr.wikipedia.org/wiki/Balloon_Race, https://de.wikipedia.org/wiki/Samba_Balloon, https://nl.wikipedia.org/wiki/Luchtballonnencarrousel, and the corresponding `/wiki/Carowinds` pages on en/fr/de/it/es/nl Wikipedia. Peanuts Fandom was a search lead for the 2010 name but direct opening failed (402); it is not a record source. The 2005 brochure host https://www.themeparkreview.com/parks/p_224_14535_carowinds_2005_park_brochure opened, but image retrieval was not reliable; the 2005 name is attributed to the park-scoped reference, not claimed as a visually verified brochure transcription.

## Access/reuse and image decisions

Coasterpedia https://coasterpedia.net/robots.txt permits search/reference use and excludes training crawlers; https://coasterpedia.net/wiki/Coasterpedia:Terms_of_use documents CC BY-SA reuse. Used limited attributed facts and reference discovery, with independently written prose; no systematic database export or photo reuse. Other proprietary ride indexes were discovery-only and do not appear as factual sources. No Nominatim requests.

Commons searches covered current and historical names and https://commons.wikimedia.org/wiki/Category:Carowinds plus https://commons.wikimedia.org/wiki/Category:Amusement_rides_at_Carowinds. Direct API returned 403; some File pages failed via web. Read-only OADB Commons inspection verified metadata for generic candidates:
- https://commons.wikimedia.org/wiki/File:Carowinds_011_(3144207235).jpg — metadata identifies Scream Weaver; rejected as wrong ride.
- https://commons.wikimedia.org/wiki/File:Carowinds_026_(3145069792).jpg — generic description says ride removed at year's end; does not establish target, rejected.
- https://commons.wikimedia.org/wiki/File:Carowinds_027_(3144244749).jpg — metadata identifies a rapids ride; rejected.

No candidate progressed to selection/import. No assets or image IDs changed. Official ride photograph was inspected solely as evidence of outdoor suspended-basket form, not imported and not used to infer the total vehicle count.

## Validation and review

`pnpm check` passed after the content edit: Astro 115 files, 0 errors/warnings/hints; data validation 6,645 entries across 15 collections. The first sandboxed attempt failed writing generated `.astro` files; rerun with authorized worktree write access passed. No code changes required. `git diff --check` passed. Reviewed the complete new-file diff for ID uniqueness, source support, reference resolution, history order, scope, and no unintended shared changes. Concurrent files were preserved.
