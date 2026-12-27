# Cosmo Arena (`cosmo-arena-astana`)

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

### Discovered checks
- [x] `vr-simulator` Compare the installed two-seat VR Paraglider with manufacturer photographs
- [x] `parkRegions/cosmo-arena-mini-town` Check Mini Town role-play stations
- [x] `parkRegions/cosmo-arena-party-room` Verify the dedicated party area
- [x] `shops/cosmo-arena-ailand-shop` Identify the shop from its entrance sign
- [x] `restaurants/cosmo-arena-food-court` Check the upper-floor dining area
- [x] `aerial-ride-identity` Resolve the reported Zip Line against the retained Rail Fly ID
- [x] `mini-town-boundary` Confirm Mini Town’s physical placement and entry boundary
- [x] `parkRegions/cosmo-arena-adventure-play` Verify the central Adventure Play area and Rail Fly placement
- [x] `amenities` Reconcile the park’s dining, retail and separately ticketed indoor activities
- [!] `kazakhstan-subdivision` Verify first-level grouping before publishing the first Kazakhstan park — blocked: Astana is OSM level 4, but getParkSubdivision returns Kazakhstan. Park Desk excludes the missing KZ mapping and regression test. Keep this first park in draft pending that change.

### Rides
- [x] `attractions/cosmo-arena-arcade` Arcade
- [x] `attractions/cosmo-arena-archery` Archery
- [x] `attractions/cosmo-arena-billiards` Billiards
- [x] `attractions/cosmo-arena-bowling` Bowling
- [x] `attractions/cosmo-arena-bumper-cars` Bumper Cars
- [x] `attractions/cosmo-arena-climbing-walls` Interactive Climbing Walls
- [x] `attractions/cosmo-arena-darts` Darts
- [x] `attractions/cosmo-arena-indoor-playground` Indoor Playground
- [x] `attractions/cosmo-arena-interactive-basketball` Interactive Basketball
- [x] `attractions/cosmo-arena-interactive-cycling` Interactive Cycling
- [x] `attractions/cosmo-arena-interactive-football` Interactive Football
- [x] `attractions/cosmo-arena-karting` Go-Karts
- [x] `attractions/cosmo-arena-mini-town-ball-pool` Ball Pool
- [x] `attractions/cosmo-arena-mini-town-farm` Farm
- [x] `attractions/cosmo-arena-mini-town-garage` Garage and Filling Station
- [x] `attractions/cosmo-arena-mini-town-kitchen` Play Kitchen
- [x] `attractions/cosmo-arena-mini-town-library` Library
- [x] `attractions/cosmo-arena-mini-town-salon` Beauty Salon
- [x] `attractions/cosmo-arena-mini-town-shop` Play Shop
- [x] `attractions/cosmo-arena-mini-town-stage` Stage
- [x] `attractions/cosmo-arena-mini-town-studio` Creative Studio
- [x] `attractions/cosmo-arena-mini-town-technology` Technology Room
- [x] `attractions/cosmo-arena-mini-town-vet` Veterinary Clinic
- [x] `attractions/cosmo-arena-motion-party` Motion Party
- [x] `attractions/cosmo-arena-ninja-park` Ninja Park
- [x] `attractions/cosmo-arena-racing-simulators` Racing Simulators
- [x] `attractions/cosmo-arena-rope-courses` Rope Courses
- [x] `attractions/cosmo-arena-shooting-gallery` Shooting Gallery
- [x] `attractions/cosmo-arena-slides-carnival` Slides Carnival
- [x] `attractions/cosmo-arena-space-elevator` Space Elevator
- [x] `attractions/cosmo-arena-super-battle` Super Battle
- [x] `attractions/cosmo-arena-super-runio` Super Runio
- [x] `attractions/cosmo-arena-table-tennis` Table Tennis
- [x] `attractions/cosmo-arena-tower-slides` Space Elevator Slides
- [x] `attractions/cosmo-arena-trampolines` Trampoline Arena
- [x] `attractions/cosmo-arena-volleyball` Interactive Volleyball
- [x] `attractions/cosmo-arena-vr-paraglider` VR Paraglider
- [x] `attractions/cosmo-arena-rail-fly` Zip Line (Rail Fly)

## Findings

### Identity, operation and publication

