# Tranan / Free Fly completion report

Research checked 2026-11-15 on existing codex/wikipedia-ride-installations branch. No staging or commits.

## Exact changed files

- src/content/attractions/tranan-skara-sommarland.json (new)
- src/content/rideModels/s-and-s-free-fly.json (new)
- .oadb-agent/research-notes/wikipedia-free-fly-50.md (new)
- .oadb-agent/research-archive/wikipedia-installations/free-fly-50-report.md (new)

## Applied findings

Tranan was absent. Added park-scoped Q10701240 record using existing park q2800195 and manufacturer s-s-worldwide; no shared dependencies edited or draft flags changed. Added Free Fly model family with no invented standardized variant/custom flag.

Official current status and height restriction: https://www.sommarland.se/attraktioner/tranan. Operating means an extant attraction, not winter daily availability. No park-region dependency needed. No corroborated relocation, permanent closure or major modification found. Opening-weekend restraint incident reported by Sveriges Radio concerned a short vehicle interruption, insufficient for an attraction-wide lifecycle closure.

Opening 2009-05-30: operator announcement https://www.mynewsdesk.com/se/grona_lunds_tivoli/pressreleases/tranan-en-vaerldsunik-berg-och-dalbana-343294 corroborated by https://www.sverigesradio.se/artikel/2873827 (Monday 1 June report of Saturday rides shortly after inauguration). English Wikipedia’s 29 May is documented as weaker; no distinct preview event invented.

Model and specs: https://ocemmarchetti.it/leisure-industry/ identifies S&S Free Fly, 500 m, 40 km/h. https://www.amusementtoday.com/backissues/at_december_2010_web.pdf is printed December 2009 despite filename; page 7 supports 20 m, 2.5 G and eight-seat vehicles in two four-seat units. Current fleet/duration/throughput omitted because conflicting. https://parkworld-online.com/free-fly-opens-in-sweden/ reports late June, 370 m, 40 mph and other contradictory figures; conflict documented rather than adopted. Manufacturer quotations support family identification. Obsolete official https://www.engineeringexcitement.com/rides/coasters/free-fly could not be fetched.

English and Swedish are the only linked Wikipedia editions; both read. Local Swedish official and public-radio evidence prioritized. Manufacturer home language English covered by contemporary trade/manufacturer quotations. Italian enthusiast Parksmania eyewitness report https://www.parksmania.it/en/2009/07/31/sommarland-skara-2009-season/ corroborates four differently themed cars in 2009. Dutch Pretparken and German results were discovery only. No systematic database extraction: RCDB/Coasterpedia snippets were not factual sources. No Nominatim requests. No speculative extra installation added from manufacturer sales hopes.

## Commons handoff and remaining limitations

https://commons.wikimedia.org/wiki/File:Tranan_at_Skara_Sommarland_1.jpg and https://commons.wikimedia.org/wiki/File:Tranan_at_Skara_Sommarland_2.jpg: Margo Akermark, CC BY 2.0, 13 July 2009, 1024×768, 563 KB and 312 KB respectively. File 1 Flickr source https://www.flickr.com/photos/akermark/3751681787; Commons license review 16 December 2012. File-page provenance read, original image retrieval failed. Coordinator owns visual verification, import and linking. No asset path or image record created. Current fleet, cycle and throughput require confirmation as detailed in backlog.

## Validation

pnpm check passed: Astro 115 files, 0 errors/warnings/hints; data validation passed for 6690 entries across 15 collections. Reviewed both new JSON records for identity, scope, relationships and source coverage; git diff --check passed. Initial sandboxed attempt could not write this explicitly assigned worktree; authorized elevated rerun completed successfully. Notes/reports are under the ignored .oadb-agent directory and may require force-add if the coordinator intends to commit them.
