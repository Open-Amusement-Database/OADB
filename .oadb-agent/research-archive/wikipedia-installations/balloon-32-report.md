# Balloon 32 — Nigloland Montgolfières

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed files

- `src/content/attractions/montgolfieres-nigloland.json` — new complete, non-draft attraction; immutable ID and slug `montgolfieres-nigloland`.
- `.oadb-agent/research-notes/wikipedia-balloon-32.md` — unresolved variant and image follow-ups.
- `.oadb-agent/research-archive/wikipedia-installations/balloon-32-report.md` — this report.

No images/assets, shared entities, schemas, staging or commits changed. Existing park `q3341433`, organization `zamperla` and model `zamperla-balloon-race` reused. Shared Balloon Race 12 exists but was deliberately not selected while the count is disputed. No missing required dependency. Village Merveilleux has no existing park-region record; stored in prose within ownership scope. Other chats were actively editing this checkout; their changes were preserved.

## Coverage and evidence

| Lane | Outcome | Applied result / limitation |
|---|---|---|
| Identity | applied | Current French name Le Voyage en Montgolfières; formerly Les Montgolfières. New record needed: no existing Nigloland-scoped balloon ride was present. |
| Park / district | applied | Nigloland, Village Merveilleux, France. Official map provides district. |
| Current status | applied | Operating lifecycle based on current official attraction page and map; no claim of same-day operation. |
| Opening / relocation | applied | Acquired from Parc de la Toison d’Or in Dijon in 1993; opened at Nigloland in 1994. Previous location retained in description and opening history, without inventing a precise transport date. |
| Modification / name | applied | Refurbished and renamed in 2022; reopened 2022-05-27. Refurbishment includes baskets, balloons, machinery, operator booth and queue. Exact rename day not found. |
| Manufacturer | applied | Zamperla, corroborated by French Niglofans and Airtime News and German Parkerlebnis. |
| Model | family applied; variant conflicting | Suspended-basket Balloon Race fingerprint confirmed in park-supplied 2022 photographs and historical Zamperla sheet. Parkerlebnis reports 12 baskets; Airtime News reports 10. Retain parent model without customConfiguration. |
| Capacity / restrictions | applied subset | Four riders per basket (Airtime News); unaccompanied minimum 120 cm (official). No absolute minimum supplied by park. Total capacity and vehicle count unset. |
| Dimensions / cycle / speed / throughput | notFound | No adequate installation-specific values. Parkerlebnis’s up-to-four-metre riding height retained in source description, not converted into structural height. Historical eight-car catalog metrics do not establish this installation’s metrics. |
| Official links | applied | Official attraction and map URLs in sources; schema has no dedicated attraction website field. |
| Commons | blocked / no selected image | Searches of current/former names, Nigloland category and previous park category. No suitable current ride photograph visually verified; no assets imported. Details below. |

Primary identity: https://www.nigloland.fr/attractions-et-spectacles/sensations-fortes/les-montgolfieres and https://www.nigloland.fr/plan-du-parc . Current French heading takes precedence over stale English Montgolfières label.

Local history: https://niglofans.richardcrete.fr/reportages/1993-rachat-du-parc-de-la-toison-dor/ (2020-04-08) explicitly describes the acquisition, manufacturer/model and 1994 opening.

Completed refurbishment: https://www.parkerlebnis.de/nigloland-renovierung-montgolfieres-2022_143287.html (2022-06-06) gives reopening 2022-05-27, twelve baskets and 1994 opening. Park-supplied 2022 photos were visually inspected; they show hanging baskets but not a conclusive full vehicle count.

French corroboration and disagreement: https://airtimenews.org/2022/04/09/nouveautes-2022-9-avril-2022/ (dated 2022-04-09, updated 2025-03-30) gives ten four-seat baskets and details the refurbishment. This discrepancy is preserved explicitly rather than silently selecting the more common count.

