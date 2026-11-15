# Balloon 13 — Flik’s Flyers / Inside Out Emotional Whirlwind

Research checked 2026-11-15. Supported enrichment applied; image import remains blocked.
Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; branch: `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/inside-out-emotional-whirlwind-disney-california-adventure.json` — new complete attraction record, draft false.
- `.oadb-agent/research-notes/wikipedia-balloon-13.md` — unresolved image-download follow-up (ignored research workspace).
- `.oadb-agent/research-archive/wikipedia-installations/balloon-13-report.md` — this report (ignored research workspace).

No assets, images, shared models, park records, organizations, taxonomy or schemas changed. No staging, commits, merges or cleanup performed. Other chats’ concurrent changes were preserved.

## Coverage and evidence

| Lane | Outcome |
| --- | --- |
| Identity and current status | Applied one park-scoped attraction spanning both names, currently operating. Reuses park `q1229098` without altering its draft flag. Official Disney Parks listing checked; March 2026 accessibility guide corroborates continued inclusion. |
| Park area | Pixar Pier, former Maliboomer site, described in text. No existing Pixar Pier region record; no shared dependency created. |
| Opening and history | Applied October 7, 2002 opening as Flik’s Flyers; September 4, 2018 last operating day; relocation/retheme described in history; June 27, 2019 limited previews distinguished from June 28 official opening. |
| Manufacturer | Applied existing `zamperla` organization, supported by Yesterland, Coasterpedia and independent Laughing Place IAAPA 2024 reporting. |
| Model classification | Conflicting. Yesterland calls it Samba Balloon; Coasterpedia and discovery list call it Balloon Race. Current manufacturer Samba Balloon catalog is insufficient to resolve installation identity. `rideModel: unknown`; no forced variant or custom flag, no missing model dependency. Both families exist locally. |
| Specifications | Applied eight vehicles from Disney. Retained three-minute experience including load/unload and shared lap belt in notes. Did not conflate it with 90-second historical ride time or infer catalog dimensions/speed. Seats per gondola, hourly throughput, installation height and speed not adequately corroborated. Coasterpedia’s 32-rider claim explicitly retained as unapplied in its source description. |
| Access | Official Any Height noted in description; no numeric zero because schema requires positive restriction values. |
| Other manufacturer roles | Contemporary reporting identifies Imagineering/Pixar participation; no matching specific organization records, so no invented shared organizations or misattribution to parent Disney. |
| Official links | Stored as sources because attraction schema has no website field. |
| Commons | Candidate metadata and original checksum verified, but subsequent HTTP 429 blocks visual inspection/import. No image imported. Backlog identifies candidate and exact next step. |

## Principal sources

- https://disneyparks.disney.go.com/au/disneyland/attractions/inside-out-emotional-whirlwind/ — official current visitor listing, location, any-height access.
- https://d23.com/a-to-z/inside-out-emotional-whirlwind/ — official opening June 28, 2019, eight vehicles and former Maliboomer site.
- https://d23.com/a-to-z/fliks-fun-fair/ — original October 7, 2002 opening.
- https://www.yesterland.com/fliksflyers.html — historical configuration, Zamperla/Samba Balloon attribution, closure and reuse.
- https://www.laughingplace.com/w/articles/2019/06/28/video-disney-california-adventure-hosts-inside-out-emotional-whirlwind-holds-opening-ceremony-2/ — contemporary opening ceremony, June 27 soft opening and relocation/retheme.
- https://wdwnt.com/2018/09/farewell-a-bugs-land-our-video-tribute/ — contemporary final operating day September 4, 2018.
- https://www.laughingplace.com/w/parks/photos-and-videos-iaapa-2024/ — independent manufacturer attribution.
- https://coasterpedia.net/wiki/Inside_Out_Emotional_Whirlwind — conflicting Balloon Race classification; secondary capacity claim not applied.
- https://cdn1.parksmedia.wdprapps.disney.com/vision-dam/digital/parks-platform/parks-standard-assets/disneyland/guest-services/accessibilities/Sensory_Experience_Details_3.16.26_v2.pdf — official March 2026 guide, pages 3 and 25. Web retrieval succeeded with the published query string appended; clean source URL retained.

