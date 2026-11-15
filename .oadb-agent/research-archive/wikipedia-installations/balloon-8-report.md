# Balloon Race — Santa’s Village East Dundee: enrichment report

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, existing branch `codex/wikipedia-ride-installations`. Full ride enrichment scope; no shared entity edits, schema changes, Nominatim requests, staging, commits, merging or worktree cleanup performed.

## Applied changes and exact paths

1. `src/content/attractions/balloon-race-santas-village-east-dundee.json` — new published ride record, stable park-scoped ID/slug, linked to existing park `q7419125`, manufacturer `zamperla`, and shared model family `zamperla-balloon-race`. Current name/status, outdoor setting, description, 48-inch unaccompanied threshold (122 cm rounded), 2005 closure, 2011 restoration to operating status, 2020 pandemic interruption, and seven evidence references.
2. `.oadb-agent/research-notes/wikipedia-balloon-8.md` — unresolved opening year, configuration/specification, pandemic reopening day, and Commons-image follow-ups.
3. `.oadb-agent/research-archive/wikipedia-installations/balloon-8-report.md` — this coverage and validation report.

The existing park record `src/content/parks/santas-village-amusement-water-park-q7419125.json` was reused unchanged, including its `draft: true` flag. No missing park dependency. The shared model file appeared during concurrent work and resolves successfully; no missing shared dependencies remain. This report and notes are under the repository’s ignored `.oadb-agent` area and may require explicit handling by the coordinator if they should be committed.

## Coverage and evidence

| Lane | Outcome | Evidence / decision |
| --- | --- | --- |
| Public identity and park | applied | Official current ride list and Illinois inventory identify Balloon Race at East Dundee; no pre-existing ride record existed. |
| Current status | applied | Current official ride listing, checked 2026-11-15, presents the ride as part of the operating inventory. This means an operating attraction, not guaranteed operation on the check date. |
| Environment / experience | applied | Official description and visually inspected park photograph show outdoor, suspended balloon baskets on radial arms around a lifting/tilting central structure. |
| Manufacturer | applied | Illinois Department of Labor’s 2022 inventory, PDF page 9, lists ZAMPERLA and serial/equipment identifier BR0209 for this park’s Balloon Race. |
| Model classification | applied: model family | State manufacturer identification plus official photograph compared against Zamperla’s June 1991 Balloon Race sheet, PDF page 4 of its 1993 manual. `zamperla-balloon-race` family used; no custom flag. |
| Exact variant / capacity | unresolved | Wikipedia’s eight balloons and discovery-only Coasterpedia lead of 48 riders cannot both be reconciled using the catalog’s eight-basket/32-passenger specification. Official photograph has occlusion. No exact variant or installation capacity assigned. |
| Initial opening | notFound with lead | Wikipedia gives 1992; official history supports only the broad late-1980s/early-1990s expansion. Exact year withheld pending primary corroboration. |
| 2005 closure / 2011 reopening | applied | Official history identifies 2005 as last original operating season. July 2011 Amusement Today, page 39, explicitly says the original Balloon Race has reopened. The 2011 event is a status change, preserving unknown first-opening year. |
| Pandemic interruption | applied / partial date uncertainty | Daily Herald May 6, 2021 reports 2020 amusement-park closure and Balloon Race scheduled to return May 8. Closure recorded; advance report is insufficient to assert actual reopening day. |
| Renaming / relocation / major modification | notFound | Park history and contemporary 2011 coverage establish original-ride continuity; no substantiated rename, relocation, or dated ride modification found. No inferred transitions added. |
| Rider restrictions | applied | Official park states adult accompaniment below 48 inches; exact original unit retained in description/source. Integer field rounds 121.92 cm to 122 cm. No unsupported accompanied minimum or maximum. |
| Other technical specifications | notFound | No installation-specific height, speed, cycle duration, throughput, total seats, or vehicle count verified. Manufacturer catalog figures are not installation measurements. Track length/drop/inversions are not applicable to the supported non-track ride description. |
| Official links | applied | Current official ride listing stored in sources; attraction schema has no dedicated website field. No attraction-specific Wikipedia page or Wikidata identifier verified. |
| Commons images | notFound | Park and ride-type categories, park ride subcategories, and seven park images reviewed; no suitable still image of this ride found. No image or asset imported. |

