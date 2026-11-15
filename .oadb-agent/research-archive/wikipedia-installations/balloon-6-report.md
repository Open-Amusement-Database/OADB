# Balloon Race at Knott's Berry Farm — enrichment report

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, existing branch `codex/wikipedia-ride-installations`.

Supported enrichment applied; model/reference completion and Commons import remain blocked as detailed below. All requested research lanes were investigated. No staging, commits, merging, branch changes, cleanup, schema changes, Nominatim requests, or unrelated organization/model/taxonomy edits were performed. A coordinator-authorized follow-up added the missing Morgan organization dependency and linked the attraction.

## Exact changed paths

1. `src/content/attractions/balloon-race-knotts-berry-farm.json` — new current-installation record, ID and slug `balloon-race-knotts-berry-farm`, `draft: false`.
2. `.oadb-agent/research-notes/wikipedia-balloon-6.md` — unresolved findings and concrete next steps.
3. `.oadb-agent/research-archive/wikipedia-installations/balloon-6-report.md` — this report.
4. `src/content/organizations/d-h-morgan-manufacturing.json` — new supported manufacturer identity, stable ID `d-h-morgan-manufacturing`, `draft: false`.

The `.oadb-agent` paths are ignored by Git; the coordinator must use force-add if they are intended for the commit. No image JSON or binary was written. Other workers' concurrent files were preserved. Existing park `src/content/parks/knotts-berry-farm-q1207585.json` was reused without changing its `draft: true` flag. The existing `src/content/attractions/balloon-race-q125021979.json` belongs to Plopsaland and was not changed.

## Coverage and evidence

| Lane | Outcome | Applied value / limitation |
| --- | --- | --- |
| Park-scoped identity | applied | New Knott's current-installation record, park ID `q1207585`; no matching existing Knott's ride record. |
| Current name | applied | Balloon Race, official live attraction page. |
| Historical name | applied | Flying Ace Balloon Race in description, corroborated by park-authored historical assistance-guide text; change dates withheld. |
| Current status | applied | `operating`: official page's delivered page data has status `open`, checked 2026-11-15. |
| Type, environment, location | applied | Outdoor rotating/elevating ride in Camp Snoopy; official text/photo and guide. No existing Camp Snoopy region ID was available, so the area is recorded in prose rather than creating an out-of-scope shared dependency. |
| Current installation opening | applied | Year 1992, from Robert Niles's independent on-site 2024 Theme Park Insider report; day/month not found. Primary manufacturer-client-list corroboration remains an outstanding lead, clearly distinguished in notes. |
| Original 1983 attraction | applied as predecessor context | Former employee account identifies Balloon Race as original; official historical timeline confirms Camp Snoopy opened July 1, 1983. Does not assign 1983 as the current unit's opening. No separate predecessor record created without adequate primary machinery/replacement evidence. |
| Closure / relocation | notFound | No permanent closure or relocation established for current ride. Live official status is open. No invented lifecycle events. |
| Replacement, modifications, renaming dates | blocked | Secondary discovery claims original Bradley & Kaye unit through 1991, 2009 rename, 2014 envelope changes. Actual primary park archives needed before exact transitions are applied. Current Peanuts theme is independently official; 2013 Commons image shows earlier striped envelopes. |
| Manufacturer | applied | `manufacturerIds: ["d-h-morgan-manufacturing"]`. Theme Park Insider explicitly attributes the installation to Morgan; the separate organization identity and US country are corroborated by the official Chance Rides successor history. |
| Model classification | unresolved | Candidate Morgan Balloon Flight, not a substantiated Zamperla Balloon Race/Samba Balloon. Exact product designation lacks primary corroboration and the dependency is absent. `rideModel: "unknown"`, no custom flag. |
| Height restriction | applied | `minUnaccompanied: 91` cm; exact primary threshold is 36 in = 91.44 cm, rounded for integer schema and documented in source description. No absolute minimum invented. |
| Capacity and riding policy | applied / conflicting | Park guide's one-adult-per-balloon policy recorded. 16 versus 32 total riders in discovery sources unresolved, so vehicle/seating/total throughput numbers omitted. |
| Technical specifications | notFound | No installation-specific height, speed, footprint, cycle duration, or hourly capacity established after official attraction/guide, manufacturer/client-list leads, English historical reporting, and secondary discovery checks. Catalog maxima from other manufacturers/variants were not copied. Targeted successor/manufacturer searches did not independently establish the exact Morgan Balloon Flight product designation. Track/drop/inversion metrics are not applicable to this flat ride's represented motion. |
| Other company roles | notFound | No adequately supported designer, builder, supplier, theming contractor or sponsor for this installation found. Park relationship already supplies park context. |
| Official links | applied | Official attraction page, park-authored current accessibility PDF, archived official timeline in `sources`; no unsupported dedicated website field. |
| Wikidata / dedicated Wikipedia | notFound | No installation-specific identifier/page established. Discovery type article is not used as this installation's `wikipedia` value. |
| Commons | verified candidate, import blocked | One exact-category historical candidate, detailed below. |

