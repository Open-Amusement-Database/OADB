# Parc d’attractions de Chamonix (`parc-attractions-chamonix`)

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
- [!] `historical-experiences` Establish latest status of the historic zip line, adventure course, tower and former amenities — blocked: Dated inventories establish the historical leads, but a later site plan, operator confirmation or transfer record is needed to establish their disposition.
- [!] `komet-builder` Verify the original builder and installation year of Komet — blocked: The catalog establishes a matching product, but a dated installation reference or a nameplate is needed to identify the builder of this unit.

### Rides
- [x] `attractions/chamonix-aire-de-jeux` Aire de jeux
- [x] `attractions/chamonix-ancienne-luge-ete` Luge d’été
- [x] `attractions/chamonix-butterfly` Butterfly
- [x] `attractions/chamonix-carrousel` Carrousel
- [x] `attractions/chamonix-jeux-eau` Jeux d’eau
- [x] `attractions/chamonix-kiddy-ride` Kiddy Ride
- [x] `attractions/chamonix-komet` Komet
- [x] `attractions/chamonix-loopi` Loopi
- [x] `attractions/chamonix-luge-alpine-coaster` Luge Alpine Coaster de Chamonix
- [x] `attractions/chamonix-mini-motos` Mini Motos
- [x] `attractions/chamonix-nautic-jet` Nautic Jet
- [x] `attractions/chamonix-pelleteuses-grue` Pelleteuses & Grue
- [x] `attractions/chamonix-toboggans` Toboggans
- [x] `attractions/chamonix-trampolines` Trampolines

## Findings

- Identity, status and disposition checked 2026-12-24. The amusement park is the ride venue at Domaine des Planards, distinct from the winter ski slopes at the same estate. No duplicate park record found under Chamonix or Planards. The operator’s summer page presents a family amusement park with dry rides and several water-based activities, and its winter page confirms a reduced weather-dependent roster. The municipality lists the park at the same address for winter 2026–27. The full audit proceeded. https://www.planards.fr/parc-attraction-chamonix/ · https://www.planards.fr/hiver/parc-attraction-chamonix/ · https://www.chamonix.fr/fiche-touristique/parc-dattractions-de-chamonix/

- Publication decision: publish as **Chamonix Attractions Park**, the title of the English operator page, retaining the French name and permanent ID. The 2026 municipality and tourist-office listings corroborate identity and continued operation. Seasonal weather restrictions leave the regular park status operating. No first-country prerequisite is outstanding. France already has published parks and OADB’s existing `FR: 4` grouping matches the OSM French region at this site. https://www.planards.fr/en/chamonix-attractions-park/ · https://wiki.openstreetmap.org/wiki/France/Limites_administratives
- Location and scope: mapped the visitor ticket office inside the entrance using a bounded OSM API area inspection and one sequence of named and reverse Nominatim lookups, with OADB’s identifying User-Agent, at least one second between requests and local response caching. The named lookup and nearby OSM features did not yield a separate park polygon. The park FAQ identifies this ticket office at the entrance. The 2026 town map and active operator winter map show the park alongside the ski area and Montenvers railway. The named amusement estate is distinct from the neighboring railway, the ski concession and the visiting funfair in the Biollay parking area. No named permanent amusement districts were found. https://operations.osmfoundation.org/policies/nominatim/ · https://www.openstreetmap.org/way/97309910 · https://www.planards.fr/hiver/foire-aux-questions/ · https://www.chamonix.com/sites/default/files/media/brochures/Plan_de_Chamonix_2026.pdf#page=1 · https://www.planards.fr/hiver/plan-ouverture/ · https://www.seechamonix.com/events/fete-foraine-centre-711452
- Estate and ownership: linked the wider Domaine des Planards and the amusement operator to separate records. The investor and local reporting date the overall site to 1979 and the takeover to 2017. The sources give no separate day of opening for the amusement grounds. Compagnie du Mont-Blanc’s report distinguishes leisure operation from the ski delegation and property companies. Its 2023 and 2025 investments, followed by the holding-company absorption effective 31 October 2025, support the controlling corporate relationship recorded for the amusement business. Individual land and ride asset title was not established. The reported 5.6 hectares cover the broader estate and were left off the park record. No park-only visitor count or matching Wikidata item surfaced in the operator, investor, local and Wikidata searches. These optional limits do not prevent publication. https://www.123-im.com/participations/les-planards · https://www.compagniedumontblanc.fr/wp-content/uploads/2025/11/CMB_RAPPORT_2025-04112025-web.pdf · https://entreprises.lefigaro.fr/societe-d-equipement-des-planards-74/entreprise-316237502
- Amenities and programme: checked the operator site, winter and historical summer maps, municipal listing, accommodation, access/FAQ and seasonal posts. Recorded the park restaurant, site’s Sport 2000 store and recurring Halloween programme with sourced editions. The name and location of the restaurant serve the park, and its bar/snack service shares the operation. The FAQ and map account for picnic facilities, restrooms, lockers, photo sales and parking. The lodging page lists Le Mazot, Le Galetas, La Snaille and Le Caboën at the estate. The available accommodation types cannot describe individual self-catering apartments/chalets faithfully, so the destination links the source without assigning a type. External partner lodging, ski school, ski lift service, childcare and ticket office are site context rather than standalone amusement attractions or retail. https://www.planards.fr/en/accommodation-chamonix/ · https://www.planards.fr/hiver/foire-aux-questions/ · https://www.planards.fr/blog/halloween-2026-aux-planards-jeu-de-piste-et-promos/
- Roster and historical coverage: the baseline had no current, former or transfer records. Reconciled the summer live/directory roster with the municipality, 2026 tourist guide and visually reviewed 2022 bilingual park map. All 13 mapped park offerings have records. Mini Karting links to Mini Motos, and the duplicate Pelleteuse labels group two mini excavators and one crane truck. The current directory, Sunkid reference and map support one Loopi listing. The prior site’s plural heading does not document a second physical installation. The French live page marks Butterfly as in extended closure, unlike Komet, Nautic Jet and the seasonal games, so its public record uses standing but not operating. Historic previews and park sources corroborate the two-course Luge d’été and its 2011 removal for a different ride. The old and new facilities have distinct ride IDs. No substantial reuse, outward transfer or duplicate was confirmed. Coaster indexes served as discovery only. https://irp.cdn-website.com/9bdc5601/dms3rep/multi/opt/les-planards-ete-2022_page-0002-1024x725-1920w.jpg · https://www.planards.fr/attractions/ · https://www.planards.fr/hiver/parc-attraction-chamonix/ · https://www.ccomptes.fr/sites/default/files/2024-02/ARA202386.pdf#page=68
- Model and measurements: sources and fields on each ride record document the supported installation facts. The current Wiegand is mapped to the Alpine Coaster family and the record retains both reported lengths with the OSM course check and likely measurement boundary. Sunkid’s installation and model evidence supports Butterfly, Nautic Jet and trackless Loopi. Simple games have activity records. Undocumented makers for the carousel, Kiddy Ride, Mini Motos and original summer toboggan remain unknown. The four-seat Komet is identifiable on the current and historical directories, while its precise builder, height limits and first season remain open.
- Open historical checks: the shared France backlog records the dated SkyDive identification, conflicting current zip-line references, and the historical adventure course and panoramic tower. No dated evidence established removal or transfer of those units. Older indoor play and games/animal amenities are in the park research note. Later inventories show the ski concession rather than amusement use for the chairlift. None of these retrospective gaps changes the present map or park identity. The starting European research row and resolved grouped ride lead have been reconciled.

