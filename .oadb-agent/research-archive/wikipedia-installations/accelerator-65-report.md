# Formula Rossa — accelerator-65

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed files

- `src/content/attractions/formula-rossa-q25002.json`
- `.oadb-agent/research-notes/wikipedia-accelerator-65.md`
- `.oadb-agent/research-archive/wikipedia-installations/accelerator-65-report.md`

Existing immutable ID `q25002`, slug, Wikidata Q25002, park `q673656`, and `draft: true` preserved. No shared park, organization, model, taxonomy, image or schema edited. No staging or commits.

## Applied findings and evidence

| Lane | Outcome | Evidence / decision |
| --- | --- | --- |
| Identity and park | Applied | Existing park-scoped Formula Rossa; English and Arabic park pages confirm Racing Zone and Arabic name فورمولا روسا. No Racing Zone record exists, so region remains descriptive rather than a dangling reference. |
| Current status | Applied | Changed operating → sbno. https://www.ferrariworldabudhabi.com/en/park-overview/rides-information and https://www.ferrariworldabudhabi.com/ar/park-overview/rides-information both explicitly say closed for maintenance, without a reopening date. |
| Original opening | Applied | 2010-11-04 from historical Guinness entry https://www.guinnessworldrecords.com/world-records/79301-fastest-roller-coaster-made-from-steel . This source is not used to claim the ride remains the fastest overall. |
| 2024 closure | Applied | January precision from both contemporary reopening reports, rather than copying RCDB’s uncorroborated exact day. |
| 2024 reopening | Conflicting, represented | https://www.themeparkinsider.com/flume/202412/10629/ reports reopening “today” on 2024-12-23; https://www.thenationalnews.com/lifestyle/things-to-do/2024/12/24/formula-rossa-reopens-ferrari-world-abu-dhabi/ says Tuesday (24 December). Both candidates retained. Dutch enthusiast discussion https://forum.pretpark.club/d/3571-hoe-zal-formula-rossa-opnieuw-openen-speculatie-topic/44 also supports 23 December; not a third independent official source. |
| 2026 closure | Applied with limited precision | https://screamscape.com/html/ferrari_world.htm report dated 2026-08-09 says around May 12. Stored 2026-05, retaining the qualified day in the event description; official page confirms continued closure. |
| Manufacturer | Applied | Existing organization `intamin`; official project https://www.intamin.com/project/formula-rosso/ and official videos. |
| Model | Applied, model family | Official https://www.youtube.com/watch?v=zcyefiY1uuI describes Highspeed Accelerator without Inversions. Official https://www.youtube.com/watch?v=CUuR8fo8SMY names Hydraulic Launch Coaster. TPI’s 2024 reopening report corroborates hydraulic Accelerator after refurbishment. Reused the Desert Race chat’s newly created `intamin-accelerator-coaster` family after reading it; no speculative variant/custom flag added. |
| Conversion/rebuild | No verified conversion found | Intamin page navigation currently sits under LSM Launch Coaster, but this is not conversion evidence; its own videos and post-refurbishment report say hydraulic. No replacement manufacturer or LSM conversion asserted. |
| Length, speed, throughput | Applied | Intamin project HTML animated counter attributes `data-end-val` contain 2074 m, 240 km/h, 625 passengers/hour. Web text extraction displays zeroes; direct HTTP retrieval verified actual counter values. Throughput marked claimed. |
| Height | Conflicting, represented | Park English/Arabic pages and Guinness support 52 m. Intamin counter says 45 m; discrepancy explicitly recorded in source description, with park’s 52 m selected. |
| Other specifications | Applied | Park pages: 4.8 g, 140–195 cm, 92-second ride, 4.9-second launch (Arabic page). Official Intamin video: no inversions. Park World firsthand review https://parkworld-online.com/ferrari-world-abu-dhabi/ gives indoor-to-outdoor route, hydraulic launch, water-cooled running gear and four 16-seat trains in 2010. Current train count not assumed; notes identify historical configuration. Ride duration is prose, not a misleading full-cycle time. |
| Official links | Applied | Stored as sources because attraction schema has no website field. https://www.ferrariworldabudhabi.com/en/rides/formula-rossa and https://www.ferrariworldabudhabi.com/ar/rides/formula-rossa . |
| Additional manufacturer/designer roles | Not established at ride-specific level | Park World identifies JRA’s broad park design role; no unsupported ride-specific engineering attribution imported from Wikipedia. |
| Relocation | Not applicable | No evidence of a move; record remains the original park installation. |
| Commons | Metadata inspected; coordinator handoff | Preferred File page below. Visual inspection/import remains blocked/delegated, not claimed complete. |

