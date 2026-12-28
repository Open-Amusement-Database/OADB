# Exploria (`mandai-exploria`)

## Research checklist

### Park research
- [x] `park` Review park facts, history and related records
- [x] `roster` Reconcile current and former attractions with independent sources
- [x] `images` Review Commons candidates and historical placements
- [x] `publication` Decide publication and document holds
- [x] `backlog` Reconcile outstanding leads and research notes
- [x] `identity` Resolve park identity and duplicates
- [x] `status` Verify operating status
- [x] `disposition` Check for permanent closure or a primarily water park

### Additional checks
- [x] `opening` Reconcile yearbook and public opening dates
- [x] `vr` Verify Explorer VR installation and supplier
- [x] `regions` Verify map, show placements and shop
- [x] `event` Verify the December activation and extension
- [!] `sg-grouping` Check first Singapore publication dependency — blocked: Singapore uses OSM level 5. Park Desk excludes the missing country mapping and regression test in src/lib from assignment commits.

### Rides
- [x] `attractions/mandai-exploria-ants` Ants projection dome
- [x] `attractions/mandai-exploria-arctic-simulator` Arctic simulator
- [x] `attractions/mandai-exploria-awaken-the-wild` Awaken the Wild
- [x] `attractions/mandai-exploria-biopool` Biopool Gamification Experience
- [x] `attractions/mandai-exploria-brighter-together` Brighter Together
- [x] `attractions/mandai-exploria-city-simulator` City simulator
- [x] `attractions/mandai-exploria-coral-reef` Coral Reef
- [x] `attractions/mandai-exploria-cuban-boa` Cuban Boa
- [x] `attractions/mandai-exploria-desert-simulator` Desert simulator
- [x] `attractions/mandai-exploria-glowworms` New Zealand glowworms
- [x] `attractions/mandai-exploria-high-altitude-simulator` High-altitude simulator
- [x] `attractions/mandai-exploria-honey-bees` Honey Bees projection dome
- [x] `attractions/mandai-exploria-hunting-ground` Hunting Ground
- [x] `attractions/mandai-exploria-lights-of-the-deep` Lights of the Deep
- [x] `attractions/mandai-exploria-masters-of-disguise` Masters of Disguise
- [x] `attractions/mandai-exploria-mexican-blind-cave-fish` Mexican Blind Cave Fish
- [x] `attractions/mandai-exploria-microbial-orbs` Microbial orbs
- [x] `attractions/mandai-exploria-microbiomes` Microbiomes
- [x] `attractions/mandai-exploria-monsoon` Monsoon
- [x] `attractions/mandai-exploria-plankton` Plankton projection dome
- [x] `attractions/mandai-exploria-prehistoric-giants` Prehistoric giants and AR windows
- [x] `attractions/mandai-exploria-sounds-of-the-forest` Sounds of the Forest
- [x] `attractions/mandai-exploria-the-giants-show` The Giants Show
- [x] `attractions/mandai-exploria-weird-and-wonderful` Weird and Wonderful
- [x] `attractions/mandai-exploria-wild-explorer-vr-experience` Wild Explorer VR Experience

## Findings

### Scope and publication • checked 27 December 2026

