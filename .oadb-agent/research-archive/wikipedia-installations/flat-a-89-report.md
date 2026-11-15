# flat-a-89 — Bayern Kurve, Cedar Point

Checked 2026-11-15. Full attraction enrichment on codex/wikipedia-ride-installations. New record; no existing park-scoped match. Concurrent work preserved.

## Exact changed paths

- src/content/attractions/bayern-kurve-cedar-point.json
- .oadb-agent/research-notes/wikipedia-flat-a-89.md
- .oadb-agent/research-archive/wikipedia-installations/flat-a-89-report.md

## Evidence and coverage

- Identity/status applied: Bayern Kurve at Cedar Point, removed. https://www.insidersofthepoint.com/bayern-kurve.html explicitly documents removal and subsequent redevelopment (updated May 1, 2025). Status is not inferred solely from directory absence.
- Opening applied: 1970, official https://www.sixflags.com/blog/media-center/cedar-point-timeline-1970-1999 . Local source gives May 23; exact day preserved in source description without independently verified precision.
- Closure applied: 1984. Local ride history gives September 16 and transfer to Valleyfair for 1985. https://fr.wikipedia.org/wiki/Cedar_Point corroborates years. Transfer retained in closure narrative; no Valleyfair record added.
- Manufacturer/model applied: Schwarzkopf Bayern Kurve family. https://www.insidersofthepoint.com/who-built-cedar-points-rides.html attributes installation. https://kulturgut-volksfest.de/enzyklopaedie/bayernkurve/ supports German family, rail-guided bobs and scenery. Chance Olympic Bobs and Mack designs considered; installation attribution supports Schwarzkopf. No exact variant or custom configuration established.
- Reused park q859230 (existing draft flag unchanged), organization schwarzkopf-gmbh, and newly present Knoebels-worker model schwarzkopf-bayern-kurve. No shared entity edits or missing essential dependencies. Million Dollar Midway is prose; no matching region found.
- Technical specifications investigated/notFound: family numeric specifications not copied into installation. Outdoor setting and motion supported by historical and family descriptions.
- Official links: official park timeline sourced. No dedicated current official page found. Attraction schema has no website field. Family Wikipedia is not assigned as an installation-specific Wikipedia link.
- Languages: https://en.wikipedia.org/wiki/Bayern_Kurve has no language links. French Cedar Point article checked; French family fetch failed. German Kulturgut Volksfest and https://onride.de/viewtopic.php?t=70747 checked (Cedar Point footage lead, unknown dates). Local enthusiast history and https://coasterbuzz.com/Forums/Topic/bayern-kurve-questions reviewed. Forum technical recollections not promoted to measurements.
- Commons: targeted Cedar Point/Bayern Kurve and historical Cedar Point searches found no suitable file. https://commons.wikimedia.org/wiki/Category:Bayern_Kurve lists Kennywood and Great America images. https://commons.wikimedia.org/wiki/File:Bayern_Kurve_Day_1.jpg rejected as another park; https://commons.wikimedia.org/wiki/File:Cedar_Point_first_Wildcat_in_the_1970s.jpg rejected as another ride. No suitable File URL to hand off; no downloads/imports (coordinator ownership and reported HTTP 429).
- Reuse decision: narrowly scoped fact research and original prose. Coasterpedia search snippets served as discovery leads only; no database extraction. No Nominatim requests.

## Validation

pnpm check passed: Astro checked 115 files with 0 errors, 0 warnings, 0 hints; data validation passed for 6,725 entries across 15 collections. Existing empty contributors glob warning only. Initial sandboxed attempt failed with EPERM because the assigned worktree is outside the default writable root; approved elevated retry succeeded. Reviewed the new-record diff for identity, sources, local relationships and scope. Notes/archive paths are ignored by Git and need explicit inclusion if the coordinator commits them. No staging or commits performed.

## Coordinator review

Removed statusAfter:removed from the final-season closure event because the source does not establish the calendar year of physical removal. Top-level removed status and the sourced subsequent-disassembly/relocation narrative are preserved. Combined validation is recorded in flat-a-review.json.
