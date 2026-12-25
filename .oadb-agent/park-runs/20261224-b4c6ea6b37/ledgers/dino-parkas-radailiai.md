# Dino parkas Radailiai (`dino-parkas-radailiai`)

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

- [x] `amenities` Review the mapped park amenities, regions and adjacent destination
- [!] `mapping-lt` Verify Lithuania’s first-level geography and track the publication prerequisite — blocked: Park Desk accepts content changes only. Lithuania requires LT: 4 and a focused grouping test before this park can be published.
- [!] `historic-unmatched` Track installations with unresolved afterlives — blocked: Dated historical sources identify earlier installations. Current status, physical continuity and any removal dates need dated comparison photos or operator records.

### Rides
- [x] `attractions/dino-parkas-radailiai-5d-kino-teatras` 5D kino teatras
- [x] `attractions/dino-parkas-radailiai-batutas-pagalve` Batutas – pagalvė
- [x] `attractions/dino-parkas-radailiai-cosmo-veidrodziu-labirintas` Cosmo veidrodžių labirintas
- [x] `attractions/dino-parkas-radailiai-didieji-batutai` Didieji batutai
- [x] `attractions/dino-parkas-radailiai-didieji-muzikos-instrumentai` Didieji muzikos instrumentai
- [x] `attractions/dino-parkas-radailiai-dino-ralis` Dino ralis
- [x] `attractions/dino-parkas-radailiai-dino-sou-amfiteatras` Dino šou amfiteatras
- [x] `attractions/dino-parkas-radailiai-dino-zaidimu-aikstele` Dino žaidimų aikštelė
- [x] `attractions/dino-parkas-radailiai-dino-zoo` Dino ZOO
- [x] `attractions/dino-parkas-radailiai-dinozaurai` Dinozaurai
- [x] `attractions/dino-parkas-radailiai-dinozauru-rodeo` Dinozaurų rodeo
- [x] `attractions/dino-parkas-radailiai-dviratuku-karusele` Dviratukų karuselė
- [x] `attractions/dino-parkas-radailiai-futbolo-ir-tinklinio-aikstynas` Futbolo ir tinklinio aikštynas
- [x] `attractions/dino-parkas-radailiai-iliuziju-aleja` Iliuzijų alėja
- [x] `attractions/dino-parkas-radailiai-inkilu-giraite` Inkilų giraitė
- [x] `attractions/dino-parkas-radailiai-karstyniu-oaze` Karstynių oazė
- [x] `attractions/dino-parkas-radailiai-karusele-spineris` Karuselė spineris
- [x] `attractions/dino-parkas-radailiai-laipynes-t-rekso-kelias` Laipynės medžiuose – T-rekso kelias
- [x] `attractions/dino-parkas-radailiai-mazieji-batutai` Mažieji batutai
- [x] `attractions/dino-parkas-radailiai-mikliuju-kojeliu-biliardas` Mikliųjų kojelių biliardas
- [x] `attractions/dino-parkas-radailiai-piratu-laivas` Piratų laivas
- [x] `attractions/dino-parkas-radailiai-saudykla` Šaudykla
- [x] `attractions/dino-parkas-radailiai-siksniuku-kalva` Šikšniukų kalva
- [x] `attractions/dino-parkas-radailiai-traukinukas` Traukinukas
- [x] `attractions/dino-parkas-radailiai-turbo-masineles-suktukai` Turbo mašinėlės suktukai 360°
- [x] `attractions/dino-parkas-radailiai-vandens-batutas-baseinas` Vandens batutas – baseinas
- [x] `attractions/dino-parkas-radailiai-vandens-dviraciai` Vandens dviračiai
- [x] `attractions/dino-parkas-radailiai-vandens-dviratukai` Vandens dviratukai
- [x] `attractions/dino-parkas-radailiai-vandens-pagalve` Vandens pagalvė

## Findings

