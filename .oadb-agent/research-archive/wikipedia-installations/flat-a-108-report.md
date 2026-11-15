# flat-a-108 — Freddie the Fish / Arnolds Park

Checked 15 November 2026. Worked exclusively in the assigned wikipedia-ride-installations checkout, branch codex/wikipedia-ride-installations. No staging or commits. Pre-existing/concurrent changes preserved.

## Exact changed paths

- src/content/attractions/freddie-the-fish-arnolds-park.json (new)
- src/content/rideModels/eyerly-bulgy-the-whale.json (new shared family; explicitly assigned ownership)
- src/content/organizations/eyerly-aircraft-company.json (new minimal manufacturer; explicitly assigned ownership)
- .oadb-agent/research-notes/wikipedia-flat-a-108.md (unresolved work only)
- .oadb-agent/research-archive/wikipedia-installations/flat-a-108-report.md (this report)

Existing park ID q110419376 reused; park remains draft true and untouched. New records draft false. Searches found no existing Eyerly/Bulgy/Freddie equivalents. No shared images, other manufacturers, other models, parks, schemas or taxonomy changed.

## Findings and evidence

| Lane | Outcome |
| --- | --- |
| Identity / park | Applied: Freddie the Fish at Arnolds Park, Iowa; official dedicated page and current inventory. |
| Current status | Applied operating: https://arnoldspark.com/the-rides/ includes it among the current rides; this is lifecycle status, not an assertion of November daily operation. |
| Official links | Applied as sources: https://arnoldspark.com/project/freddie-the-fish/ and https://arnoldspark.com/guest-information/. The schema has no attraction website field. |
| Manufacturer / family | Applied family eyerly-bulgy-the-whale, manufacturer eyerly-aircraft-company. https://en.wikipedia.org/wiki/Bulgy_the_Whale explicitly maps the installation. The official park photograph corroborates fish-shaped cars on radial arms outdoors. The product-manufacturer connection is independently established by the contemporary Oregon Statesman and Lagoon History Project, rather than assuming every ride named after a whale is Eyerly. No exact variant or customConfiguration claimed. Installation maker’s plate remains unavailable. |
| Shared manufacturer | Minimal identity and Salem, Oregon headquarters from https://oregonnews.uoregon.edu/lccn/sn85042470/1963-06-10/ed-1/seq-5/ (Eyerly Aircraft’s New Carnival Ride Popular, 10 June 1963, p. 5). The contemporary report quotes Eyerly on shipping Bulgy the Whale to Seattle. No founding/dissolution dates copied from inconsistent summaries. |
| Shared model history | https://lagoonhistory.com/project/attractions/bulgy-the-whale/ attributes design to Johnny Waters in 1948 and identifies Eyerly as manufacturer. Read full page via direct HTTP after browser timeouts. Design date is not treated as first manufacture. No Lagoon installation history copied into Freddie’s record. |
| Opening / history | NotFound adequately corroborated dates. Wikipedia park article claims 1952 without inline evidence; Coasterpedia only 1999 or earlier. Current park page gives no date. No supported closure, relocation, rename or modification event. Backlog retained. |
| Height | Conflicting, documented fully in record sources: dedicated park page says over 30 inches / under 54; guest information says over 36 / under 54. No numeric height field set. |
| Other specifications | NotFound installation-specific technical sheet or certified count/capacity. Official photograph shows two children in one car, so Lagoon’s single-rider spec and Wikipedia’s implausible 8 riders/hour are not copied. Backlog retained. |
| Commons | NotFound suitable ride image; search and exclusions below. |

## Search coverage / access and reuse

English is the local and manufacturer-home language. Searched official park inventory, dedicated page, restrictions, historic park brochure leads, Eyerly/Bulgy period trade advertisements, local Oregon contemporary newspaper and the Lagoon History Project enthusiast research. The English Wikipedia Bulgy, manufacturer and park pages expose no language translations. Also checked the available French and Dutch Lee Eyerly articles: https://fr.wikipedia.org/wiki/Lee_Eyerly and https://nl.wikipedia.org/wiki/Lee_Eyerly; neither adds Freddie installation evidence.

Coasterpedia was a targeted discovery cross-check, not a systematic extraction; its individually opened Freddie page carries CC BY-SA but does not supply a precise opening or current manufacturer in the fetched revision. Search-index model/park results include additional claims and a Time93 photograph, but were not used as sole applied evidence. No restricted ride database extraction, Nominatim calls or broad data scraping. Period Billboard PDFs returned 403 through the browser and the attempted direct 1951 PDF fetch failed; indexed ad text was discovery only and is not cited as an inspected primary source. Direct public park HTML and image retrieval succeeded after browser 429; image was temporarily inspected outside the repository, not imported or redistributed.

## Commons search and image handoff

Searched Commons for Freddie the Fish, Arnolds Park + fish, and Bulgy the Whale, and inspected https://commons.wikimedia.org/wiki/Category:Arnolds_Park,_Iowa. No Freddie-specific Commons File candidate found. No image inspection-service call or import needed.

- https://commons.wikimedia.org/wiki/File:Arnolds-Park-From-Lake.jpg — park panorama; metadata identifies own work by MisterE727, 16 July 2024, CC0. Not a Freddie portrait; not selected for this ride. Coordinator may assess separately for the park if desired.
- https://commons.wikimedia.org/wiki/File:Bulgy_the_Whale_-_panoramio.jpg — found in the Wisconsin amusement-rides category, not this Iowa ride; rejected for subject mismatch. File page was unavailable; licensing not verified.
- Coasterpedia’s indexed File:Freddie the Fish (Arnolds Park) 2024 01.jpg credits Time93, 26 July 2024. This is not an established Commons file and was not imported or treated as a Commons candidate.
- Official research photograph: https://arnoldspark.com/wp-content/uploads/2019/08/FreddieTheFish.jpg; visually inspected only. No free license established.

## Validation

pnpm check passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed with 6,764 entries across 15 collections. Content sync emitted the existing empty contributors-directory notice. git diff --check passed. Reviewed all three new JSON files with git diff --no-index against /dev/null for identity, immutable references, scope and evidence. Research notes/report were read and reconciled against the records. Both Markdown paths are ignored by Git; the coordinator must explicitly force-add them if they should be committed. Nothing staged or committed.
