# Big Easy Balloons — enrichment report

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/big-easy-balloons-six-flags-great-america.json` — new published ride record.
- `.oadb-agent/research-notes/wikipedia-balloon-11.md` — unresolved follow-ups only.
- `.oadb-agent/research-archive/wikipedia-installations/balloon-11-report.md` — this report.

No image record or asset was written. Research directories are ignored by Git and remain local unless the coordinator explicitly includes them. Nothing staged or committed.

## Coverage and applied facts

| Lane | Outcome | Evidence / decision |
| --- | --- | --- |
| Identity and park | applied | New park-scoped immutable ID; existing park `q611275` reused. Big Easy Balloons is distinct from this park's Up, Up & Away. |
| Current status | applied | Operating inventory supported by the live official attraction page and 2026 accessibility guide. This is lifecycle status, not a claim that the ride is open every day. |
| District | applied as description | Mardi Gras confirmed by Six Flags. No existing matching park region was found; no shared region created. |
| Opening | applied | 2004, official attraction page and park timeline. Exact May 14 lead remains unapplied. |
| Closure / relocation / modification / former names | notFound | Official history, local enthusiast overview and historical search found no adequately supported ride-specific change after opening. No closure or relocation invented. |
| Manufacturer | applied | Zamperla, explicitly named by Six Flags; existing organization reused. |
| Model | model family applied | Existing `zamperla-balloon-race`, using discovery identification plus official manufacturer and visually inspected suspended-basket fingerprint. Twelve-balloon variant lacks independent confirmation; no custom flag. Shared model records not edited. |
| Capacity | applied in part | Four riders per basket, official ride page. Twelve vehicles / 48 total remain leads only. |
| Height restriction | applied | 48 inches alone = 121.92 cm, rounded to 122 in integer field `minUnaccompanied`. Shorter guests may ride with a Supervising Companion. Current guide, printed pages 22–23, PDF page 12, visually checked. |
| Dimensions, speed, throughput, duration | notFound | No adequately supported installation-specific figures. Official zero-second duration is plainly unusable; travel-guide approximate speed/duration not corroborated. No catalog maxima copied. |
| Official links | applied | Official ride URL and official history / current guide retained in sources; attraction schema has no dedicated website field. |
| Commons | eligible candidate found; import blocked | File page and thumbnail visually inspected; importer and read-only connector verified original. Subsequent local original fetch/import HTTP 429, no partial files written. |

## Evidence and search coverage

Applied primary sources:

- https://www.sixflags.com/greatamerica/attractions/big-easy-balloons — current identity, manufacturer, introduction year, location, four-person basket, ride motion.
- https://www.sixflags.com/blog/Six-Flags-Great-America-Timeline — 2004 Mardi Gras addition.
- https://www.sixflags.com/greatamerica/accessibility → https://qr1.be/EIIB → https://media.qrtiger.com/files/2026/09/sfgam-26-0027-guest-accessibility-guide.pdf — current 2026 guide. PDF downloaded read-only and relevant full spread rendered/inspected; confirms solo height versus accompanied riding.

Discovery / independent / language paths:

- https://en.wikipedia.org/wiki/Balloon_Race_(ride) — assigned discovery; 12-balloon claim lacks inline installation evidence.
- https://fr.wikipedia.org/wiki/Balloon_Race and https://fr.wikipedia.org/wiki/Six_Flags_Great_America — corroborating leads for family/manufacturer/year; no superior installation specifications.
- https://de.wikipedia.org/wiki/Samba_Balloon — linked German equivalent distinguishes larger Balloon Race from Samba; not installation-specific.
- https://nl.wikipedia.org/wiki/Luchtballonnencarrousel — linked Dutch equivalent, generic information only; generic balloon-count statement not applied.
- https://it.wikipedia.org/wiki/Six_Flags_Great_America and https://de.wikipedia.org/wiki/Six_Flags_Great_America — available park translations checked. Italian-name/manufacturer queries did not reveal a stronger primary installation source. The Balloon Race language links offer English, French, German, Dutch and Indonesian; no Italian counterpart is linked.
- https://sfgamworld.com/rides/ride.php?recordID=30 — local enthusiast overview reports May 14, 2004 and Balloon Race. Used as discovery only because of restrictive reuse notice. https://sfgamworld.com/forum/viewtopic.php?p=28097 is a contemporary opening lead, but live access requires login; search snippets not treated as verified reports.
- https://coasterpedia.net/wiki/Big_Easy_Balloons — search-only discovery of 48 capacity, not imported or systematically extracted.
- Queries for exact ride name with 2004, May, twelve/12, Zamperla, Italian, Commons and local enthusiast history; current manufacturer search did not supply installation-specific specifications.

## Commons decision

https://commons.wikimedia.org/wiki/File:Big_Easy_Balloons_Great_America.jpg

Photo dated 2022-04-23, file-page author Harobouri, own work, CC BY-SA 4.0. Actual 1280px Commons thumbnail visually inspected: clear outdoor balloon-basket installation with matching Mardi Gras colors and adjacent park rides; suitable primary image. The far-side baskets are occluded enough that an exact vehicle count was not asserted. Initial local importer preview and OADB Research Tools read-only inspection verified original JPEG, 4032 × 3024, 2,911,674 bytes, SHA-1 `bb595e29eb04b0bd525b0dca6c27fa111e86ce1b`. Later downloads and `--apply` failed with HTTP 429. No resulting asset path. Retry is recorded in active notes. No non-Commons photographs imported.

## Access / reuse decisions

No systematic extraction of third-party databases. Wikipedia and Commons were consulted as open references; Commons original reuse was independently checked by the repository importer and connected inspector. SFGAmWorld footer prohibits reuse of content/images; its overview was a discovery lead, not a source of imported unique values or prose. Forum access was not bypassed. Coasterpedia and commercial travel/database results were discovery only. Official source facts were paraphrased narrowly; no media from Six Flags imported. No Nominatim requests.

## Checks and limitations

Re-read the target namespace, shared dependencies and status immediately before writing. Preserved existing park draft flag and all shared files. Reviewed the complete new attraction diff and backlog.

`pnpm check` passed after the content write: Astro 115 files, 0 errors, 0 warnings, 0 hints; data validation passed, 6643 entries across 15 collections. There was a separate empty-contributors glob notice. An earlier unprivileged run failed on generated-cache permissions because the requested worktree is outside the chat writable root; rerunning with approved worktree access succeeded.

The supported subset is applied. Three explicit follow-ups remain: original image import rate limit, independent confirmation of 12 balloons / 48 total, and corroboration of May 14 opening precision. No missing shared dependency blocks the record: `zamperla`, `zamperla-balloon-race`, and optional future `zamperla-balloon-race-12` already exist. Coordinator owns staging, commits and cleanup.

## Coordinated Commons retry

2026-11-15: imported verified original from https://commons.wikimedia.org/wiki/File:Big_Easy_Balloons_Great_America.jpg after cooldown. 2022 view of Big Easy Balloons, visually verified by the installation researcher. Image ID `abbda23a-0f4c-408e-8d63-8bd99caab001`, record `src/content/images/abbda23a-0f4c-408e-8d63-8bd99caab001.json`, asset `public/uploads/abbda23a-0f4c-408e-8d63-8bd99caab001.jpg`; linked to the attraction. Importer reverified creator, supported license and SHA-1. Earlier rate-limit limitation is resolved.