### Applied source URLs

- https://chancerides.com/about/history/ — official successor history names D. H. Morgan Manufacturing in California and describes Michael Chance acquiring its coaster designs in 2001 and forming Chance Morgan Coasters, Inc. Supports the new separate US company identity. The older official URL https://www.chancerides.com/history/ was also opened and agrees. No exact legal suffix, dissolution date, subsidiary relationship, or current company website was inferred from the asset/design acquisition.

- https://www.sixflags.com/knotts/attractions/balloon-race — official name, current open status in delivered data, Camp Snoopy location, outdoor balloon ride and Peanuts theme.
- https://media.qrtiger.com/files/2026/05/kb-25-0063-guest-accessibility-guide_60.pdf — park-authored accessibility guide, Balloon Race section printed page 20: motion, unaccompanied 36-inch threshold, companion requirement below it, no hand-held infants, one adult per balloon.
- https://www.themeparkinsider.com/flume/202406/10317/ — Robert Niles, “Knott's invites families back to Camp Snoopy,” published 2024-06-27. Current ride identified as a 1992 Morgan ride. Web fetch initially returned 502; direct Node fetch succeeded and the actual article text was inspected. The duplicate at https://theme-park.org/knotts-invites-families-back-to-camp-snoopy/ is the same evidential origin, not an independent second confirmation.
- https://web.archive.org/web/20241127035600/https://www.knotts.com/blog/media-center/2023/knotts-berry-farm-historic-timeline — archive snapshot of official park timeline, read with Node fetch. Supports Camp Snoopy's 1983-07-01 opening; not the current unit's 1992 installation. Original URL now redirects to generic Six Flags blog.
- https://meettheworldinprogressland.blogspot.com/2023/06/camp-snoopy-at-knotts-berry-farm-40th.html — first-person former employee retrospective (2023-06-27), read directly after browser tool's 429, identifies Balloon Race as an original Camp Snoopy attraction. Contemporary employee newsletters are reproduced; the machinery replacement distinction is not addressed by this account.
- https://manualzz.com/doc/26648100/knott-s-berry-farm-attractions-user-guide — mirror of park-authored assistance guide, actual document text opened; “Flying Ace Balloon Race” supports historical alternate name, not a dated rename event.

### Discovery and language checks

Starting source: https://en.wikipedia.org/wiki/Balloon_Race_(ride). Its locations list is not proof of a Zamperla manufacturer/model: the article also discusses Morgan's similar design.

Local-language work used English official operator, archived operator, first-person historical, and independent regional/theme-park reporting. Available major-language translations were opened and checked:

- https://de.wikipedia.org/wiki/Samba_Balloon
- https://fr.wikipedia.org/wiki/Balloon_Race
- https://nl.wikipedia.org/wiki/Luchtballonnencarrousel

None supplied a Knott's-specific corroborating fact. Indonesian is also linked by the English article, but was outside this major-language translation pass. Manufacturer-page discovery at https://en.wikipedia.org/wiki/D._H._Morgan_Manufacturing identifies an offline 1996 manufacturer client/project list as a primary-source lead; that list was not obtained. Secondary Knott's Wiki and Coasterpedia searches exposed history/model/capacity leads, kept in the backlog rather than used as primary proof. Fandom's full page returned 403/402. The California regulator targeted search did not find an installation record; a “permitted rides 2012” result proved to be New Jersey and was rejected as the wrong jurisdiction.

### Access / reuse decisions

No systematic extraction from a third-party ride database was performed. Wikipedia and specialist database snippets were discovery only; factual prose was independently researched using operator material and reporting. Consequently no third-party database bulk-reuse permission was assumed. Commons was used for image provenance under its explicit file license; it was not used to infer manufacturer merely from its category tag.