- **Operating, full audit.** [Mandai](https://www.mandai.com/en/exploria.html) sells timed indoor multimedia experiences year-round, including the current event and regular admission from 4 January. Simulated seas and mist are exhibits and effects. The [visitor guide](https://www.mandai.com/en/discover-mandai/discover-your-wild/exploria-guide.html) and [architect](https://rsp.design/rsp-delivers-architectural-works-for-mandai-wildlife-groups-indoor-attractions/) distinguish this building at Mandai Wildlife EAST from the reserve, Singapore Zoo and neighbouring Curiosity Cove. Retained the existing ID, website, destination, country and locality. English and [Chinese](https://www.8world.com/singapore/mandai-wildlife-reserve-exploria-3063461) names, press, records, prior notes, ledgers and receipts yielded no predecessor, duplicate or venue Wikidata match. The Dutch Exploria entries are unrelated. No merges.
- **Keep the park in draft.** Every other SG park in this checkout is in draft. [OSM’s Singapore convention](https://wiki.openstreetmap.org/wiki/Singapore/Boundaries) and the enclosing relations give levels 2, 5, 6 and 7. The planning area and subzone share a name. The two political boundaries for the constituency and council do not supply administrative levels. A bounded Overpass query and the repository polygon test place the point inside [the named building](https://www.openstreetmap.org/way/1368694111). OSM data used under ODbL with attribution, without public Nominatim or extraction from third-party directories. The release dependency is the SG level 5 mapping and test described in [the note](../../../research-notes/mandai-exploria.md). The finish tool excludes src/lib changes. All 25 well-identified children have draft false. The park hold prevents a public park listing.
- **Dates and control.** The opening candidates preserve the yearbook discrepancy. The contemporaneous launch and architect’s public opening account favour 3 March over 10 March. No evidence of a separate later inauguration, rebrand or closure. Checked dated findings against existing history, the event and news. Group control follows the current visitor terms and FY2025/26 report cited in the records. The [historical ownership announcement](https://www.mandai.com/en/about-mandai/media-centre/mr-s-dhanabalan-to-chair-mandai-park-holdings.html) concerns corporate stakes before Exploria existed. [Temasek](https://www.temasek.com.sg/en/news-and-resources/stories/future/our-singapore-dna/letting-animals-be-animals) confirms a portfolio relationship. Neither assigns the park or its equipment to an asset owner. No narrower operating subsidiary, direct or ultimate venue owner, individual asset owners or independent VR concession operator verified. Attendance in the sustainability report p. 62 and [reserve news](https://www.mandai.com/en/about-mandai/media-centre/A-decade-in-the-making-The-Mandai-Wildlife-Reserve-marks-Grand-Opening-as-Singapores-wildlife-and-nature-destination.html) covers the precinct. No separate annual gate or park-specific social accounts established. These optional gaps do not affect identity.

### Inventory and exclusions

The initial inventory returned only the park and event. Reconciled the [live activities directory](https://www.mandai.com/en/see-and-do/all-activities.html), [English map](https://www.mandai.com/content/dam/mandai/exploria/map/exploria-en-map.pdf) (one sheet, PDF modified 2 July 2026), opening records, [preview](https://dejiki.com/2026/02/mandai-exploria-review-photo-tour/), [March walkthrough](https://www.littledayout.com/exploria-indoor-multimedia-mandai-guide-attraction/), [installation coverage](https://www.inavateapac.com/case-studies/article/exploria-mandai-wildlife-reserve-singapore), [announcements](https://www.mandai.com/en/announcements.html) and current event. The six map regions are the hub and five worlds. See the checklist and child sources for each placement.

- **Rides, both unresolved at hardware model level.** Mandai explicitly calls the ascent in The Giants Show a vertical platform ride. E&E installed it. The integral film shares the ride’s identity. Eight minutes measures the whole presentation, with dispatch interval, lift height and capacity unverified. Wild Explorer VR in the shop uses the IMMOTION wildlife programme. The catalogue describes motion seats, with multiple configurations possible. No local seat count, equipment maker or precise model verified. The older UK Immotion Group disposed of the business in 2023, as documented on the new supplier record. No hardware match to the other Mandai sites, Zoomarine or the LEGO VR installations. No evidence of transfers, travelling units, hires, former rides or replacements among current, historic, draft or parkless records. The two separate Mandai installations and both model questions are in the [Singapore backlog](../../../reports/unmatched-rides/singapore.md). Retained unrelated leads.
- **Exhibits and activities.** No ride models apply to the 21 exhibits and two activities. The four environmental rooms use heat, cold, airflow or vibration without documented passenger transport. The three projection domes have distinct subjects. Used descriptive labels for installations without a formal title. The entry wall precedes the hub and VR is inside the public shop, so neither has an enclosing world. The wristband game starts in the hub. Its Hidden Gems, photo points and scoreboard are parts of the game. Counted the cave passages as the layout of World of Darkness. Species, individual screens, quiz prompts and effects inside larger exhibits do not each establish another attraction. Dpt.’s 87 media installations count production components. Preview evidence records presence separately from admission.
- **Programming.** The two regular automated presentations and the special globe show are distinct. [Mandai’s programme](https://www.mandai.com/en/discover-mandai/events/exploria/bts-the-city-arirang-at-mandai-wildlife-reserve.html) and explicit extension supersede the 27 December cutoff still shown in the original terms and [shop copy](https://buy.mandai.com/web-storefront/en/products/exploria-and-arirang-admission). The Exploria portion begins 6 December, two days after the precinct campaign. Current listings establish the offered programme. Kept runs announced pending dated performance evidence. Feel the World and Hidden Stories add music to existing areas. Brighter Together has its own visitor activity. Entrance videos, merchandise and dining promotions do not add installations.
- **Boundary.** The [shops directory](https://www.mandai.com/en/dine-and-shop/shopping-outlets.html) assigns #01-16 to Exploria. [Toy Doctor](https://www.mandai.com/en/see-and-do/toy-doctor.html) shares the building address but uses external mezzanine access. Mandai classifies it and Giant Climbing Wall under the public EAST district. Excluded these, adjacent dining, other parks and map utility symbols.

### Commons

Desk leads available at review returned empty or busy. Direct text and geosearch also encountered service errors. Checked English and Chinese title prefixes, installation names, indexed Commons results, the Exploria category and all 39 entries of [Mandai Wildlife Reserve](https://commons.wikimedia.org/wiki/Category:Mandai_Wildlife_Reserve). Exploria Stadium is in Florida. Reviewed file descriptions, dates, licensing and actual thumbnails of LN9267’s six general reserve views ([1](https://commons.wikimedia.org/wiki/File:Madai_Wildlife_Reserve_02-12-2024.jpg), [2](https://commons.wikimedia.org/wiki/File:Madai_Wildlife_Reserve_02-12-2024%282%29.jpg), [3](https://commons.wikimedia.org/wiki/File:Madai_Wildlife_Reserve_02-12-2024%283%29.jpg), [4](https://commons.wikimedia.org/wiki/File:Madai_Wildlife_Reserve_02-12-2024%284%29.jpg), [5](https://commons.wikimedia.org/wiki/File:Madai_Wildlife_Reserve_02-12-2024%285%29.jpg), [6](https://commons.wikimedia.org/wiki/File:Madai_Wildlife_Reserve_02-12-2024%286%29.jpg)). These CC BY-SA 4.0 images from 2 December 2024 show signage, vehicles and public approaches without a verifiable view of Exploria. No current or historical match, asset reuse or import.

## Assignment summary

Assignment base `abe0d76d2ec11d0cacb951e5152b472ca7abc8b2`.
Attractions at this park: 25 (25 operating). Transfers to other parks: 0.
- `.oadb-agent/reports/unmatched-rides` — 0 added, 1 modified, 0 deleted
- `.oadb-agent/research-notes` — 1 added, 0 modified, 0 deleted
- `src/content/attractions` — 25 added, 0 modified, 0 deleted
- `src/content/events` — 0 added, 1 modified, 0 deleted
- `src/content/organizations` — 3 added, 0 modified, 0 deleted
- `src/content/parkRegions` — 6 added, 0 modified, 0 deleted
- `src/content/parks` — 0 added, 1 modified, 0 deleted
- `src/content/shops` — 1 added, 0 modified, 0 deleted
- `src/content/shows` — 3 added, 0 modified, 0 deleted

`pnpm check` passed.