- Commons: opened the Park Desk candidate files for the park, playground and old luge. Commons name search returned a service error, so used search-engine queries by site, aliases and attraction names, Commons categories, and direct geosearch around the park and track. Visually screened 23 nearby candidate thumbnails, including the 2008 chalet, Montenvers trains, paragliders and mountain views. None showed a verifiable park, ride or amenity subject. The 24 July 2019 Nautic Jet image from category search shows the same red one-seat boat, ramp and pool featured in Sunkid’s installation reference. The file page, actual thumbnail and original were verified with the Commons inspector and local importer. The importer found no existing URL/SHA-1 match. Used it for the present Nautic Jet installation only. Rémi Moreels, CC BY-SA 4.0, `/uploads/130d9903-2eba-4053-8335-4e12ebb20746.jpg`. https://commons.wikimedia.org/wiki/File:The_Nautic_Jet_ride_at_the_Planards_Chamonix_Amusement_Park_in_France..jpg
- Seasonal scope: the Halloween scavenger hunt and decoration programme has its own event. Ski-and-coaster evening openings are extended operating hours for existing activities. https://www.planards.fr/hiver/blog-actualites/

## Assignment summary

Assignment base `fc3d81fb3e4547d68d5fda498e1279f3235776dd`.
Attractions at this park: 14 (12 operating, 1 removed, 1 sbno). Transfers to other parks: 0.
- `.oadb-agent/reports/unmatched-rides` — 0 added, 1 modified, 0 deleted
- `.oadb-agent/research-notes` — 1 added, 1 modified, 0 deleted
- `public/uploads` — 1 added, 0 modified, 0 deleted
- `src/content/attractions` — 14 added, 0 modified, 0 deleted
- `src/content/destinations` — 1 added, 0 modified, 0 deleted
- `src/content/events` — 1 added, 0 modified, 0 deleted
- `src/content/images` — 1 added, 0 modified, 0 deleted
- `src/content/organizations` — 2 added, 0 modified, 0 deleted
- `src/content/parks` — 0 added, 1 modified, 0 deleted
- `src/content/restaurants` — 1 added, 0 modified, 0 deleted
- `src/content/rideModels` — 1 added, 0 modified, 0 deleted
- `src/content/shops` — 1 added, 0 modified, 0 deleted

`pnpm check` passed.
