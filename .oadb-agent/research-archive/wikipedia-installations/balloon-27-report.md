# Bambalão / Terra Encantada — enrichment report

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed files

- `src/content/attractions/bambalao-terra-encantada.json` (new)
- `src/content/parks/terra-encantada-q3518520.json` (status, closure history and supporting sources)
- `.oadb-agent/research-notes/wikipedia-balloon-27.md` (new unresolved backlog)
- `.oadb-agent/research-archive/wikipedia-installations/balloon-27-report.md` (this report)

The existing park status was corrected from operating to defunct with a permanent 2010 closure event and two supporting sources. Its ID, draft flag and all other existing data were preserved. No model, organization, taxonomy, image or schema edited. No staging or commit performed. Concurrent untracked ride records preserved.

## Applied evidence

- Identity and existence by January 2006: https://parkmania.blogspot.com/2006/01/especial-terra-encantada.html (opened). Contemporary list names the children’s colorful balloon ride. No 1998 opening inferred.
- April 2010 listing and historical 90–140 cm rider limits: https://radicalturaventuras.blogspot.com/2010/04/dia-18-de-julho-excurcao-para-o-parque.html (browser 429; direct Python HTTP retrieval succeeded and body inspected). The advertised future excursion was not treated as proof of operation after the park closed.
- Terra das Crianças location: https://terraencantadarj.blogspot.com/p/terra-encantada.html (opened). Ambiguous control wording does not establish exact motion.
- Primary contractor confirmation of park operation ending in 2010: https://dw4cenografia.com.br/case/terra-encantada/ (opened).
- Later confirmation of closure and site demolition: https://amp.guiadasemana.com.br/na-cidade/noticia/terra-encantada-relembre-historia-parque-que-quase-se-tornou-disney-brasileira (opened; 2024-10-29). Defunct at Terra Encantada; no ride-specific dismantling date asserted.

## Coverage and limitations

| Lane | Outcome |
| --- | --- |
| Identity / park | Applied; new non-draft record uses existing `q3518520`. |
| Area | Applied in prose; no new park-region dependency required. |
| Status | Applied defunct; park closure supports termination of this installation. |
| Dates / history | Applied year-only 2010 closure with explicit installation-date limitation; existence by 2006 documented, opening date not found. |
| Manufacturer / model | Unresolved; no relationship assigned. French Wikipedia claims Zamperla Balloon Race without independent corroboration. Chance and Morgan alternatives were also searched without installation evidence. |
| Specifications | Applied historical 90–140 cm limits; capacity, vehicle count, dimensions, speed and duration not found. |
| Changes / relocation | Not found; no ride-specific sale or destination record. |
| Official links | Former park URL https://www.terraencantada.com.br/ could not be fetched; no verified attraction page added. |
| Commons | No suitable identified image found; direct search/category/API access blocked. No assets imported. |

## Search coverage and exclusions

Opened French discovery https://fr.wikipedia.org/wiki/Balloon_Race and park article https://fr.wikipedia.org/wiki/Terra_Encantada. Reviewed available major-language park versions https://pt.wikipedia.org/wiki/Terra_Encantada and https://en.wikipedia.org/wiki/Terra_Encantada; the language list also offers Egyptian Arabic and Cebuano, but no Italian/German/Spanish park version. Spanish URL attempt returned cache miss. No other language independently establishes Bambalão’s supplier. English and Portuguese park closure days differ from French; year precision avoids asserting a specific ride day.

Searched Portuguese names (accented and unaccented), manufacturer/fabricante, balloon, Italian palloni/giostra, Zamperla site, Chance and Morgan combinations. No independent supplier evidence. Local fallback included https://www.raphafigs.com.br/especiais/terra-encantada and https://montanhas-russas.blogspot.com/2007/06/park-review-terra-encantada.html (direct body read after browser 429); neither supplied the missing manufacturer evidence. Former guide https://www.guiadasemana.com.br/rio-de-janeiro/turismo/estabelecimento/parque-terra-encantada returned 403; its stale operating language was not used for status.

Commons searched by Bambalão and Terra Encantada. Indexed result https://commons.wikimedia.org/wiki/File:Cabhum....jpg describes another ride and was excluded without import. Direct Commons API returned 403 and category/media-search URLs were inaccessible. No eligible candidate was found, so importer inspection was unnecessary.

No database extraction was performed. RCDB search hits concerned other rides and were not used as evidence. No Nominatim requests. Sources were read individually, with original summaries and exact URLs retained in the record.

## Validation and review

`pnpm check` passed: Astro 115 files, 0 errors/warnings/hints; data validation passed, 6684 entries across 15 collections (rerun after the park correction). An initial sandboxed attempt could not write generated `.astro` files; the authorized elevated rerun passed. Existing empty contributors-directory loader notice only.

Reviewed new-record diff and `git diff --check` (clean). Confirmed identity uniqueness, existing park reference, no mandatory new dependencies and no inferred manufacturer relationship. Research notes contain concrete unresolved ride follow-ups. The supported park-status correction is now applied and removed from the backlog; its existing ID and draft flag are preserved.