## Language and source coverage

Opened English, German (manufacturer home-language priority), Arabic, French, Italian, Spanish, Japanese, Dutch and Russian Wikipedia articles. They repeat varying length/speed/acceleration/status figures: Italian 2.2 km, German/English 2074 m, French/Dutch/Japanese about 2070 m; several retain stale operating/fastest claims. These are discovery material, superseded by official park/manufacturer evidence. English article provided historical-source links; German article confirmed search terminology Accelerator Coaster/hydraulischer Abschuss. Arabic official park pages directly corroborated current status and rider specifications. German-language enthusiast search, Dutch Pretpark.club and Screamscape provided fallback context. English-language UAE reporting in The National was opened and compared, including its reopening-date disagreement.

URLs: https://en.wikipedia.org/wiki/Formula_Rossa ; https://de.wikipedia.org/wiki/Formula_Rossa ; https://ar.wikipedia.org/wiki/فورمولا_روسا ; https://fr.wikipedia.org/wiki/Formula_Rossa ; https://it.wikipedia.org/wiki/Formula_Rossa ; https://es.wikipedia.org/wiki/Formula_Rossa ; https://ja.wikipedia.org/wiki/フォーミュラ・ロッサ ; https://nl.wikipedia.org/wiki/Formula_Rossa ; https://ru.wikipedia.org/wiki/Formula_Rossa . Discovery family: https://en.wikipedia.org/wiki/Accelerator_Coaster .

## Access and reuse decisions

No systematic specialist-database extraction. RCDB, Coasterpedia and secondary catalog search results served only as discovery leads, not record sources. No RCDB field copied as authoritative evidence. Facts are supported by directly opened manufacturer/park/Guinness pages and individually reviewed journalistic reports. TPI, Park World and YouTube were retrieved with direct HTTP after browser extraction errors or truncation. Manufacturer brochure fetch timed out; the project page and official videos resolved the required evidence. No Nominatim requests.

## Commons provenance and handoff

Searched https://commons.wikimedia.org/wiki/Category:Formula_Rossa (16 files).

Preferred: https://commons.wikimedia.org/wiki/File:Formula_Rossa_coaster.jpg . Own work by Jazon88, https://commons.wikimedia.org/wiki/User:Jazon88 , CC BY-SA 3.0 https://creativecommons.org/licenses/by-sa/3.0/ . Current original is 4000 × 3000 JPEG, 6,655,336 bytes, SHA-1 `1660ed5c0e3c87fecd0004d3dc87b0930df0a755`. EXIF capture 2011-03-11; original upload 2011-04-15; current revision 2017-11-15 removes a watermark (Hasenläufer). File description and structured depicts identify Formula Rossa. No existing image record matched its title at inspection. Pixel inspection still needed: web image URLs returned no visible media; in-app browser reported unavailable. No assets downloaded or imported by this chat. Coordinator owns final inspection/import/linking, especially while service returns HTTP 429.

Alternate inspected: https://commons.wikimedia.org/wiki/File:Ferrari_World_Rollercoaster_2_(13725746464).jpg — MrT HK, Flickr photo 13725746464, 2013-09-01, CC BY 2.0, 4000 × 2660, 17,515,283 bytes. Flickr license reviewed by FlickreviewR 2 on 2021-07-06. Rejected as the first choice because it exceeds the connected inspector’s 15 MB original limit; no pixel verification performed.

## Validation

`pnpm check` passed: Astro 115 files, 0 errors/warnings/hints; data validation passed for 6709 entries in 15 collections. Only a nonfatal empty-contributors glob notice appeared. Full `git diff --check` passed and the attraction diff was reviewed for immutable identity/draft preservation, scope, evidence and chronology. After linking the shared Accelerator family, a second `pnpm check` also passed: Astro 115 files, 0 errors/warnings/hints; data validation 6717 entries across 15 collections. The final scoped `git diff --check` passed. Entry-count growth reflects concurrent work by other chats. Research files are ignored by default and require the coordinator’s normal explicit inclusion. No unrelated concurrent files intentionally changed.
