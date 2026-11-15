# Balloon 24 — Balloon Race, Plopsaland Belgium

Research date: 2026-11-15. Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; existing branch `codex/wikipedia-ride-installations`.

## Result and exact changed files

Applied the supported attraction enrichment. Image import remains blocked by HTTP 429; historical machine provenance and operating specifications remain unresolved. No commits or staging performed.

1. `src/content/attractions/balloon-race-q125021979.json` — existing ride enriched.
2. `.oadb-agent/research-notes/wikipedia-balloon-24.md` — new unresolved backlog.
3. `.oadb-agent/research-archive/wikipedia-installations/balloon-24-report.md` — this report.

The two `.oadb-agent` files are ignored by repository rules. No image JSON or asset was written. Existing immutable ID `q125021979`, slug `balloon-race`, Wikidata ID, park ID `q1414854`, and `draft: false` preserved. Reused `zamperla` and `zamperla-balloon-race-8`; no shared entities or schemas edited. Other chats’ changes were preserved. No existing Kermisplein park-region entity was found; the supported area is described in prose, with no new shared dependency.

## Coverage and decisions

| Lane | Outcome |
| --- | --- |
| Identity and park | Confirmed: Balloon Race at Plopsaland Belgium, formerly Plopsaland De Panne. Distinct from Bumballoon and the German Plopsaland ride. |
| Current status / official links | Confirmed operating lifecycle from current official offering; official Dutch URL retained and source description expanded. |
| Manufacturer / model | Applied Zamperla and exact Balloon Race 8 variant. Independent Dutch and German installation accounts agree on Zamperla and eight gondolas. Historical manufacturer sheet and actual Commons photo corroborate the suspended-basket lifting/tilting design. |
| Opening | Applied 2001 at year precision. Local history and its retrospective support the year; NL/EN/FR Wikipedia agree. Italian Wikipedia’s isolated 2000 is documented as a weaker unsourced claim. Exact ride opening day not found. |
| Moves / history | Applied 2002 and 2008 internal moves. Return relocation has sourced 2010/2011 date candidates because two pages from the same publication disagree. No independent sources were falsely counted for those two pages. |
| Build year / prior use | Conflicting/unresolved: environmental report lists Bouwjaar 1986; this is not a park-opening statement. No prior park or construction event asserted. |
| Specifications | Applied outdoor ride, eight gondolas and 120 cm minimum unaccompanied height. Current park page gives no absolute minimum. Seating disagreement retained; capacity, cycle time, throughput, height, speed, footprint and power left unset without installation evidence. Manufacturer catalog maxima were not copied. |
| Other company roles | Not found beyond manufacturer; no theming contractor or designer inferred from character ownership. |
| Closure / modifications | No permanent closure, external relocation, or technical modification established. Internal moves represented; catalog similarities do not establish refurbishment. |
| Commons | Eligible candidate found and inspected; original download blocked. See image evidence below. |

## Key evidence

- https://www.plopsa.com/nl/plopsaland-belgium/attracties/balloon-race — current identity, theme, Kermisplein, accompaniment rule.
- https://plopsafansite.be/DePanne/Attracties/034/ — manufacturer, vehicle count, opening and internal moves.
- https://www.freizeitpark-welt.de/freizeitparks/plopsaland/attraktionen/balloon-race-r808 — independently identifies Zamperla, the eight-gondola version, and two seats rather than the Dutch source’s four.
- https://s3.amazonaws.com/appforest_uf/f1533049088775x903259628219530000/Field%20Reference%20Manual%20%234%201993.pdf#page=4 — June 1991 Zamperla Balloon Race 8 sheet. Browser retrieval exceeded the tool’s size limit; the already downloaded page image `/private/tmp/oadb-balloon-3-manual-p4.png` was visually inspected. This is the same source used by the existing shared model record.
- https://www.zamperla.com/product/samba-balloon8 — modern Samba Balloon has rider-controlled rotation. Consulted to distinguish the adjacent product family, not to supply this installation’s specifications.
- https://plopsafansite.be/DePanne/Dossiers/Geschiedenis/1/ — park history describes a 2001 arrival. A season-opening day was not promoted into an attraction opening date.
- https://plopsafansite.be/DePanne/Attracties/070/ — displaced carousel history gives the competing return timing after the 2010 season.
- https://www.milieuinfo.be/dms/d/d/workspace/SpacesStore/774fb833-d8bb-4031-98e2-9f22308c6cee/Niet%20technische%20samenvatting.pdf — August 2016 report, printed page 16, PA30. Browser index exposed the table and Bouwjaar header; later direct opening redirected to the regional environment landing page. Its 1986 entry is therefore retained as an unresolved published claim, not a verified construction event.

