# Belgium and Netherlands ride statuses and locations

Checked 17 November 2026. Scope: all 816 explicitly classified ride records and ten unclassified legacy ride candidates in the current BE/NL park catalogue, including historical records and any drafts. These 826 records belong to 57 parks, of which 44 are operating or seasonal. Two entries in the starting population proved to be a show and an arcade.

Applied changes affect 128 attraction records: 123 retained records updated, four duplicate former-name/identity records consolidated, and the separate Mount Mara VR record removed. The subsequent identity pass consolidated Tornado into Balagos, Indiana River into Terra Magma, Monsieur Cannibale into Sirocco, and The El Paso Special into the Wikidata-backed El Paso identity (now named The El Paso Special). The 826-row coverage file preserves the starting audit population and records these dispositions.

| Change                                                         | Count |
| -------------------------------------------------------------- | ----: |
| Operating-status corrections on retained records               |    49 |
| Missing locations filled from named/identified OSM features    |    68 |
| Missing locations filled with documented shared-site estimates |     9 |
| Obsolete Wondergarden pins cleared pending relocation          |     3 |
| False ride classifications corrected                           |     2 |

[Per-record coverage and evidence](rides.tsv) accounts for every starting record. [Changed records](changes.json) lists the exact fields affected. Status outcomes are 766 confirmed, 49 applied, four merged, one excluded experience variant, five not found with the prior value retained, and one conflicting case retained with an explicit judgment. These outcomes describe the supported lifecycle interpretation; they do not certify that every current ride is available every day.

## Findings

- Robin Hood is removed as a separate operating installation and uses UNTAMED's OSM location as an approximate former-site pin. Walibi confirms that UNTAMED reused its structure. The direction of succession is Robin Hood → UNTAMED.
- Other stale operating entries included Aztec, Hudson Bay, Les Petits Chevaux, Tequila Ride, Black Hole, Notenkraker, Casa Rotativa, Rodeo Rider, Zeppelin, Spaceball, Paardjesbaan and Mississippiboot.
- The Bobbejaanland records imported as Niagara and Tornado describe the relocated installations formerly called Bobby Drop and Wervelwind there. Their park-era names and inactive statuses were corrected without replacing immutable IDs.
- Tornado was consolidated into the operating Balagos record, with a 2021 rename history item. Mount Mara was removed as a separate attraction because it was an optional VR experience on Revolution. Its evidence is retained in the [experience-variant research notes](../../research/attraction-experience-variants.md); Revolution remains operating.
- Thrillenium Ride and The Temple of Fear never opened. Their abandoned projects are marked defunct, with explicit descriptions that prevent an inference of past visitor operation. No cancellation field or schema change was introduced.
- Newer September reports supersede the original Bobbejaanland removal plan: Locomotion is being retained for relocation, as are Rode Baron and the Kettingmolen. Their old Wondergarden coordinates were preserved in source descriptions and cleared from the main location. Flying Orca was dismantled for sale; Convoy Trucks permanently ceased service and is for sale, but an exact physical departure is unverified. Big Bang has an extended coating-repair closure.
- Current operator pages confirm extended inactivity for SpringRide, Piraat Enterhaak and Nachtwacht-Flyer. Explicit winter schedules support seasonal operation for Boudewijn's outdoor rides, DippieDoe's seven outdoor rides, Hemelrijk's Familieachtbaan and Steinerbos Express. Steinerbos lists Eekie's Jeepsafari as closed without giving a reopening date or cause.
- Gold Rush at Bellewaerde was a stunt-and-dive production, now classified as theater and defunct. Lilly's Casino was an arcade, now classified as activity; its exact removal date remains unverified.
- Future closure announcements were not applied early: Loup-Garou remains operating pending its advertised final day on 3 January 2027. Toverland's replacement bobsled remains under construction, with no public opening inferred from an older projected date.

## Evidence and interpretation

