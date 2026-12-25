# Luna park na Kalemegdanu (`luna-park-kalemegdan`)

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

### Rides
- [x] `attractions/luna-park-kalemegdan-dragon` Dragon
- [x] `attractions/luna-park-kalemegdan-dvorac-na-naduvavanje` Inflatable Castle
- [x] `attractions/luna-park-kalemegdan-gornji-karusel` Children’s Carousel
- [x] `attractions/luna-park-kalemegdan-gornji-ringispil` Children’s Chair Swing
- [x] `attractions/luna-park-kalemegdan-mini-karusel` Mini karusel
- [x] `attractions/luna-park-kalemegdan-mini-panoramski-tocak` Mini Ferris Wheel
- [x] `attractions/luna-park-kalemegdan-trkacka-staza` Trkačka staza
- [x] `attractions/luna-park-kalemegdan-twister` Twister
- [x] `attractions/luna-park-kalemegdan-autodrom` Autodrom
- [x] `attractions/luna-park-kalemegdan-karusel` Karusel
- [x] `attractions/luna-park-kalemegdan-panorama` Panorama

### Discovered checks
- [x] `upper-fairground` Resolve the relationship between the zoo-side park and the Knez Mihailova children's fairground
- [x] `panorama-prior-sites` Trace the wheel's reported travelling years and possible Terazije installation
- [x] `dragon-installation` Verify the zoo-side Dragon coaster, build plate, date and prior installation
- [x] `serbia-geography` Verify the OSM footprint and Serbia's first-country grouping before publication
- [x] `amenities` Resolve the provenance and scope of park regions, games, food and events
- [x] `operation-ownership` Verify current permit holder, operator and ownership
- [!] `serbia-mapping` Add Serbia’s first-level display rule and grouping test — blocked: Park Desk permits only data and research changes. Add RS level 4 and its grouping test separately before publishing this first Serbian park.

## Findings

### Decision and scope, 24 December 2026