Manufacturer catalog: https://s3.amazonaws.com/appforest_uf/f1533049088775x903259628219530000/Field%20Reference%20Manual%20%234%201993.pdf#page=4 . Web PDF retrieval exceeded the tool size limit; the already downloaded local page `/tmp/zamperla-page-4.png` was visually inspected. Sheet dated June 1991 documents suspended baskets, lift/tilt motion and an optional twelve-balloon park version. https://www.zamperla.com/product/samba-balloon8 was checked to distinguish the rider-spinning Samba family; its metrics were not copied.

## Languages and discovery

Opened French discovery https://fr.wikipedia.org/wiki/Balloon_Race and its English, German and Dutch counterparts: https://en.wikipedia.org/wiki/Balloon_Race_(ride), https://de.wikipedia.org/wiki/Samba_Balloon and https://nl.wikipedia.org/wiki/Luchtballonnencarrousel . No Nigloland match in those three translations; their differing scope reinforces the need for independent classification.

Opened Nigloland pages in French, English, German and Dutch: https://fr.wikipedia.org/wiki/Nigloland , https://en.wikipedia.org/wiki/Nigloland , https://de.wikipedia.org/wiki/Nigloland , https://nl.wikipedia.org/wiki/Nigloland . French/English provide renovation/renaming context; German focuses on coasters and Dutch adds no balloon-specific evidence. No Italian translation was linked. Italian-language manufacturer searches did not yield an installation-specific technical source. French enthusiast reporting and German reporting furnished the useful independent evidence. Previous-park history checked at https://fr.wikipedia.org/wiki/Parc_de_la_Toison_d%27or . Its park opening in April 1990 was not assumed to prove an exact opening for this ride.

Pretparken and Coasterpedia search results were discovery only: https://www.pretparken.be/NL/Attractie/1834/les-montgolfieres and https://coasterpedia.net/wiki/Montgolfi%C3%A8res_(Nigloland) . No systematic extraction or database import; their count/capacity/date leads were not adopted without independent evidence. No restricted database data or Nominatim requests used. Narrative articles and official pages were read individually and facts paraphrased.

## Commons provenance and decision

- https://commons.wikimedia.org/wiki/Category:Nigloland — reviewed category inventory (40 files), plus targeted current/former-name searches.
- https://commons.wikimedia.org/wiki/File:Attraction_du_Parc_Nigloland.jpg — generic candidate, described as an attraction and categorized as Sky (ride). Metadata: Domi DUPUY, own work, 2015-08-05, CC BY-SA 4.0, 2576×1932. Read-only connector verified original MIME, bytes and SHA-1. Actual image could not be viewed: local thumbnails returned 403 and `pnpm image:commons` URL inspection returned 429. Subject remains unconfirmed; not imported. The initial title-only CLI invocation was rejected; corrected URL invocation reached the download stage.
- https://commons.wikimedia.org/wiki/File:Nigloland_Dolancourt_(Aube,_France).jpg — park panorama from the big wheel (2011), categorized as a Zierer swing ride; not selected for this balloon ride.
- https://commons.wikimedia.org/wiki/Category:Parc_de_la_Toison_d%27or — historical candidate https://commons.wikimedia.org/wiki/File:Les_montgolfi%C3%A8res.jpg is 239×170 pixels. File-page retrieval failed; low-resolution historical image and provenance remain unverified. No image record/asset path created.

## Validation and review

`pnpm check` passed after granting execution access to the explicitly assigned worktree: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed 6665 entries across 15 collections. Initial sandboxed attempts failed only because generated `.astro` and `node_modules/.astro` files could not be written. The existing empty contributors collection emitted a loader notice.

Reviewed the entire new-record diff using `git diff --no-index -- /dev/null src/content/attractions/montgolfieres-nigloland.json`; `git diff --check` passed. Verified references, source-to-field support, year/day precision and preserved uncertainty. No staging, commit, merge or worktree cleanup performed. Research files are under ignored `.oadb-agent`; coordinator should retain them as research artifacts.