## Language and fallback coverage

Discovery: https://en.wikipedia.org/wiki/Balloon_Race_(ride). English attraction redirect leads to https://en.wikipedia.org/wiki/Pixar_Pier; former attraction is covered at https://en.wikipedia.org/wiki/A_Bug%27s_Land. Inspected available French https://fr.wikipedia.org/wiki/Flik%27s_Flyers and Dutch https://nl.wikipedia.org/wiki/Flik%27s_Flyers articles through Wikimedia parse APIs after web fetch failures. Their interlanguage links expose English/French/Dutch, not an Italian/German attraction article. Read Japanese Pixar Pier translation https://ja.wikipedia.org/wiki/ピクサー・ピア through the API. These add no stronger manufacturer evidence. French September 5 closure can mean the first closed day after September 4; Dutch September 15 conflicts with contemporary evidence and was rejected. English historical six riders versus Dutch four riders underscores why no historical seat count is applied.

Targeted Italian/manufacturer-home-language searches included Flik’s Flyers / Emotional Whirlwind with Zamperla, Parksmania and TheParks; no installation-specific manufacturer proof surfaced. Opened https://www.zamperla.com/product/samba-balloon8; it describes the product, not this installation. Dutch Parkplanet offered a refurbishment-at-Zamperla lead (https://parkplanet.nl/2018/09/disney-california-adventure-bugs-land/) but full-page access failed, so the factory-return claim was not applied. US enthusiast fallbacks Yesterland, Laughing Place and WDW News Today supplied independent historical evidence.

## Image provenance / selection

https://commons.wikimedia.org/wiki/File:Inside_Out_Emotional_Whirlwind_in_motion.jpg — described as current-theme ride in motion, Jeremy Thompson, June 10, 2021, CC BY 2.0, 2736 × 1824, 2,505,432 bytes; SHA-1 `636a397be2d8042139e99ab85cb87a9131968226`. Repository inspection and connected OADB Research Tools inspection both verified metadata/bytes; later local downloads returned 429. Actual image visual inspection remained blocked, so import was correctly withheld. File-page source and license were read. No asset path exists.

Also searched historical name in Commons; located https://commons.wikimedia.org/wiki/File:Flik%27s_Flyers.JPG and https://commons.wikimedia.org/wiki/File:Flik%27s_Flyers_DCA.jpg. The current-theme sign photograph https://commons.wikimedia.org/wiki/File:Inside_Out_Emotional_Whirlwind_1.jpg was not selected over the fuller ride view.

## Access / reuse decisions

This was a single-attraction factual investigation, not systematic database extraction. Wikipedia and Coasterpedia were discovery/corroboration sources; original prose and images were not copied. No restricted database extraction, Nominatim requests or Google Maps data used. Commons import was withheld despite eligible license until actual-image inspection is possible.

## Validation and review

`pnpm check` passed after the content write: Astro checked 115 files with zero errors/warnings/hints; data validation passed for 6,642 entries across 15 collections. Existing empty contributors-directory glob notice only. Reviewed the complete new-file diff for identity, evidence, chronological history and resolved references. Shared worktree status changed concurrently as other chats worked; only the three paths listed above belong to this assignment.

Remaining limitation: image import blocked. Model conflict and unsupported specifications are explicitly documented in the record/report; no arbitrary factual selection was made. A manufacturer installation sheet would resolve the family conflict if later available.

## Coordinated Commons retry

2026-11-15: visually verified the 2021 photograph of the moving Inside Out gondolas. Imported https://commons.wikimedia.org/wiki/File:Inside_Out_Emotional_Whirlwind_in_motion.jpg as image 8f509cf4-90b9-4b09-ba2c-5d1e05279cca (Jeremy Thompson, CC BY 2.0). Added src/content/images/8f509cf4-90b9-4b09-ba2c-5d1e05279cca.json and public/uploads/8f509cf4-90b9-4b09-ba2c-5d1e05279cca.jpg, and linked the attraction. Importer verified original checksum and license; prior image-access blocker resolved.