**Operating, full audit, keep the park draft.** [Adria](https://www.adria.rs/) presents one permanent Kalemegdan amusement park and a second one at Vidikovac. The ticket and park photographs in the [June 2026 visitor gallery](https://coasterfriends.de/wp/parkcheckpoint/park/11331/Luna+Park+Adria/), [Vreme](https://vreme.com/en/mozaik/klovnova-ima-ali-pravih-slabo/) and the visitor guides support continuing operation. Neither deferral applies. The March 2013 inspection stoppage was temporary. Use the ticket and visitor name Luna Park Adria and the sign’s local wording Zabavni park Adria. The starting description Luna park na Kalemegdanu and spelling Kalmegedan identify this park. No evidence of a rebrand. Retain the immutable ID and slug.

**Upper fairground included.** The [state audit, PDF pp. 88–89](https://www.dri.rs/storage/upload/documents/revision/2015/2015-4-beogradskatvrdjava-1.pdf#page=88) places the 2008 Adria agreement opposite the zoo. It establishes the lower site only. The [photograph of the smaller fairground](https://beogradskiizlet.com/wp-content/uploads/2025/09/Atrakcija-za-decu-u-luna-parku-Kalemegdan.jpg) is identified by its alt text in the [Kalemegdan guide](https://beogradskiizlet.com/tour/kalemegdan/). The distinctive five-colour miniature wheel, adjacent inflatable and park paths match the [wider view with the Adria sign](https://coasterfriends.de/wp/wp-content/uploads/pcp_images/pcp_parks/e_europa/RS_serbia/11331_luna_park_adria/vy8v77rm867pbo.jpg). This corroborates the [dedicated guide](https://beogradskiizlet.com/tour/luna-park-kalemegdan/) which explicitly puts the separate children’s section near Knez Mihailova in the same park. The OSM extract maps only the lower amusement polygon and cannot alone establish the upper location. Together the sign, operator’s count and guide justify two current areas using the guide’s labels. No upper pin, common ticket validity or permit extent inferred. The [Family Days programme](https://www.beograd.rs/lat/zivot-u-beogradu/manifestacije/a84480/OD-TERAZIJA-DO-DONJEG-DORCOLA-MUZIKA-EDUKACIJA-SPORT-I-ZABAVA-Ovo-su-lokacije-na-kojima-ce-biti-odrzani-Beogradski-dani-porodice.html) groups two event locations but does not establish the permanent boundary.

**Geography and publication hold.** The [OSM way](https://www.openstreetmap.org/way/514817550) is a closed theme park polygon with the zoo-side rides. Checked the park and ride points against OSM geometry. Direct OSM API extracts and a bounded Overpass `is_in` lookup supplied ODbL data, with no public Nominatim batch. At 44.82450, 20.45489 the numbered boundaries are Serbia (1741311), [Central Serbia](https://www.openstreetmap.org/relation/1658166), [Belgrade district](https://www.openstreetmap.org/relation/1677007), [Belgrade city](https://www.openstreetmap.org/relation/13022323), [Stari Grad](https://www.openstreetmap.org/relation/2027114) and [the settlement](https://www.openstreetmap.org/relation/10625810). The two City of Belgrade labels represent distinct levels. Use level 4 for the country grouping, consistent with the [Serbia table](https://wiki.openstreetmap.org/wiki/Tag:boundary%3Dadministrative) and actual enclosing relation. No level 5 statistical region returned. Neither Serbian starting park was published at this base. The required `RS: 4` mapping and grouping test fall outside the finish tool’s content paths. Revisit after that change, as recorded in the Europe notes.

**Operator and other fields.** The undated live operator page has a 2019 copyright footer. [An Adria ticket](https://coasterfriends.de/wp/parkcheckpoint/check/19473/Dragon/) in the June 2026 gallery bears the same domain. This and the documented operating agreement support Adria as operator. The historical a.d. and modern d.o.o. descriptions are attached to the same business without guessing a corporate conversion date. The 1948 circus origin is distinct from the disputed park opening. See park date candidates for 1958 versus 1951. No current ownership instrument or permit naming a second operator surfaced in the fortress [business programmes](https://www.beogradskatvrdjava.co.rs/wp-content/uploads/2023/02/Program-poslovanja-preduzeca-za-2023.-godinu.pdf#page=16), municipal sources or registry searches. [Politika in 2013](https://www.politika.rs/sr/clanak/251781/ponovo-radi-kalemegdanska-panorama) describes Nomad as majority owner of Adria, while Adria now calls Nomad its subsidiary. Leave direct and ultimate ownership open. Historical ownership of the wheel does not establish ownership of both areas.

The charged 587 m² parcel cannot establish current total area. No park-specific annual attendance, numbered postal address, verified postal code, distinct Wikidata item, official social links or dedicated Wikipedia article found in the operator site, tourism and planning sources, Wikidata and local histories. The operator’s social icons are placeholders. Use Mali Kalemegdan, Belgrade and the sourced timezone. No supported resort or commercial district parent. These optional gaps do not change the park identification.

### Inventory, history and amenities

Started from the partial three records. Compared the operator’s eight-image gallery and history, local guides, press, current visitor photos, mapped features and historical evidence. No operator ride directory, dated equipment plan, height chart or accessibility guide was available. The [family itinerary](https://beogradskiizlet.com/tour/kalemegdan-i-beogradska-tvrdjava-sa-decom/) concerns the wider fortress. No independent annual roster was found. The final inventory has ten rides and one activity, all non-draft. The draft park keeps them off public park routes until publication. No existing incoming or outgoing park references or duplicates were found under the names, site IDs, Vidikovac, Terazije or Belgrade variants.

- **Lower area.** Autodrom’s covered floor, the mixed-figure Karusel and Panorama are corroborated by the operator photographs and individual OSM ways. A boat, locomotive and cars share the carousel. Trkačka staza has an undulating circuit with cars and motorbikes, visible beside the dodgems. Mini karusel is the blue-star swing ride identifiable by those neighbouring pavilions. Twister is the inclined wheel with suspended cars in the labelled photograph. The [Zemun operator](https://beogradskilunapark.rs/luna-parkovi-beograd/) documents the Dragin family’s separate fixed and travelling operations. Matching generic ride names do not show a transfer from Zemun or Vidikovac.
- **Upper area.** Separate miniature wheel, crowned carousel, white-arm swing ride and inflatable play area with slide. English names describe the equipment where signs give no ride title. No double counting the slide, vehicle types or the two wheels. The dated photos support the two distinct chair swing designs and locations.
- **Dragon.** The [Coasterfriends visit and ticket](https://coasterfriends.de/wp/parkcheckpoint/check/19473/Dragon/) establish the powered steel train at Adria and the specialist account reports 2023. The photographs do not show a legible build plate or settle the section. The [DAL catalogue](https://www.dallunapark.com/en/rides) includes different Dragon sizes. Neither a DAL nor King Lunapark match is established and the US King model in OADB has no supported link. [RCDB](https://rcdb.com/22549.htm) and [Zemun’s separate entry](https://rcdb.com/21154.htm) were discovery leads only under its [reuse terms](https://rcdb.com/tou.htm). No systematic extraction. No serial or documented earlier installation found. The public question asks for identifying evidence.
- **Panorama.** [Đorđević’s photograph, printed p. 83](https://www.knjizare-vulkan.rs/files/files/pdf/347028.pdf#page=20) explicitly records relocation from Terazije Terrace. The terrace is a street location without an established OADB park, so the 1961 event and the move stay on the one wheel without a fabricated park reference. Retain the reported 1964 and 1961 dates, the approximate guide height in prose, the 14 visible gondolas and the 2013 repair. No further touring stop verified. No merges.
- **Model coverage.** All ten mechanical rides remain unresolved at manufacturer and model level. The photographs, dated reporting, operator descriptions and local name, motion and equipment searches support the physical distinctions above but lack plates, product references and unique supplier matches. No installation-specific capacity, speed, cycle, height rule or other precise specifications found beyond recorded details. No individual official ride links. The inflatable is an activity, so a mechanical model is inapplicable. See the [Serbia backlog](../../../reports/unmatched-rides/serbia.md) for unmatched equipment, including the 2022 mini coaster, 2023 kiddie train mention, earlier animal seats and proposed carousel refurbishment. A mention of a train can also describe a coaster or a carousel vehicle. No unsupported closure or replacement date assigned.
- **Other experiences.** The [early fair](https://beogradskevesti.info/mali-kalemegdan/) and [pre-opening roundabout](https://www.blic.rs/vesti/beograd/beograd-iz-crno-belih-dana-zabavni-park-na-kalemegdanu-osmisljen-je-jos-davne-1867/dk1x1mr) lack equipment continuity. The [2015 slides and small swing](https://www.telegraf.rs/vesti/beograd/1679999-proveli-smo-jedan-dan-u-beogradskom-luna-parku-necete-verovati-koliko-novca-nam-je-trebalo-foto-video), generic teacup, trampoline, playroom, robot and game descriptions cannot establish extra individual installations. The tourist train has its own [fortress tender](https://www.beogradskatvrdjava.co.rs/wp-content/uploads/2024/03/JAVNI-POZIV-i-KONKURSNA-DOKUMENATCIJA-za-prolaz-i-zaustavljanje-1-turisticki-voz.pdf). Exclude the public playgrounds, zoo, dinosaur exhibition and museums. No park-operated named food outlet, merchandise shop, lodging, show, recurring event or separate water area identified. The [ticket booth](https://www.openstreetmap.org/node/6126960612) handles admissions. Vendors and municipal toilets serve the shared paths. [Winter programming](https://www.beograd.rs/lat/zivot-u-beogradu/manifestacije/a106280/Raznovrsni-sadrzaji-na-Beogradskoj-zimi-za-vikend.html) places extra stands, workshops and rides at a city event. No permanent Adria attribution. Adria’s New Year fair is at the exhibition grounds.

### Commons and reconciliation

Desk park results were empty, three ride queries returned busy errors and no further candidate files were present at review. Direct Latin and Cyrillic searches covered Adria, Kalemegdan, rides, the earlier wheel and Terazije. Commons geosearch near the two areas recovered relevant photographs missed by text. Checked file pages, camera positions, actual images, dates, Panoramio licensing reviews and importer checks for URL, bytes and credit. Both imports depict the current installation after the move. No eligible upper-area, other individual ride, organization or former-site photograph identified. The other previews showed public parkland, monuments and zoo entrances.

- [Mister No, 29 September 2012](https://commons.wikimedia.org/wiki/File:Kalemegdanski_park_-_panoramio.jpg), CC BY 3.0, `public/uploads/c8475ace-9142-4fb5-980f-42e063150e74.jpg`. Full wheel at the zoo-side site, primary for Panorama and in the park gallery.
- [voja Milenovic, 27 July 2015](https://commons.wikimedia.org/wiki/File:Stari_Grad,_Beograd,_Serbia_-_panoramio_(6).jpg), CC BY-SA 3.0, `public/uploads/2cca8751-c7d2-4567-a1f2-7445a85949bf.jpg`. Wheel and adjacent pavilions, primary for the park and lower area. Neither pavilion alone is shown well enough for a ride portrait.
- [30 March 2008 close-up](https://commons.wikimedia.org/wiki/File:Kalemegdan_ZOO_(panorama)_-_panoramio.jpg) excluded for cropping and the date stamp. Non-Commons photographs used as evidence only.

Rechecked frozen starting row, prior handoff, aliases, archived exclusions, ledgers and Europe notes. Updated only Kalemegdan’s leads in the shared files. The [Europe notes](../../../research-notes/europe-parks.md) carry the publication hold and ownership follow-up. Zemun remains a separate assignment.

## Assignment summary

Assignment base `8d137c2a21aa916e4c5a60c1897c43cd67acf379`.
Attractions at this park: 11 (11 operating). Transfers to other parks: 0.
- `.oadb-agent/reports/unmatched-rides` — 0 added, 1 modified, 0 deleted
- `.oadb-agent/research-notes` — 0 added, 1 modified, 0 deleted
- `public/uploads` — 2 added, 0 modified, 0 deleted
- `src/content/attractions` — 11 added, 0 modified, 0 deleted
- `src/content/images` — 2 added, 0 modified, 0 deleted
- `src/content/organizations` — 1 added, 0 modified, 0 deleted
- `src/content/parkRegions` — 2 added, 0 modified, 0 deleted
- `src/content/parks` — 0 added, 1 modified, 0 deleted

`pnpm check` passed.