- Identity, status and disposition checked 24 December 2026. The operator’s [park description](https://dino.lt/apie-mus/), [ticket page](https://dino.lt/bilietai-ir-darbo-laikas/) and the [district tourism office](https://www.klaipedosrajonas.lt/pramogos-ka-veikti/dinozauru-parkas/) identify an operating dinosaur-themed family park at Pušyno g. 9 in Radailiai. The [2026 spring opening](https://klaipedaassutavim.lt/renginiai/vaikams-seimai/dino-parko-atidarymas-2026-03-28) was a season opening. The [winter booking package](https://booking.radailiudvaras.lt/packet?id=40&lang=en) distinguishes the park admission from the manor’s spa and pools. Neither deferral applies. Searches of the checkout and earlier ledgers found no second park record or prior installation under the park’s aliases.
- **Geography and publication.** Keep `dino-parkas-radailiai` in draft. A bounded English-language Nominatim lookup, with the repository User-Agent and the response cached for the audit, matched the [tourism node](https://www.openstreetmap.org/node/3269102149) to the park’s address and website. Direct OSM API data confirmed [Klaipėda County](https://www.openstreetmap.org/relation/1189583) at level 4, the [district municipality](https://www.openstreetmap.org/relation/1203043) at level 5 and [Sendvario eldership](https://www.openstreetmap.org/relation/3460062) at level 6. This is the first Lithuanian park in the checkout. The content-only Park Desk finish command excludes the required `LT: 4` change in `src/lib/entity-display.ts` and the focused grouping test. The current fallback would group this record under Lithuania. The Europe backlog carries that specific prerequisite.
- **Park and estate.** The operator’s [English visitor page](https://dino.lt/en/dino-parkas-english/?lang=en) uses Dino Park and the Lithuanian site uses Dino parkas Radailiai. The June 2013 opening in the record is corroborated by the [Lithuanian Geological Survey](https://lgt.lrv.lt/media/viesa/saugykla/2023/10/Osu4DbHvd-M.pdf#page=2). The [2026–27 visitor contract](https://kakava.lt/en/event/wonderland-festival-of-glowing-dinosaurs/13463), the [manor booking supplier](https://booking.radailiudvaras.lt/room/apartamentai-su-virtuve-zidiniu-ir-lauko-terasa?lang=lt) and the [site policy](https://dino.lt/en/privacy-policy/) corroborate the individual business behind admissions and hospitality. The [2020 founders’ interview](https://www.lrytas.lt/verslas/sekmes-istorijos/2020/09/26/news/pajurio-kaime-kurdami-dinozauru-parka-verslininkai-kreipesi-net-i-legendines-godzilos-gamintojus-16467383) supports family involvement at the time. Current direct title and any ultimate owner remain unverified. The interview’s roughly 120,000 visits cover the park and manor together. Four hectares in the [2016 report](https://vaikodiena.lt/dinozauru-parko-dino-lt-pramogu-karalyste/) describes the combined complex, and the 2020 report’s 10 hectares includes private grounds. The [2022 birthday guide](https://www.gimtadieniomuge.lt/vaiku-ir-paaugliu-gimtadieniai-lauke-laivai-dinozaurai-elniai-ir-kitos-idomybes/) advertises eight hectares of activities without defining the gate boundary. No current park-only figure, matching park Wikidata item, ownership change or formal rebrand was verified. These gaps are nonblocking.
- **Roster and transfers.** The starting inventory was empty, including outward park history. Checked the current [illustrated visitor map](https://dino.lt/wp-content/uploads/2023/02/zemelapis2023.png), which has no printed edition and uses separately updated web labels, its live [directory and photos](https://dino.lt/pramogos/), the independent [June visit](https://travel4kids.eu/all-inclusive-fun-unlimited-activities-at-lithuanias-largest-dinosaur-park-by-the-sea/) and [December visit](https://travel4kids.eu/christmas-among-dinosaurs-a-spectacular-light-and-amusement-park-with-unlimited-rides-on-the-lithuanian-coast/), and the [2016](https://vaikodiena.lt/dinozauru-parko-dino-lt-pramogu-karalyste/), [2019](https://mamyciuklubas.lt/moteru-klubas/dino-parkas-radailiuose-56199/) and [district guide](https://www.klaipedosrajonas.lt/data/ckfinder/files/gidas%20LV.pdf#page=9) rosters. The June visit places Piratų laivas at the entrance and establishes regular-season use, supplementing the autumn and winter programmes and the older base map. The two playground pins share one operator listing. The children’s pool boats and the larger pond pedals are separate, as are the pedal carousel and balance bikes. Tree climbing was documented in 2020, with new course equipment corroborated in 2026. Generic period mentions of bumper cars, a train or a carousel do not identify their modern physical units. Searches under Radailiai, Dino.lt, park aliases and local attraction names, plus immutable-ID and attraction-history searches across the checkout, produced no confirmed transfers or duplicate matches. No merges or inferred removals. The Lithuania backlog retains the dated car battle, horse carousel, water bubbles and outdoor maze leads. The maze photo shows a bronze figure in a wooded circuit, unlike the indoor mirror maze. The base map still illustrates an unlabelled maze motif, leaving its current availability open.
- **Ride models.** Turbo mašinėlės suktukai 360° is the exact Sela Hurricane B413 variant. The [installation photo](https://dino.lt/wp-content/uploads/2025/11/DSC05093-640x480.jpg) shows Hurricane lettering, the two joysticks, seatback and round bumper against [Sela’s B413 product evidence](https://selagroup.it/prodotti/bumper-car/hurricane-b413/). The spinner’s two outward-facing suspended seats, leaf canopies and overhead restraints did not establish a match to I.E. Park Mini Flight, Zamperla Jump Around or the catalogued SBF-Visa spinners. The rail-mounted insect-themed train did not establish an SBF-Visa Trains 40 variant or another manufacturer. Available park views and regional accounts identify the pirate ship, dinosaur saddle units and hand-cranked paddlers without a maker’s plate or matching installation documentation. Model fields for these five rides remain unresolved. The other attraction records are activities, exhibits or venues. No unsupported opening dates, engineering dimensions, manufacturer restrictions or capacity estimates were assigned.
- **Amenities and boundary.** Recorded the three named park food outlets, two named shops and visitor studio, the amphitheatre and its named show, and the autumn and winter programmes. Nykštukų miestelis is a mapped cluster of small themed buildings and predates the park. The map places the ticket windows, two toilets, parking, hammocks and birthday huts as visitor services. School sessions, parties, summer camps, retail checkout, arcade games and individual mobile or playground components were covered by the operator pages and parent experiences. The [separately ticketed Upside-down House](https://dino.lt/apverstas-namas/) belongs to the surrounding estate and opens next to the park gates. Its opening is recorded on the manor history. The manor restaurant and accommodation belong to the destination, and the hotel's spa pools are hospitality facilities. No evidence supported a separate entertainment district or another permanent enclosing park region.
- **Images.** Read the Park Desk candidate files created after sync, including the park and attraction entries. Commons text and geosearch returned `cirrussearch-too-busy-error`, so used direct [Radailiai Commons category membership](https://commons.wikimedia.org/wiki/Category:Radailiai), title-prefix queries and indexed searches under Radailiai, Dino.lt, park synonyms and ride names. No eligible current park or ride image surfaced. The Commons inspector and actual photographs distinguish the 22 May 2011 [signed manor façade](https://commons.wikimedia.org/wiki/File:Radaili%C5%B3_Dvaras.JPG) from the [grounds and pond-side view](https://commons.wikimedia.org/wiki/File:Rybn%C3%ADkSaunyBalvanyRadaili%C5%B3Dvaras.JPG). Both are by Kusurija under CC BY-SA 3.0 and predate the park. Imported the façade original for the dated manor history only, with verified SHA-1 and URL reuse checks, at `public/uploads/42f08e6c-269a-46ff-93e0-4cd09c543ca5.jpg`. The other image adds no identifiable attraction or necessary historical context. The other category files show the village, Eketė or Župė. Official photos inform identification and were used as source links.

## Assignment summary

Assignment base `4616908efdc0ad4b7946f3313667a240ec6d2d33`.
Attractions at this park: 29 (29 operating). Transfers to other parks: 0.
- `.oadb-agent/reports/unmatched-rides` — 0 added, 1 modified, 0 deleted
- `.oadb-agent/research-notes` — 0 added, 1 modified, 0 deleted
- `public/uploads` — 1 added, 0 modified, 0 deleted
- `src/content/attractions` — 29 added, 0 modified, 0 deleted
- `src/content/destinations` — 1 added, 0 modified, 0 deleted
- `src/content/events` — 2 added, 0 modified, 0 deleted
- `src/content/images` — 1 added, 0 modified, 0 deleted
- `src/content/organizations` — 1 added, 0 modified, 0 deleted
- `src/content/parkRegions` — 1 added, 0 modified, 0 deleted
- `src/content/parks` — 0 added, 1 modified, 0 deleted
- `src/content/restaurants` — 4 added, 0 modified, 0 deleted
- `src/content/rideModels` — 1 added, 0 modified, 0 deleted
- `src/content/shops` — 3 added, 0 modified, 0 deleted
- `src/content/shows` — 1 added, 0 modified, 0 deleted

`pnpm check` passed.