Current operator directories, individual pages, opening-hours tables, maps and dated announcements were compared with the November 15–17 inventory and height-research caches. A further 78 previously uncached ride-specific URLs were retrieved. The automated closure-notice sweep covered 514 primary-source pages; notices were reviewed in context to exclude menu links, recommendations for other rides, ordinary weather interruptions and whole-park closing hours. Targeted 2026 closure searches covered every active park, followed by opening the substantive leads. Historical statuses also use the existing installation evidence and authoritative closure evidence for former parks. This pass did not exhaustively re-establish every historical operating date or relocation destination.

Current operator statements and dated reports quoting park spokespeople take precedence over older maps, stale ride pages and general directories. Later updates supersede earlier announcements: Locomotion's planned removal was reversed, and De Kwal reopened after its spring breakdown. Mondo Verde explicitly operates rides alternately during winter; a closed label there does not establish abandonment. A ride's omission from a current directory alone was not treated as proof of removal.

Operating is the regular-service lifecycle state, not a live open/closed feed. Seasonal denotes a supported recurring period of availability. SBNO is used for supported extended inactivity; for dismantled rides retained for relocation it is the available temporary-inactive state, with the physical situation explained in the sources. Defunct can describe an abandoned project; renames remain in the continuing attraction’s history, and optional VR modes are retained in research notes; removed requires evidence of physical removal where that correction was newly applied. Daily maintenance, weather and a park's closed hours do not automatically make a ride SBNO.

Six starting records retain an explicit status limitation in the coverage file: Dino's Rotsbaan's current operation; Tarantula Magica's reopening after older technical-closure reporting; the reason/duration of the temporary closed labels on SuperSplash, DinoSplash and Wickie The Battle; and the exact historical removal of the non-ride Lilly's Casino. No unsupported retirement or reopening was invented. Pending relocations, project openings and the unspecified Jeepsafari closure have additional concrete follow-ups.

## Location provenance

The existing November OSM audits supplied the cached features. No new Nominatim sweep was performed. Nodes use their mapped point; ways use the cached Overpass center. For segmented tracks and routes, a named ride feature, station, or explicitly described representative segment was selected. A coordinate for one segment is not asserted to be a centroid or entrance of the entire ride.

Shared-site estimates cite both the predecessor/successor evidence and the inherited OSM coordinate source. They are explicitly approximate, not surveyed historical footprints. These include Robin Hood/UNTAMED, Black Hole/Rioolrat, Thunder Loop/Gold Rush, Montezuma's Revenge/OerKracht, Tequila Ride/Tequila Taxi's, Ocean of Darkness/Passepartout Explorer, the intended Thrillenium foundations/Sledge Hammer, and the successive Toverland bobsled installations. Existing Pegasus coordinates and other valid existing pins were preserved.

Two different OSM station ways labelled Brazilian Buggies were not resolved confidently; neither was selected. OSM features that retain old ride names were not used as evidence that those rides still operate. Coordinates are © OpenStreetMap contributors and licensed under ODbL.

## Access and verification

Existing operator access/reuse checks were reused for the targeted factual research. Fresh robots checks allowed the additional Toverland, Bellewaerde, Drouwenerzand and Duinen Zathe ride URLs. Requests were cached and sequential within each host. Bobbejaanland Nostalgie's robots file and published webshop terms were inspected for the targeted historical checks. Only short factual summaries were applied; no third-party images, prose, or bulk database export was imported. Wikimedia facts and the prior approved OSM data were reused with source attribution.

`pnpm check` passed: zero Astro errors, warnings or hints; data validation passed for 5,864 entries across 15 collections. `git diff --check` passed. The focused data comparison also checks preserved IDs, slugs, park memberships and draft flags; permits only status, location and directly necessary identity/classification/evidence/history changes; verifies all 77 retained added coordinates; and confirms that only the three documented obsolete pins were cleared. The subsequent identity corrections consolidate four duplicate former-name/identity records and remove the Mount Mara experience variant. Rename histories and evidence are retained on canonical rides; Mount Mara’s evidence remains in research notes. The broader database pass also consolidates Dodonpa/Do-Dodonpa and four ordinary duplicate imports; see [identity merge dispositions](../attraction-identity-merges-2026-11-17.json).
