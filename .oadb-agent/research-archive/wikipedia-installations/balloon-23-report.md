# Globus / Kiddie Balloons enrichment report

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Applied subset and coverage

No existing park-scoped record matched Globus, Globos, Kiddie Balloons or Kiddle Ballons. Added `globus-portaventura`, current official name Kiddie Balloons, `draft: false`. Existing draft park `q58051219`, manufacturer `zamperla` and family `zamperla-balloon-race` reused unchanged. No China park-region record exists; area stored in description. No shared model, schema, staging or commit changes.

| Lane | Outcome and evidence |
| --- | --- |
| Identity/location/official link | Applied: https://www.portaventuraworld.com/atracciones/kiddle-ballons names Kiddie Balloons in China; https://ca.wikipedia.org/wiki/PortAventura_Park calls it Globus; https://www.pafans.com/portaventura/portaventura-park/china/area-infantil-china-globos calls it Globos. No dated rename asserted. |
| Current status | Applied operating lifecycle status from current official page; does not promise daily availability. |
| Opening | Applied 1995-05-01 from Pafans and https://coasterpedia.net/wiki/Globos. Spanish attraction annex also lists Kiddie Balloons opening on that date. Contemporary primary ride-opening document not found. |
| Closure/relocation/modification | Not found after local name/history searches, Pafans, PACommunity and multilingual inventories; no events invented. |
| Manufacturer/model | Applied Zamperla Balloon Race family. Coasterpedia and https://fr.wikipedia.org/wiki/PortAventura_Park agree. Italian park inventory identifies Zamperla, 1995 for Globos/Cometas. Exact variant unresolved. No custom flag. |
| Specifications | Applied 32 riders/cycle as secondary Coasterpedia report; official 130 cm unaccompanied threshold. Vehicle count, seating, height, speed, duration and throughput not adequately verified. Catalog maxima not copied. |
| Other company roles | Not found beyond manufacturer. |
| Commons | Blocked visual inspection/import; verified metadata candidate below. |

## Source and language coverage

Opened https://de.wikipedia.org/wiki/Samba_Balloon and its English https://en.wikipedia.org/wiki/Balloon_Race_(ride), French https://fr.wikipedia.org/wiki/Balloon_Race and Dutch https://nl.wikipedia.org/wiki/Luchtballonnencarrousel translations. German specifically captions Globus as Balloon Race; Dutch mentions PortAventura but does not establish a variant. Indonesian is also linked but not needed for major-language coverage.

Opened park articles in Italian (manufacturer home language), French, English, Spanish and Catalan: https://it.wikipedia.org/wiki/PortAventura_Park ; https://fr.wikipedia.org/wiki/PortAventura_Park ; https://en.wikipedia.org/wiki/PortAventura_Park ; https://es.wikipedia.org/wiki/PortAventura_Park ; https://ca.wikipedia.org/wiki/PortAventura_Park . English/Spanish main pages add no balloon detail. https://es.wikipedia.org/wiki/Anexo:Atracciones_de_PortAventura_Park lists Kiddie Balloons and 1 May 1995. Catalan attraction-list page failed to load; Catalan park article supplies Globus identity. No dedicated Globus major-language article found.

Spanish/Catalan official attraction pages, Spanish Pafans and https://www.pa-community.com/parques/port-aventura/atracciones/area-infantil were checked. The latter's older one-metre accompaniment wording is superseded by the official 1.30 m rule, documented in record sources. Targeted opening/rename/modification and Italian Globus/PortAventura/Zamperla searches added no supported transitions or configuration. https://www.zamperla.com/ lists Portaventura as a client but no ride-specific record. Modern aggregators repeating Coasterpedia and Wikipedia mirrors were not counted independently.

Manufacturer catalog URL: https://s3.amazonaws.com/appforest_uf/f1533049088775x903259628219530000/Field%20Reference%20Manual%20%234%201993.pdf#page=4 . Web fetch exceeded size limit; existing shared local render `/private/tmp/zamperla-page-4.png` was visually inspected. June 1991 sheet describes eight- and twelve-balloon configurations, not this installation.

## Commons provenance and blocker

Reviewed https://commons.wikimedia.org/wiki/Category:PortAventura_Park, https://commons.wikimedia.org/wiki/Category:China_(Port_Aventura), https://commons.wikimedia.org/wiki/Category:Balloon_Race_(ride), and current/alternate-name searches. Candidate https://commons.wikimedia.org/wiki/File:PortAventura_Kids_Playground.JPG is used by German discovery article. File page: own work by Andy C, 2009-05-15, CC BY 3.0. Read-only OADB Research Tools inspector verified JPEG, 3072 × 2304, 1,596,047 bytes, SHA-1 `480e43f9b2d1d6f5f779409b06eda85bfcfed1e9`.

Title-only `pnpm image:commons` syntax was rejected. Canonical-URL retry reached original download but returned HTTP 429; direct original request also returned 429. Web previews and official photo failed, in-app browser unavailable. Metadata verification is not visual inspection, so no image imported. Additional `File:Area Infantil - panoramio.jpg` in China category failed to open. No image ID, binary asset path or primary image created; remote commit/import tool not used.

## Access/reuse decision

Single-installation reference lookup, not systematic extraction. https://coasterpedia.net/robots.txt allows search/reference and prohibits training; article footer declares Creative Commons Attribution Share Alike. Sources attributed, original prose written. Promotional and Coasterpedia photos not imported. No restricted database extraction or Nominatim requests.

## Exact changed files

- `src/content/attractions/globus-portaventura.json`
- `.oadb-agent/research-notes/wikipedia-balloon-23.md`
- `.oadb-agent/research-archive/wikipedia-installations/balloon-23-report.md`

The two research paths are ignored by `.gitignore:22` and need explicit inclusion if the coordinator wants them committed. Concurrent other ride files preserved.

## Checks

Initial write and `pnpm check` were blocked by sandbox EPERM in the assigned worktree; no record was written by that attempt. Retried with authorized worktree write access. `pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,655 entries across 15 collections. Existing empty-contributors glob notice is informational. Reviewed the new-record diff, immutable dependency IDs, source support, scope, absence of image claims, and concurrent status; `git diff --check` passed. Research files were reread and backlog contains only the two concrete unresolved tasks. No staging, commits or cleanup performed.

## Coordinated Commons retry

2026-11-15: verified photograph shows the suspended balloon baskets at PortAventura. Imported https://commons.wikimedia.org/wiki/File:PortAventura_Kids_Playground.JPG as image 394ab405-81de-46aa-9c83-c4eeb615a3c3 (Andy C, CC BY 3.0; 2009-05-15). Added src/content/images/394ab405-81de-46aa-9c83-c4eeb615a3c3.json and public/uploads/394ab405-81de-46aa-9c83-c4eeb615a3c3.jpg and linked the ride. Importer verified checksum/license; prior image blocker resolved.
