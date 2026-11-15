# Booster 38 — Ghost Rider / Booster research report

Checked: 2026-11-15 (Europe/Amsterdam). Scope: full attraction enrichment of the travelling Rüdiger / Dirk Löffelhardt unit cited by English Wikipedia, including identity, history, status, specifications, official links and Commons search.

Outcome: research completed to a documented representation blocker; database enrichment remains blocked. No supported permanent park parent was found. No attraction, park, model, organization, taxonomy, image or schema file was changed. Former Linnanmäki Kieppi / Ghost Rider (2) remains a separate identity.

## Exact changed files

1. `.oadb-agent/research-notes/wikipedia-booster-38.md` (new; active unresolved backlog).
2. `.oadb-agent/research-archive/wikipedia-installations/booster-38-report.md` (new; this report).

Both paths are ignored by `.gitignore:22` (`.oadb-agent/`). The coordinating chat must explicitly include these exact files if committing this research-only result. No staging or commit was performed. All unrelated concurrent changes were preserved. Work used `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Evidence ledger

- **E1 — Official operator:** https://schausteller-loeffelhardt.de/index.html — Ghost Rider branding, Dirk Löffelhardt, event hire and booking information. Contact locality is Euskirchen, not evidence of a ride installation. Undated page, checked on the date above.
- **E2 — Official fair:** https://blasheimermarkt.de/ — identifies Ghost Rider / Dirk Löffelhardt in the 455th Blasheimer Markt lineup, 3–6 September 2026, at the market grounds by B65 in Lübbecke. This is a specific temporary event/site; a listing is not proof that every advertised ride operated.
- **E3 — Municipal 2016 announcement:** https://www.bad-kreuznach.de/buergerservice/politik-und-verwaltung/archiv-pressemitteilungen/jahresarchiv-2016/juli-2016/nix-wie-enunner-wieder-weltneuheiten-auf-dem-jahrmarkt/neuheiten-jahrmarkt-2016.pdf?cid=594 — names Ghost Rider as a HUSS Booster appearing at that year's Jahrmarkt; independently supports the name/model by 2016.
- **E4 — German onride enthusiast history:** https://onride.de/viewtopic.php?t=79624 — identifies unit 1 / serial 87895, built 1998; Rüdiger until October 2012, Löffelhardt as Booster in 2013–2015 and Ghost Rider from 2016 after winter retheming. Distinguishes former Kieppi as unit 3. The table is maintained retrospectively; its 2016 post date is not the date of every later update.
- **E5 — Dutch independent enthusiast news, 2 May 2024:** https://www.looopings.nl/weblog/25517/Kermisexploitanten-loven-beloning-van-10-000-euro-uit-na-diefstal.html — attributes Ghost Rider to Dirk and Manuela Löffelhardt and HUSS; describes four groups of four gondolas and 32 seats. Reports stolen equipment at their Schwerte property, which is not a public park or evidence of permanent ride closure.
- **E6 — Ride-Index discovery/reference:** https://ride-index.de/2005/05/19/ghost-rider-loeffelhardt/ — 1998 Booster No. 1; 23 × 23 × 10 m, 140 kW, 32 seats / 16 gondolas; prior Rüdiger ownership and former Booster name. Displayed update 1 October 2025; URL date is not a ride event date. Technical dimensions remain unconfirmed operator claims from a database, not new canonical data.
- **E7 — Dutch Polypweb thread:** https://www.polypweb.eu/viewtopic.php?t=3102 — matching serial/history; reports 11 m rather than 10 m height, March 2016 Aachen debut and a replacement surround from 2022. Those additional details remain leads pending independent corroboration.
- **E8 — Historical Austrian lead:** https://www.kirmesforum.de/threads/firma-r%C3%BCdiger.672/ — a 30 October 2004 forum post recalls Klagenfurt premiere in 1998. https://www.kirmesrides.at/ehemaliges separately describes Rüdiger's 1998–2012 ownership and sale to Löffelhardt, but explicitly warns that its details may be inaccurate. Neither provides a contemporary premiere record.
- **E9 — Wikipedia translations:** https://en.wikipedia.org/wiki/Booster_(HUSS_ride) and https://de.wikipedia.org/wiki/Booster_(Fahrgesch%C3%A4ft) — both available language versions were opened; each links only the other. Their installation lists distinguish the target from Wingender's unit and former Kieppi. English date/status statements are historical and are not used as current verification. German generic machine dimensions and throughput are not substituted for installation specifications.
- **E10 — Manufacturer, English and German:** https://www.hussrides.com/en/thrill-rides/booster-revolution/ and https://www.hussrides.com/de/thrill-rides/booster-revolution/ — current successor has 20 gondolas / 40 seats. Its current catalog specifications and passenger restrictions do not describe the 1998 unit and were not imported.

## Coverage and disposition

| Lane | Outcome | Evidence / limitation |
| --- | --- | --- |
| Public name and physical identity | Confirmed; unapplied | E1, E3–E5: original travelling Ghost Rider / Booster, serial reported as 87895; not Kieppi. |
| Park, district and site | Blocked / not applicable | E1–E2 establish touring and a temporary 2026 venue; no permanent park/district. |
| Current status | Partly confirmed; precise state unresolved | E1–E2 support continuing availability/2026 bookings; physical whereabouts and operation on 15 November unknown. |
| Manufacture and ownership history | Supported secondary chronology; unapplied | E4 with E8 and E9; exact inaugural day/site unresolved. |
| Retheming / modifications | Retheming supported; later change unresolved | Winter 2015/2016 E4, Ghost Rider name independently E3; E7 later surround claim retained only as lead. |
| Manufacturer / model | Confirmed original-generation mapping | HUSS, `huss-booster-original`; E3 and E5. No custom configuration or serial-number child model justified. |
| Seating / motion | Confirmed; unapplied | E5: 32 seats, 16 gondolas in four groups, inverting motion. |
| Footprint / height / power | Conflicting or incompletely corroborated | E6–E7; preserve candidate dimensions, no choice of height or current footprint. |
| Throughput, speed, forces, rider restrictions | Not found for this installation | Official operator, local sources and manufacturer checked; generic model figures and successor maxima are not installation evidence. |
| Closure / permanent relocation | Not found | No supported closure or park relocation; touring transfers are not permanent park installations. |
| Official links | Confirmed; unapplied | E1; current manufacturer catalog is contextual only. |
| Commons | Search done; inspection blocked | Three Picswiss leads, no approved subject/license. See backlog. |

## Concrete model blocker and dependencies

`src/content/schemas.ts:956` requires `parkId` on every attraction. `src/studio/core/collections.ts` points that relationship to `parks`. `src/pages/parks/[slug]/[attractionSlug].astro` derives routes through an existing published park and skips rides without one. Fair `eventIds`, company roles and histories do not offer a park-free identity. No park record should be invented for Löffelhardt, Rüdiger, Germany/Austria, a depot or an event stop.

The existing manufacturer is `huss-park-attractions` (draft preserved). The parallel model owner subsequently added `huss-booster-original` (parent `huss-booster`), which was re-read during final review. The supported 32-seat / 16-gondola fingerprint resolves to that original generation, without `customConfiguration`. Shared model files remain untouched by this chat. No dependency was created merely for an unappliable attraction. The smallest present action is these research files; any travelling-ride design requires separate scope and consumer review.

## Commons and access / reuse decisions

The opened category https://commons.wikimedia.org/wiki/Category:Booster_(HUSS_Park_Attractions) lists one Kieppi image and three Picswiss files (exact URLs in backlog). Kieppi is excluded from the target. Direct file-page inspection returned cache misses; metadata-page HTTP requests returned 403. A search-index mirror suggests Picswiss BS-55-31 depicts Basel Herbstmesse 2005, by Roland Zumbühl, under CC BY-SA 3.0, but the mirror could not be opened and canonical provenance/subject fit remains unverified. This is a lead, not a license or import approval. No binary downloads, asset paths, imports or image records were created; the coordinator owns them and its reported service 429 was not retried here.

Ride-Index reuse terms were inspected at https://ride-index.de/impressum/ and robots at https://ride-index.de/robots.txt. Robots allows public pages and disallows wp-admin; its copyright terms restrict copying beyond legal exceptions and permit downloads/copies for private noncommercial use. Access permission was not treated as a bulk reuse license. Use here was a single-target discovery/reference check, with no text/photo copying or systematic extraction. Central identity/model/capacity findings were corroborated through municipal, operator, forum and news sources. Search-only Coasterpedia dimensions/dates, mirror images and snippet claims were not accepted as confirmed facts. No Nominatim requests were made.

## Validation

`pnpm check` was requested in the assigned worktree. The first sandboxed attempt failed when Astro could not write `.astro` files (EPERM). A permission-enabled rerun completed Astro diagnostics with 0 errors, 0 warnings and 0 hints; data validation passed for 6,665 entries across 15 collections (exit 0). `git diff --check` passed, and both new ignored report files were reviewed through explicit no-index diffs. No content changes were made by this chat. Final review is limited to these two report files; the worktree contains unrelated concurrent research edits.
