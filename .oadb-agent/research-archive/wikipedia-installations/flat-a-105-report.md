# flat-a-105 — The Wild Bull at Carowinds

Checked 2026-11-15 in the assigned wikipedia-ride-installations worktree and existing codex/wikipedia-ride-installations branch.

## Exact changed files
- src/content/attractions/the-wild-bull-carowinds.json
- .oadb-agent/research-notes/wikipedia-flat-a-105.md
- .oadb-agent/research-archive/wikipedia-installations/flat-a-105-report.md

## Applied evidence
New park-scoped, non-draft record; no pre-existing Wild Bull record found. Removed status, 1979 opening, 1998 closure, original County Fair location, Schwarzkopf Bayern Kurve family and Afterburn replacement. Sources and precise support are in the attraction JSON: Coaster101 County Fair retrospective, ImagiNERDing first-person memorial report, German Kulturgut Volksfest family history, English Wikipedia park article, current official Afterburn page. Current successor page corroborates continued site replacement, not Wild Bull dates independently.

Reuses park q2940113 (existing draft flag preserved), manufacturer schwarzkopf-gmbh and shared model schwarzkopf-bayern-kurve. No dependency edits. Model-family classification; no customConfiguration or invented variant. No installation-specific numerical specifications copied from family material.

## Search coverage and limits
English discovery https://en.wikipedia.org/wiki/Bayern_Kurve corroborated with independent historical accounts. Checked available German, Spanish, French, Italian and Dutch Carowinds Wikipedia pages; no additional Wild Bull details found. German family-history research distinguishes Schwarzkopf from Mack. Guessed German/French dedicated family page routes failed; English family article exposed no French language link.

Official carowinds.com and sixflags.com Wild Bull searches yielded no dedicated retired-ride page. Current official successor page opened: https://www.sixflags.com/carowinds/attractions/afterburn. Local photo archive https://carowindsearlyyears.com/wildbull_80.html was inaccessible. Coasterpedia search snippets were discovery only (including a Charlotte News citation); no database extraction or facts copied from it. No restricted database extraction, no Nominatim requests.

Commons exact-name searches plus Carowinds and Amusement rides at Carowinds categories yielded no suitable candidate. No Commons File URL or verified provenance to hand off, no image import/download or shared image edit. The memorial photo on ImagiNERDing is not an eligible Commons candidate. Unresolved measurements, exact days, ultimate fate and image follow-up are in the research notes.

## Validation
pnpm check passed: Astro checked 115 files with 0 errors, 0 warnings, 0 hints; data validation passed (6749 entries across 15 collections). Initial sandboxed attempts could not write Astro generated files; rerun with authorized worktree access succeeded. Reviewed the complete new attraction diff for identity, evidence, reference integrity and scope; git diff --check passed. Research files are under the repository’s ignored .oadb-agent directory and may need explicit inclusion by the coordinator. All unrelated concurrent changes preserved; no staging or commits.