- Checked December 27, 2026. Ailand brands the assigned park COSMOARENA and presents it as a year-round indoor sports and amusement venue. Public technical operation is documented by December 17, and the formal opening took place on December 24. Current tickets and hours support the existing operating status. The whole venue belongs in the regular audit. The former water park was dismantled for a different venue in the same building. The parent Ailand complex formerly used Duman and remains distinct from Cosmo Arena. Astanews identifies Ailand Sports as the project name, which also survives in the official page path. The alias and immutable-ID searches across the content, prior ledgers, notes and backlog exposed no park duplicate. [Ailand park guide](https://ailand.kz/ru/attractions/ailand-sports-ru/) · [Ailand tickets](https://ailand.kz/ru/shop/) · [Technical opening](https://www.themeparknews.org/a-space-station-tower-anchors-cosmo-arenas-indoor-adventure-park/) · [December 24 Qazaqstan TV coverage](https://qazaqstan.tv/news/236146) · [Forbes Kazakhstan opening report](https://forbes.kz/articles/v-astane-otkrylsya-odin-iz-krupneyshih-krytyh-parkov-razvlecheniy-tsentralnoy-azii-b017e5) · [Astanews on the complex and project name](https://astanews.kz/mesta/razvlekatelnyj-czentr-ailand-astana/).
- The records document the operating park’s location, immediate operator and formal opening, add the Ailand shared site and the Adventure Play region, and source the existing Rail Fly's rigid-track guidance, Funlandia manufacturer and product family. See record sources for the exact values. I retained the spaced “Cosmo Arena” name used in Ailand’s store and Funlandia’s English coverage. Ailand’s Russian and Kazakh pages use the same Latin brand. No separate current park Wikidata item surfaced under Cosmo Arena, Cosmoarena or Ailand Sports. The publication decision is below.
- The city confirms the address and reconstruction proponent. The mapped former water park point is inside the Ailand building and represents the converted indoor site. The OSM API supplied the point and building geometry. A single Overpass point query at `overpass.private.coffee` returned Kazakhstan 2, Astana 4 and Nura district 6. The public Nominatim service was unnecessary. The first-level mapping has no KZ entry in this checkout, and this is its only Kazakhstan park record. The desk finish allowlist excludes application code, so address grouping needs coordination before publishing the first park in the country. [Public consultation](https://www.gov.kz/uploads/2026/4/8/75f8fe5a1e4d2e8d31fdc7e268681fdc_original.6063477.pdf) · [OSM building API](https://api.openstreetmap.org/api/0.6/way/240921034/full.json) · [OSM former water park pin](https://api.openstreetmap.org/api/0.6/node/10168968309.json) · [IANA time zone table](https://github.com/eggert/tz/blob/main/zone1970.tab).
- The ticket terms and director’s opening comments support current operation by Ailand Astana LLP. The redevelopment and corporate financing reports do not establish direct real-property ownership or ultimate control, so those relationships remain unset. The registration-number search located a closed shareholder section in Adata. Scope also matters for size and attendance. Ailand and opening reports describe roughly 10,000 m², Qazaqstan TV explicitly includes Mini Town, and Funlandia reports a 12,000 m² turnkey project footprint. Leave a single park-only area unset until comparable measurements are available. The 1.5 million baseline and 2 million projection cover the whole Ailand complex. [Ticket terms](https://ailand.kz/ru/terms-ru/) · [Operator identification and BIN](https://ailand.kz/ru/pdn-ru/) · [Registry lead](https://pk.adata.kz/en/company/090540010467) · [Kazinform](https://www.inform.kz/ru/bolshe-chem-park-attraktsionov-chem-udivit-obnovlenniy-ailand-vastane-5bba7553) · [Funlandia](https://funlandia.com/case-study/cosmo-arena-turnkey-project/).

### Aerial identity decision

Retain `attractions/cosmo-arena-rail-fly` and its slug. The visitor name is Zip Line, the model family is Funlandia Rail Fly. In [Qazaqstan TV’s December 24 report](https://qazaqstan.tv/news/236146) the reporter describes the tower Zip Line and the film at 00:31–00:34 follows a harnessed rider around the illuminated tower on the green curved rail. The rail, the red loop by the ropes and the rings line up with views X0092, X0094 and T0107 in the [manufacturer’s Rail Fly gallery](https://funlandia.com/case-study/cosmo-arena-turnkey-project/). This resolves which equipment is shown in operation. [Ailand’s holiday programme](https://ailand.kz/ru/attractions/%D0%BD%D0%BE%D0%B2%D0%BE%D0%B3%D0%BE%D0%B4%D0%BD%D0%B8%D0%B5-%D1%83%D1%82%D1%80%D0%B5%D0%BD%D0%BD%D0%B8%D0%BA%D0%B8-%D0%B2-ailand/) and [Kapital](https://kapital.kz/business/157308/v-astane-otkrylsya-samyj-bolshoj-v-centralnoj-azii-razvlekatelnyj-park.html) use Zip Line. The detailed guide uses both terms. The [manufacturer’s separate Zipline products](https://funlandia.com/product/zipline/) describe a shuttle and a low play line. Neither is identified at this site.

[Astana TV](https://astanatv.kz/ru/news/186606/) and [Tengrinews](https://tengrinews.kz/article/vmesto-akvaparka-astane-otkryili-kryityiy-park-113-4898/) say cable. The moving rider and [rigid-track design](https://funlandia.com/product/rail-fly/) are stronger equipment evidence. Even the whole building spans only about 261 m between its farthest mapped vertices, too short for the director’s reported 360 m plus as one straight span. That observation alone cannot distinguish multi-leg routes. See the ride sources for the two compatible lower bounds, flight time and elevations. Neither an exact length nor a propulsion variant is established. No independent second station was found. The Kazakhstan backlog retains the red loop question. No duplicate record existed to merge.

### Estate and roster reconciliation

- The [operator directory](https://ailand.kz/ru/attractions/ailand-sports-ru/), holiday packages and [shop](https://ailand.kz/ru/shop/) were compared with the manufacturer’s seven project groups, [trade account](https://blooloop.com/funlandia-cosmo-arena/), [24KZ](https://24.kz/amp/ru/news/social/814143-novyj-igrovoj-tsentr-dlya-semejnogo-otdykha-otkrylsya-v-astane), Kazakh TV footage and Russian opening reports above. Some press accounts repeat launch material. No attraction-by-attraction map, height chart or dated technical register surfaced. Installation photography, live footage and the operator’s holiday list cover gaps in the launch descriptions. The 113 includes games, play features and sports. The records cover identifiable experiences and groups, without extrapolating a number of machines. Descriptive English labels identify unnamed activities.
- Adventure Play holds the operator-placed tower lift, tower slides, Zip Line, ropes, climbing, trampoline area and karting. The five tower slides form one group. Slides Carnival covers other distinctive slide runs in the main hall. Integrated soft-play slides and play mazes stay with their playground. The park-wide count and tower height discrepancies are documented on the relevant records. No trajectory measurement is inferred from structure height. Funlandia’s 11.5 m playground has its own space-station ball area. The other ball pool appears in Mini Town.
- Mini Town is a named enclosed area inside the complex per Ailand, corroborated by Kapital and Tengrinews. Its independent ticket conditions also apply to some upstairs activities and do not by themselves establish a second park. Its documented role-play and activity stations are attached to the region. The garage and fuel stop belong together. Playhouses, the ball-pool screen programme and animation sessions are features. Differing age cutoffs were omitted. Party Room is the named six-room area. The second-floor food court and the photographed Ailand Shop are recorded. No named individual food counters, hotels, separate tenant operators or separately identifiable rooms surfaced. Lockers, reception and shoe changing are visitor services. Floor numbers and the general activity categories lack evidence as named geographic regions. Other placements remain unset where a specific area could not be established.
- The seasonal show takes place at Aiduman, with play admission offered afterwards. No visiting rides were identified. The [wider centre](https://ailand.kz/ru/%D1%86%D1%81%D0%BE-ailand/) separately presents its oceanarium, Jungle theatre, exotarium, outdoor rides and Ferris wheel. See the Kazakhstan backlog for ride leads. The destination history distinguishes Duman’s opening and rebrand from the 2026 park launch. The operator’s undated online terms were checked against its director’s December 2026 interviews and corporate identification. No separate ride title, hire, touring appearance, concession, previous installation or transfer was supported by the project material, public terms, regional coverage or searches for suppliers, earlier names, equipment sales and moves. First use by individual ride was generally undocumented during the technical opening. No separate news event or existing news match was found.

- Historical sources document seven slides at the predecessor water park. Forbes reports that dismantled equipment went to Almaty. The destination venue, specific equipment and any reinstalls remain unidentified after searches in Russian and English. The Kazakhstan backlog retains this lead without inferring an operating transfer from Cosmo Arena. A pre-existing Russia backlog row for Pax 092-4 names Astana from 2000, more than two decades before Cosmo Arena. Pax gives the receiving city only and there is no evidence for a Cosmo Arena match. [Visit Astana 2024 guide](https://visitastana.kz/upload/files/MICE_2024.pdf#page=27) · [Forbes transfer reporting](https://forbes.kz/articles/v-astane-otkrylsya-odin-iz-krupneyshih-krytyh-parkov-razvlecheniy-tsentralnoy-azii-b017e5) · [Pax installation list](https://pax.ru/).

### Equipment coverage

- The only pre-existing installation had an unknown model. Its assignment is above. The new [Super Runio](https://superrunio.com/) and [Rope Courses](https://funlandia.com/product/rope-courses/) match Funlandia families by the installation case and named product descriptions. No standard layout is proven. [VR Paraglider](https://movie-power.com/product/vr-paraglider-2-players-flying-simulator-2/) is a visual two-player match. The name, sling seats, grip arrangement, canopy, rear housing and front screen together match the MoviePower illustrations. See the attraction sources. No serial or purchase agreement was found.
- The transparent lift, two slide groups, kart circuit and bumper cars have unresolved models. The integrated [slide catalogue](https://funlandia.com/product/slides-carnival/) spans many designs. The [kart range](https://funlandia.com/product/go-kart-and-biking/) includes compatible vehicles, without installation-specific credit. The [Warrior Courses](https://funlandia.com/product/warrior-courses/) catalogue alone cannot match Ninja Park. Ailand lists Ninja Park separately from obstacle courses, so retain it alongside Super Runio and avoid a generic third course.
- The trampoline beds, climbing walls, playground and sporting equipment are compatible with broad catalogue categories. The [interactive sports catalogue](https://funlandia.com/product/interactive-sports/) does not identify individual machine makers. The arcade, racing cabinets, Motion Party, Super Battle, table tennis, bowling, billiards, darts, shooting, archery, basketball, football, volleyball and cycling remain activities with no verified hardware models. Similar software titles cannot identify a unit. Mini Town role-play stations have no individual ride model. The turnkey project credit was not extended to every component.

### Commons review

The desk supplied historical books for Rail Fly and search errors for the park and two areas. Direct file searches included Cosmo Arena with Astana, Cosmoarena with Kazakhstan, Космо-Арена with Астана, Ailand, Duman and attraction names in groups. Some returned busy errors. Successful exact-name, category and site-restricted searches yielded no matching installation. A [190 m geosearch](https://commons.wikimedia.org/w/api.php?action=query&list=geosearch&gsnamespace=6&gsradius=190&gscoord=51.1479426%7C71.4158765&gslimit=100&format=json) returned seven photographs from 2013–19. Visual review excluded Atameken miniatures, snow scenes and the [MEGA entrance](https://commons.wikimedia.org/wiki/File:Yesil_District,_Astana_010000,_Kazakhstan_-_panoramio_(7).jpg). The [Duman pylons](https://commons.wikimedia.org/wiki/File:Astana_SAM_0037_(14934063527).jpg) show the historical destination. Commons file page and importer preview confirm Alex J. Butler, 2014, CC BY 2.0. The sculptures dominate the photograph, and [Commons’ Kazakhstan guidance](https://commons.wikimedia.org/wiki/Commons:Copyright_rules_by_territory/Kazakhstan#Freedom_of_panorama) leaves their reuse rights unresolved. No current park or ride fit, historical transfer photos, eligible reuse or imports. Press and supplier media served only as evidence.

### Publication and checks

Keep the first Kazakhstan park in draft. The sourced hierarchy is correct, but the live grouping function returns Kazakhstan, since the KZ mapping and regression test are absent and outside the finish allowlist. See the park research note. Ownership, attendance, exact opening days, equipment details and images are nonblocking gaps. All 38 identified attractions are non-draft. Schema parsing and the public installation projection returned 38 unique slugs for this park, with no outward transfers. The public park route awaits publication. No merges or other queue dispositions. The prior worker’s interrupted check reached the shared dependency cache. Final validation is recorded in the assignment summary.

## Assignment summary

Assignment base `be82f6a9e44278394bd4fd97bdbde658258a8241`.
Attractions at this park: 38 (38 operating). Transfers to other parks: 0.
- `.oadb-agent/reports/unmatched-rides` — 1 added, 0 modified, 0 deleted
- `.oadb-agent/research-notes` — 1 added, 0 modified, 0 deleted
- `src/content/attractions` — 37 added, 1 modified, 0 deleted
- `src/content/destinations` — 1 added, 0 modified, 0 deleted
- `src/content/organizations` — 3 added, 0 modified, 0 deleted
- `src/content/parkRegions` — 3 added, 0 modified, 0 deleted
- `src/content/parks` — 0 added, 1 modified, 0 deleted
- `src/content/restaurants` — 1 added, 0 modified, 0 deleted
- `src/content/rideModels` — 4 added, 0 modified, 0 deleted
- `src/content/shops` — 1 added, 0 modified, 0 deleted

`pnpm check` passed.