## Sources opened and inspected

- https://santasvillagedundee.com/things-to-do/amusement-park-rides/ — name, current inventory, experience, restriction; also downloaded official HTML to identify images.
- https://santasvillagedundee.com/wp-content/uploads/2020/04/svd-balloons-race-02.jpg — visually inspected official ride photograph. Evidence only; not licensed for Commons import.
- https://labor.illinois.gov/content/dam/soi/en/web/idol/rides/documents/data/own-ride-2022.pdf#page=9 — park-scoped manufacturer/serial identity.
- https://s3.amazonaws.com/appforest_uf/f1533049088775x903259628219530000/Field%20Reference%20Manual%20%234%201993.pdf#page=4 — downloaded and rendered page 4 for visual inspection; dated June 1991 original manufacturer sheet. Family fingerprint and distinction between 8- and 12-balloon versions.
- https://santasvillagedundee.com/park-info/park-history/ — broad original opening era and 2005 last operating season.
- https://amusementtoday.com/backissues/at_july_2011_web.pdf#page=39 — web reader rejected large PDF; downloaded successfully and read page 39 with pypdf. Explicit confirmation of original ride reopening in 2011.
- https://www.dailyherald.com/20210506/entertainment/ho-ho-ho-santas-village-in-east-dundee-reopens-this-weekend/ — pandemic closure and announced reopening.

Local language is English: park, state, trade and regional newspaper sources checked. Discovery article https://en.wikipedia.org/wiki/Balloon_Race_(ride) and available German https://de.wikipedia.org/wiki/Samba_Balloon, French https://fr.wikipedia.org/wiki/Balloon_Race, Dutch https://nl.wikipedia.org/wiki/Luchtballonnencarrousel and Indonesian https://id.wikipedia.org/wiki/Balon_ubur-ubur translations opened. These explain model-family differences but add no primary-supported East Dundee specifications. The English park article also offers 1992 only as a lead. No systematic external attraction database extraction performed. Coasterpedia search results were discovery-only and no values were imported from them; no database reuse permission assumed.

## Commons review

Reviewed https://commons.wikimedia.org/wiki/Category:Santa%27s_Village_AZoosment_Park, https://commons.wikimedia.org/wiki/Category:Amusement_rides_at_Santa%27s_Village_AZoosment_Park and https://commons.wikimedia.org/wiki/Category:Balloon_Race_(ride). The park’s ride subcategories cover coasters, Blizzard, Mega Velocity, Snowball Ride and Tilt-A-Whirl, not Balloon Race. Downloaded the seven general park images to temporary files and inspected a contact sheet: `Santa's Village AZoosment Park 2025 1.jpg` through `5.jpg`, `Santa's Village AZoosment Park entrance gate.jpg`, and `Santas Village AZoosment Park (7735931232).jpg`. These show park buildings, grounds, gates and sign, so they were rejected for ride subject fit before license/import work. No eligible candidate needed importer validation. No repository asset path or image ID created. A drone-video search hit was not treated as an eligible still image.

## Checks and diff review

- `pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings, 0 hints; data validation passed for 6,639 entries across 15 collections at that point in concurrent work.
- Initial unprivileged invocation failed solely because this explicitly assigned worktree lies outside the default writable root and Astro could not update `.astro` files. The authorized escalated invocation passed.
- Final `pnpm validate:data` rerun after refining 2011 from a public-opening event to a status restoration passed: 6,639 entries across 15 collections.
- Inspected the new record and notes with `git diff --no-index /dev/null <path>`. Confirmed park identity, no inherited 1992 assertion, no assumed gondola count/capacity, resolved manufacturer/model references, no shared files changed, no licensed image claims, and chronological history.
- Current worktree contains concurrent changes from other researchers; they were preserved. The coordinator should stage only the named ride path and handle the ignored research files intentionally.