Discovery and translation checks: https://fr.wikipedia.org/wiki/Balloon_Race and its English Balloon Race (ride), Dutch Luchtballonnencarrousel, and German Samba Balloon links were checked. The inconsistent interlanguage topics reinforce why this grouping cannot establish the manufacturer/model. Park pages were checked in Dutch, English, French, German, Italian and Spanish: `https://[nl|en|fr|de|it|es].wikipedia.org/wiki/Plopsaland_Belgium`. NL/EN/FR name the 2001 Zamperla installation; IT lists 2000; DE provides a ride-name listing and ES no useful ride detail. The Dutch ride-specific link returned a cache miss. Italian-language/manufacturer searches added no installation-specific primary source. Coasterpedia and other database search results were discovery leads only; no values depended on them. A ParcPlaza 2009 relocation-plan lead could not be opened and was not treated as a completed move.

## Commons evidence and import outcome

File: https://commons.wikimedia.org/wiki/File:Balloon_Race_Plopsaland.jpg

Creator: Eliedion. Own-work photograph dated 2015-12-30. CC BY-SA 4.0. Original: 2560 × 1920, 3,104,256 bytes, SHA-1 `7fe7d741365b460c31c4d499cda14fddde88d6a9`. The read-only OADB Commons plugin verified the original and metadata. Commons API metadata independently confirmed the license, author, date and subject; a 960-pixel thumbnail was downloaded to `/private/tmp/balloon24-thumb.jpg` and visually inspected. The image clearly shows the ride’s suspended baskets and central structure, making it a suitable candidate for a primary image. No existing local image matched its file-page URL.

`pnpm image:commons -- 'File:Balloon Race Plopsaland.jpg'` rejected the title form despite the CLI help. Retrying with the canonical HTTPS URL passed metadata retrieval but returned HTTP 429 for the original, including a later retry. No `--apply` operation succeeded or was attempted after verification failed; no thumbnail substituted for the original. The connected import tool commits remotely, so it was not used under the instruction to leave commits to the coordinator. Import follow-up is in the backlog.

## Access / reuse decision

Targeted editorial research only, not systematic extraction of another ride database. PlopsaFansite robots allows these public pages (only `/PlopsaFan2013/` disallowed); its page footer reserves rights. Freizeitpark-Welt robots restricts several unrelated internal paths for Googlebot; its imprint reserves copyright in original content/photos. Only narrowly sourced factual assertions were paraphrased; no text or non-Commons images copied. Robots access is not a reuse license. Manufacturer material was used for factual design comparison. Wikimedia Commons rights were checked at the file level. No Nominatim requests.

## Checks

- `pnpm check`: PASS. Astro check: 115 files, 0 errors, 0 warnings, 0 hints. Data validation: 6,660 entries across 15 collections. A content-loader notice reported the existing empty contributors directory before diagnostics; not a validation failure.
- `git diff --check`: PASS.
- Reviewed the attraction diff for preserved identity/draft, park scope, resolved manufacturer/model references, chronology, source precision, and separation of catalog and installation values.
- Research limitations and image blocking are explicit above and in the backlog; the supported content subset is ready for coordinator review/commit.

## Coordinated Commons retry

2026-11-15: imported verified original from https://commons.wikimedia.org/wiki/File:Balloon_Race_Plopsaland.jpg after cooldown. 2015 view of the suspended balloon baskets at Plopsaland, visually inspected. Image ID `e3e7ff40-13de-4cd4-acbd-16d159c715b7`, record `src/content/images/e3e7ff40-13de-4cd4-acbd-16d159c715b7.json`, asset `public/uploads/e3e7ff40-13de-4cd4-acbd-16d159c715b7.jpg`; linked to the attraction. Importer reverified creator, supported license and SHA-1. Earlier rate-limit limitation is resolved.
