# flat-a-92 — Bayern Kurve, Parque de la Ciudad

Checked 2026-11-15. Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; branch: `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/bayern-kurve-parque-de-la-ciudad.json` — new published record, stable park-scoped ID and slug `bayern-kurve-parque-de-la-ciudad`.
- `.oadb-agent/research-notes/wikipedia-flat-a-92.md` — unresolved opening/final operation/removal dates and image inspection.
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-92-report.md` — this handoff report.

Research paths are ignored by ordinary git status; coordinator should account for that when selecting files. No staging or commits performed.

## Evidence and coverage

| Lane | Outcome | Evidence / decision |
| --- | --- | --- |
| Identity and location | Applied | City resolution identifies attraction 603 Bayern Kurve at this park: https://boletinoficial.buenosaires.gob.ar/normativaba/norma/69018 . Spanish and Portuguese park inventories place it in Sector Internacional. Reused park ID `q7139688`; no region dependency created. |
| Present status | Applied: defunct | Primary official bulletin https://documentosboletinoficial.buenosaires.gob.ar/publico/20161125.pdf pp. 172–174 classifies Bayern Kurve as out-of-service scrap and calls a tender including dismantling/removal. This is decisive evidence of retirement, not proof of completed removal. Current context checked against official 30 May 2025 public recreation/playground announcement linked in record. |
| Dates/history | Partial / notFound | English discovery page https://en.wikipedia.org/wiki/Bayern_Kurve lists 1982, but no ride-specific primary opening evidence located. 18 February 2005 permit revocation is established, but is not automatically the last operating date. 2016 tender does not date physical removal. Dates left unset; history empty rather than using park-wide dates as ride dates. No substantiated relocation or modification found. |
| Manufacturer/model | Applied: model family | Spanish park inventory and Fernando Rey’s local illustrated account identify Schwarzkopf. German community inventory https://onride.de/viewtopic.php?t=70747 lists this specific park among Schwarzkopf Bayern Kurves. Reused `schwarzkopf-gmbh` and shared `schwarzkopf-bayern-kurve` created by Knoebels chat. No evidence for Chance Olympic Bobs, BHS variant or custom configuration. |
| Specifications | Applied, qualified secondary reports | 16 sleds / 32 passengers / two seats per sled / reported 60 km/h from Spanish park inventory and local account. Their overlapping wording is explicitly disclosed; not independent confirmation. Track guidance and outdoor setting corroborated by La Nación’s account of exposed rusting rails. No installation-specific height, track length, hourly capacity, cycle duration or height restriction verified; generic catalog values not copied. |
| Official links | Applied as sources | City permit and scrap-tender records plus current municipal park context. No dedicated surviving official Bayern Kurve page found. |
| Commons | No confirmed suitable image; inspection partly blocked | Name searches and park/ride categories inspected. See details below. No image import or shared image record edits. |

## Research paths and source quality

Opened English Bayern Kurve discovery article; it exposes no linked language translations. Opened Spanish and Portuguese park articles. Direct French Bayern Kurve attempt failed; no additional translation evidence applied. Prioritized Spanish municipal records and regional reporting, plus German manufacturer-community coverage. German Schwarzkopf Coaster Net brochure link returned cache miss. Dutch Polypweb index led to a challenge page and was not used as factual evidence. Coasterpedia/search-index material used only as discovery leads, not extracted into the record; no systematic third-party database extraction was performed.

Key public sources (full URLs and per-fact descriptions also in JSON):

- https://es.wikipedia.org/wiki/Parque_de_la_Ciudad_(parque_tem%C3%A1tico)
- https://pt.wikipedia.org/wiki/Parque_da_Cidade_(Buenos_Aires) — confirms historical sector listing, no stronger dates.
- https://www.localguidesconnect.com/t/atracciones-sector-futuro-parque-de-la-ciudad/159524?page=2 — Fernando Rey’s 27 November 2018 illustrated local-history post, not Google Maps business-listing data. Capacity/speed reports duplicate Spanish Wikipedia wording; not counted as independent technical evidence.
- https://www.lanacion.com.ar/lifestyle/interama-la-torre-del-fin-del-mundo-nid1689113/ — rusting rails in former Sector Internacional.
- https://buenosaires.gob.ar/gcaba_historico/noticias/la-ciudad-inaugura-un-nuevo-patio-de-juegos-en-el-parque-de-la-ciudad-con — 2025 official park context; no claim that omission alone establishes ride closure.

## Commons handoff

Searched Bayern Kurve + Parque de la Ciudad / Interama and browsed https://commons.wikimedia.org/wiki/Category:Parque_de_la_Ciudad and https://commons.wikimedia.org/wiki/Category:Parque_de_la_Ciudad_amusement_rides . No named Bayern Kurve file was found.

Unverified generic candidates (not recommended for import without visual/provenance review):
- https://commons.wikimedia.org/wiki/File:Parque_de_la_Ciudad_(23605680895).jpg
- https://commons.wikimedia.org/wiki/File:Parque_de_la_Ciudad_(23622906026).jpg
- https://commons.wikimedia.org/wiki/File:Parque_de_la_ciudad-juegos.jpg

These file pages failed access/cache checks, so authorship, license and subject fit remain unverified. https://commons.wikimedia.org/wiki/File:Parque_de_la_ciudad.jpg was accessible: description identifies Torre Espacial, own work by Diegoyako, CC BY-SA 4.0, dated 10 November 2017. Rejected as a Bayern Kurve candidate because its metadata identifies a different subject. No candidate was approved and no actual image passed subject inspection. No service retries or downloads/imports were performed, respecting coordinator ownership and reported HTTP 429.

## Checks and scope

- Re-read target absence and related references immediately before creation; no existing ride record for park ID `q7139688` found.
- `pnpm check` after write: PASS, 115 Astro files, zero errors/warnings/hints; data validation passed with 6,728 entries across 15 collections. Existing empty contributors-directory loader notice appeared.
- Reviewed new-file diff with `git diff --no-index /dev/null src/content/attractions/bayern-kurve-parque-de-la-ciudad.json` and re-read notes. No schema edits, park/organization/model edits, image edits, Nominatim calls or concurrent-file changes.
- Shared model dependency already exists and must be included by coordinator’s model owner. No other missing mandatory dependencies.
- Initial sandbox write was denied because shared worktree lies outside writable roots; authorized elevated write then succeeded. Check above is the post-write run.
