# flat-a-106 — Wizard’s Fury, Wonderland Sydney

Checked November 15, 2026 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`. Full attraction enrichment; no existing park-scoped ride found.

## Exact changed paths

- `src/content/attractions/wizards-fury-wonderland-sydney.json` (new)
- `.oadb-agent/research-notes/wikipedia-flat-a-106.md` (new)
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-106-report.md` (new)

Reused park `q8031906`, manufacturer `schwarzkopf-gmbh`, shared model `schwarzkopf-bayern-kurve`. No shared entity, image, schema, staging or commit changes. Concurrent changes preserved. New ride `draft: false`.

## Evidence and coverage

- **Identity/transfer/opening/motion — applied:** https://peterayoung.com/2014/04/06/the-wonderland-years-wizards-fury/ is an operator’s firsthand recollection, republishing a Central Western Daily column from March 18, 2014. Supports original 1985 lineup, Kings Island origin, circular track through a house and 16 cars. Opening uses year precision.
- **Manufacturer/model — applied, model family:** https://kicentral.com/parkhistory/past-attractions/bayern-kurve/ names Schwarzkopf/Bayern Kurve and transfer. https://kulturgut-volksfest.de/enzyklopaedie/bayernkurve/ supplies German historical research supporting the family and distinguishing Mack designs. No exact subvariant or custom configuration asserted.
- **Specifications — supported subset applied:** 16 two-seat cars, 32 riders. Sydney operator confirms car count; former-installation history gives seating configuration. About 50 km/h qualified as recollection in prose, not stored as measured maximum. Kings Island’s 55 mph claim and generic catalog maxima not transferred. Throughput, restrictions, dimensions and duration unsupported.
- **Status — applied:** removed; operator describes replacement site use, https://en.wikipedia.org/wiki/Bayern_Kurve reports 2002 demolition. Closure 2001/2002 candidates preserve disagreement, with 2001 explicitly lower confidence. No exact removal day asserted.
- **Park context — confirmed:** https://dictionaryofsydney.org/place/australias_wonderland records April 26, 2004 closure. Existing park incorrectly operating; correction handed to coordinator in backlog.
- **Official links — notFound:** ride/brochure/archive searches found no accessible original official page. Wonderland History is not official; HTTPS/HTTP/Wayback failed, direct fetch had certificate failure then timeout. No fabricated current official link.
- **Languages — checked:** Bayern Kurve’s English page offers no translations. Wonderland Sydney offers German and Egyptian Arabic; major-language German https://de.wikipedia.org/wiki/Wonderland_Sydney confirms park closure but has no ride details. German manufacturer-home-language research reviewed above, alongside local English operator and enthusiast sources.

## Commons and access/reuse

Searched ride name, park name and former Kings Island/Bayern Kurve identity. https://commons.wikimedia.org/wiki/Category:Wonderland_Sydney has only `Space probe 7.jpg` and `Wonderland Sydney entrance gate.jpg`; neither depicts Wizard’s Fury. No suitable ride image found, no File URL recommended, no downloads/imports or shared image edits.

Coordinator-only park lead: https://commons.wikimedia.org/wiki/File:Wonderland_Sydney_entrance_gate.jpg, dated 2002, Lyndi & Jason, from https://www.flickr.com/photos/citnaj/861266167/, marked CC BY-SA 2.0 with Flickr review. Rejected for this ride on subject grounds; actual-image verification/import not performed.

No systematic database extraction. Coasterpedia/Parkz snippets used only as discovery leads; no uncorroborated statistics or restrictions imported. Opened firsthand/editorial sources and Wikipedia used with original wording and exact attribution. Inaccessible Wonderland History not presented as reviewed evidence.

## Validation

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,752 entries across 15 collections. Initial sandboxed attempts failed on generated-cache writes; the authorized elevated run succeeded. Reviewed the new-file diff for scope, references, source qualification and history; `git diff --no-index --check /dev/null src/content/attractions/wizards-fury-wonderland-sydney.json` passed. Both research Markdown paths are gitignored and require explicit force-add by the coordinator if they are to be committed. No staging performed.