## Commons inspection and limitation

- File page: https://commons.wikimedia.org/wiki/File:Balloon_Race.JPG
- Creator: METRO96; own work.
- License: CC BY-SA 3.0, https://creativecommons.org/licenses/by-sa/3.0/ . No additional restriction listed in file metadata.
- Taken: 2013-11-17 (metadata), uploaded 2013-11-19.
- Original: JPEG, 4896 × 2752, 6,684,353 bytes, SHA-1 `a9931db2edb1bb4b62317e2cc218a07aadb6e711`.
- Actual 960px image preview inspected: correct Knott's ride, balloon envelopes visible behind coaster supports and vegetation; historical striped decoration, before current Peanuts envelopes. Suitable as a dated historical supplemental image; limited framing for a primary image.
- Category discovery: https://commons.wikimedia.org/wiki/Category:Balloon_Race_(Knott%27s_Berry_Farm) contained this single file. Park and amusement-ride categories and current/former-name searches also checked.
- `pnpm image:commons -- 'https://commons.wikimedia.org/wiki/File:Balloon_Race.JPG'` initially succeeded, as did the read-only OADB Research Tools inspection. CLI import checks the existing repository for URL/SHA-1 reuse; no matching local image was returned.
- Later original download attempts and two authorized `--apply` attempts returned HTTP 429. No repository image record/asset exists from this task, and no `imageIds` or `primaryImageId` was added. Retry/import/link procedure is in the unresolved notes. Preview UUID was not used as a persistent ID.

## Validation and diff review

- Initial sandboxed `pnpm check` stopped on EPERM while writing generated `.astro` files, not on content errors. Re-ran with approved write access for the assigned worktree after final attraction changes.
- Final `pnpm check`: **PASS**, exit 0. Astro: 115 files, **0 errors, 0 warnings, 0 hints**. Data validation: **6643 entries across 15 collections** at check time. Loader informational warning about empty contributors directory remains unrelated.
- Inspected complete new-file diff using `git diff --no-index -- /dev/null src/content/attractions/balloon-race-knotts-berry-farm.json`; checked identity, scope, reference integrity, draft preservation, dates, height conversion, and source descriptions.
- Only the specifically reassigned Morgan organization dependency was created. Existing Chance Rides and all other organizations, other attractions, park record, schemas and image assets were left unchanged. Concurrent workers' files visible in status were left alone.

The coordinator can commit the supported attraction and manufacturer records now; exact model linking and photo import require the documented follow-ups. Stable manufacturer ID for other workers: `d-h-morgan-manufacturing`. Structural validation does not resolve historical or capacity uncertainty.

## Coordinator review follow-up

- Created and linked `d-h-morgan-manufacturing`, supported by official Chance Rides history. Kept the identity separate from Chance Rides/Chance Morgan because the source describes acquisition of designs and creation of a successor, not continuity of the same legal entity. No dates or parent relationship were added without matching evidence.
- Did not create a Morgan Balloon Flight model: specialist indexes establish a lead, but independent manufacturer/successor support for that exact family name remains absent.
- Removed website-data/schema implementation wording from public source descriptions, and simplified the opening history to the actual event. The 36-inch conversion is still recorded naturally as approximately 91 cm; exact arithmetic remains in this research report.
- Preserved the verified Commons candidate for coordinated retry; made no further image download attempts.
- Follow-up validation result is recorded below.
- Follow-up `pnpm check`: **PASS**, exit 0; Astro checked 115 files with **0 errors, 0 warnings, 0 hints**; data validation passed for **6662 entries across 15 collections** at check time. Inspected the entire new organization and attraction follow-up diffs; `git diff --check` passed. No files staged or committed.

## Coordinated Commons retry

2026-11-15: imported verified original from https://commons.wikimedia.org/wiki/File:Balloon_Race.JPG after cooldown. Historical 2013 view with striped balloon envelopes, visually verified by the installation researcher. Image ID `9d697f8b-f418-421a-bd69-e1a1238b637a`, record `src/content/images/9d697f8b-f418-421a-bd69-e1a1238b637a.json`, asset `public/uploads/9d697f8b-f418-421a-bd69-e1a1238b637a.jpg`; linked to the attraction. Importer reverified creator, supported license and SHA-1. Earlier rate-limit limitation is resolved.
