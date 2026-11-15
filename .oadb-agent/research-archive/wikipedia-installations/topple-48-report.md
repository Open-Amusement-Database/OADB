# Topple 48 — Adventure Jungle at Mysterious Island

Checked 15 November 2026. Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; branch `codex/wikipedia-ride-installations`. Full attraction enrichment plus necessary park dependency. Existing concurrent changes preserved; no staging or commits.

## Exact changed files

- `src/content/attractions/adventure-jungle-mysterious-island.json` — new published record; display name Tempest's Fury, Chinese name and Adventure Jungle index alias in description; defunct; existing HUSS organization and Topple Tower model; 40 seats; January 2006 service entry; December 2010 enforced temporary shutdown.
- `src/content/parks/mysterious-island-zhuhai.json` — new published park dependency with 2026 official operating evidence, Chinese address, Guangdong OSM hierarchy and timezone.
- `src/lib/entity-display.ts` — single `CN: 4` mapping required by the skill for the first published mainland Chinese park (98 pre-existing CN parks were drafts). Existing consumers inspected: subdivision display uses this table. No new field, abstraction, or mandatory invariant.
- `src/lib/entity-display.test.ts` — focused province grouping regression test with country, province and city levels.
- `.oadb-agent/research-notes/wikipedia-topple-48.md` — unresolved backlog.
- `.oadb-agent/research-archive/wikipedia-installations/topple-48-report.md` — this report.

## Evidence and decisions

1. https://www.gdase.com/uploadfiles/2017/04/201704060925182518.pdf — Guangdong Association of Special Equipment-hosted publication, printed page 54 / PDF page 56. Browser fetch timed out; the original was retrieved through HTTPS and the scanned page rendered and visually read. It reproduces a Guangdong special-equipment inspector training case: German HUSS ride 惊涛骇浪 entered service in January 2006; faults first noticed in 2007; inspectors ordered immediate cessation on 16 December 2010; April 8, 2011 assessment required defects to be eliminated and inspection passed before use. This is stronger than unsourced Wikipedia opening years. No date candidates added for claims superseded by the primary-derived inspection history. Shutdown is marked temporary because the order was conditional; it is not silently equated with permanent removal.
2. https://onride.de/viewtopic.php?p=196568 — German enthusiast installation discussion identifies Tempest's Fury / Jingtao-hailang and February 2006 photographs. Corroborates identity; its 2005 date is not accepted as service entry.
3. https://www.weather.com.cn/trip/jqpd/05/368127.shtml — China Weather, 12 May 2008, identifies the bird-headed rotating/rocking ride under its Chinese name. Promotional wave height and motion duration not treated as precise structural/operating specifications.
4. https://auto.sina.com.cn/news/2006-11-02/1047226773.shtml — Yangcheng Evening News itinerary on Sina, 2 November 2006. Direct HTTP retrieval with GB18030 decoding verified placement in 冒险丛林. Adventure Jungle is the area name in this Chinese source; no unsupported rename event created.
5. https://coasterpedia.net/wiki/Adventure_Jungle — manually opened single entry; July 2026 revision says defunct, closed in 2022 or earlier, 40 per cycle. Broad closed status is consistent with documented shutdown; exact closure/removal remains unresolved. No coordinates copied. Its 2007 opening is rejected. Page publishes CC BY-SA terms; only individually researched factual claims used, no systematic database extraction.
6. https://www.hussrides.com/en/family-rides/topple-tower/ — primary manufacturer model/40-seat confirmation. Existing family reused; no custom variant inferred and no shared model edits. Catalog height, throughput and passenger limits left off the attraction.
7. https://dzzb.ctg.cn/cms/cmsgongyingshangzj/3c02ccddf043415787f3c03c493760de.html — official CTG notice published March 26, 2026 describes the operating park and its Pingsha/Jinwan/Zhuhai/Guangdong location. Supports park status, not ride operation.
8. https://gdxk.southcn.com/zh/jwqk/zdgcxmzl/content/post_593935.html — Jinwan government description, June 20, 2021, separates the six-area theme park from its resort. Necessary park dependency only, no expanded resort inventory.
9. https://www.openstreetmap.org/relation/911844 — read through https://api.openstreetmap.org/api/0.6/relation/911844.json ; tags name:en=Guangdong, admin_level=4, ISO3166-2=CN-GD. OpenStreetMap contributors, ODbL. https://wiki.openstreetmap.org/wiki/China/Boundaries confirms province level 4. No Nominatim or coordinate inference.

## Wikipedia comparison

All four available language versions of Topple Tower were opened; their language menus expose EN/DE/FR/NL and no Chinese model article. Local Chinese primary/historical sources were searched separately.

- https://en.wikipedia.org/wiki/Topple_Tower — Adventure Jungle 2007/operating. Tang'Or closure 2013; Marineland 2011; Timber Tower 2012; Ørnen 2018; Crazy Crane 2017.
- https://de.wikipedia.org/wiki/Topple_Tower — Chinese prose 2005 versus table 2007. Tang'Or 2012 closure, unsuccessful 2013 repair, 2014 dismantling, 2015 sale; Marineland 2012. These are distinct events, not interchangeable closure dates.
- https://fr.wikipedia.org/wiki/Topple_Tower — China 2007; Tang'Or 2010 closure, unsuccessful 2013 repair, 2014 dismantling and 2015 relocation; Marineland 2011. Crazy Crane opens 2017, which is different from the purported 2015 move.
- https://nl.wikipedia.org/wiki/Topple_Tower — China 2007/open; Tang'Or SBNO 2010–2012, claimed reopening 2013, removal 2014; Marineland SBNO from 2012; Timber Tower removal 2012. Dutch reopening claim conflicts with DE/FR failed-repair wording. Other installations belong to their assigned chats; no edits to them here.

For China, no Wikipedia closure date exists to reconcile. The actual stronger evidence establishes a 2010 shutdown, still enforced in 2011. Neither a final operation date nor removal/relocation date was established; these must remain separate.

## Coverage

| Lane | Outcome |
|---|---|
| Identity and park | Applied; English/Chinese names and area-name confusion documented |
| Present status | Defunct per recent specialist entry; post-shutdown disposition remains unresolved |
| Opening/history | Applied January 2006 service entry and December 2010 conditional shutdown; April 2011 continuation described |
| Removal/relocation/modifications | No removal or relocation established; historic faults documented, no unverified repair/reopening event |
| Manufacturer/model | Confirmed HUSS / existing Topple Tower family |
| Specifications | 40 seats; other installation metrics notFound after manufacturer/local/historical search |
| Official links | Primary HUSS and CTG links retained as sources; historic resort site blocked by DNS, no live ride page found |
| Commons | No suitable subject-specific file found; no imports or shared image edits |
| Dependencies | Necessary park added; shared organization/destination omissions in backlog; no taxonomy needed |

## Validation and review

`pnpm check` passed: Astro 115 files, 0 errors/warnings/hints; data validation 6684 entries across 15 collections. Empty contributors glob warning is unrelated. `pnpm exec vitest run src/lib/entity-display.test.ts` passed all 4 tests. `git diff --check` passed. Reviewed new records and exact source/type/reference choices plus narrow grouping diff. Default sandbox denied worktree writes; explicitly scoped escalated write/check calls succeeded. No schema changes, image imports, staging, commits or worktree cleanup.
