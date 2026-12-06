# Efteling Holle Bolle Gijs installations

Checked 17 November 2026. Inventory of fixed paper-eating installations, including identifiable former installations. All records use the existing `attractions` collection with `attractionType: exhibit` and `parkId: q733234`. No schema or grouping changes.

## Applied records

| Installation | Status | OSM node | Latitude, longitude |
| --- | --- | --- | --- |
| Baby Gijsje (original) | removed | No verified object | Absent — historical site unverified |
| Baby Gijsje | operating | [697272374](https://www.openstreetmap.org/node/697272374) | 51.6533786, 5.047817 |
| Broeder Gijs | operating | [12301296656](https://www.openstreetmap.org/node/12301296656) | 51.6484068, 5.0490771 |
| Geeuwende Gijs | operating | [7170488298](https://www.openstreetmap.org/node/7170488298) | 51.6517406, 5.0486774 |
| Inca Gijs | operating | [5935155264](https://www.openstreetmap.org/node/5935155264) | 51.6476851, 5.0490795 |
| Kapitein Gijs | operating | [12919270421](https://www.openstreetmap.org/node/12919270421) | 51.6474895, 5.0528717 |
| Matroos Gijs | removed | No verified object | Absent — historical site unverified |
| Moeder Gijs met tweeling | operating | [5937502354](https://www.openstreetmap.org/node/5937502354) | 51.6525693, 5.0502206 |
| Nijltje in het Teiltje | operating | [5935209320](https://www.openstreetmap.org/node/5935209320) | 51.6519063, 5.0534524 |
| Oompje Gijs | operating | [5935209319](https://www.openstreetmap.org/node/5935209319) | 51.6481247, 5.0468534 |
| Opa Gijs | operating | [7170488297](https://www.openstreetmap.org/node/7170488297) | 51.6508402, 5.0459777 |
| Speeltuin Gijs | operating | [5937495296](https://www.openstreetmap.org/node/5937495296) | 51.652484, 5.0492283 |
| Visje Gijs | defunct | No verified object | Absent — historical site unverified |
| Wagen Gijs | operating | [5937495297](https://www.openstreetmap.org/node/5937495297) | 51.6494879, 5.0476599 |

## Identity decisions

- Removed the collective `efteling-holle-bolle-gijs` record after a repository-wide reference search found no consumers. Its official source and explanation of the paper-eating function are retained on the individual records. Its ID was not reassigned to a different subject.
- Moeder Gijs and her twins form one installation; OSM maps it as Moeder Gijs. Individual characters are not separate physical attractions.
- Oompje Gijs is the same installation as Tiroler Gijs, with a 2020 rename in history. The original opening is 1988; OSM's 2020 start tag describes the renamed version.
- Kapitein Gijs / Boekanier Gijs remains one installation across its move to Ruigrijk in 2016.
- Baby Gijsje in Kindervreugd (2007) is distinct from the original figure removed in 2000. Matroos Gijs is removed, while Broeder Gijs is a different figure occupying the reused house.
- Inca Gijs remains one installation across its 2026 replacement at the same location. A [March 2026 report](https://www.looopings.nl/weblog/31863/Terug-van-weggeweest-Efteling-papiervreter-Inca-Gijs-staat-weer-bij-de-Pirana.html) confirms the replacement is working; this is more than an announcement.
- Visje Gijs is recorded as a defunct paper eater. Its surviving sculpture is part of the existing De Wensbron exhibit, whose description and sources now explain that continuity. No Wensbron point was assigned to the former installation.
- Decorative depictions inside other attractions (Station Gijs, Diorama miniatures), exhibition replicas, mobile promotional copies and the Holle Bolle Ballentent game are not separate fixed paper-eating installations. They do not become extra current attractions in this change. The [official archive](https://www.efteling.com/nl/blog/historie/20190329-holle-bolle-gijs) distinguishes these other depictions from the paper eaters. This is not an inventory of every visual depiction of the character.

## OSM verification

Retrieved the current map XML from `https://api.openstreetmap.org/api/0.6/map?bbox=5.035,51.645,5.055,51.655`, then independently fetched the eleven named nodes with `/api/0.6/nodes?nodes=...`. Names, waste-basket tags, exact coordinates and nearby named landmarks match the installations described by Efteling and current reporting. Node URLs, versions and attribution are in each record. A compact snapshot is in [the preserved OSM snapshot](efteling-holle-bolle-gijs/osm-nodes.json).

All eleven current fixed installations have verified OSM locations. No centroids, approximations, or coordinates from a successor were used. The current extract contains no separate named former Baby Gijsje, Matroos Gijs or Visje Gijs object. Historical OSM versions were not reconstructed, so absence of a verified location is not a claim that such an object never existed. Overpass returned HTTP 406 or did not complete; the main API succeeded.

OSM data © OpenStreetMap contributors, licensed under [ODbL 1.0](https://www.openstreetmap.org/copyright).

## Remaining uncertainty

- Geeuwende Gijs opening: OSM says 1980, Parkplanet says 1969, and the Eftepedia discovery lead says 1979. No single year was applied. Moeder Gijs likewise has 1970/1971 evidence; its opening remains unset. These limitations are documented in record sources; archival evidence would resolve them.
- Visje Gijs closure: retained sourced 1982/1983 candidates, potentially reflecting last operating versus first inactive year.
- Historical coordinates for the three former installations remain absent. These require an identifiable historical OSM object or other eligible surveyed evidence.

## Access and reuse

Official Efteling articles and independent editorial reports support identities and changes. OSM is an approved ODbL source. Before systematic Eftepedia use, checked [robots.txt](https://www.eftepedia.nl/robots.txt) (normal lemma pages allowed; API and special routes disallowed) and [Colofon](https://www.eftepedia.nl/lemma/Colofon) (copyright retained; no blanket text/image reuse permission). Eftepedia was used for discovery and cross-check leads, not systematic import; new factual fields were supported by official pages, OSM and independent editorial reporting. No Eftepedia prose or images were copied. Existing Wensbron Eftepedia attribution was preserved.

## Validation

`pnpm check` passed: Astro checked 127 files with zero errors, warnings or hints; data validation passed for 6,812 entries across 15 collections. A focused check also confirmed all 14 records are exhibits, the eleven current locations exactly match the retrieved OSM nodes, the three historical records have no location, and the collective file is absent. `git diff --check` passed. Dependencies were installed with the frozen lockfile; no dependency files changed.

The remaining archival research lead is preserved in [research notes](efteling-holle-bolle-gijs/research-notes.md).
