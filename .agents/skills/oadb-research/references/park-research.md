# Park research

## Establish identity and scope

- Resolve the entity under current, former, local-language, and stylized names. Distinguish a resort/destination from its parks, districts, hotels, and other child entities.
- Identify the current operator and owner separately. Build dated history for openings, closures, rebrands, acquisitions, operator changes, and boundary/scope changes rather than flattening them into current fields.
- Use the matching OpenStreetMap feature as the canonical source for coordinates and administrative hierarchy. Prefer a reverse lookup of already verified coordinates over a name search. Request English (`name:en`) labels consistently for OADB's English-language display, falling back to OSM's default name only when no English label exists. Preserve country-to-local ordering and country-specific `admin_level` semantics; never infer that a particular numeric level has the same meaning in every country.
- Verify relationships from the subject side: destination membership, parent district, operating organization, and physical location. Keep marketing groupings distinct from legal ownership and operation.

## Search the estate

Build a **ledger** before concluding the research:

1. Start with official park and operator pages, maps, accessibility guides, press releases, annual reports, and archived versions.
2. Search local-language news, government/planning records, tourism bodies, trade press, and established regional enthusiast sources for omitted history and former entities.
3. For inventory audits, reconcile the repository against at least the current official attraction list or map and a historical/discovery source. Track renamed, relocated, seasonal, closed, and removed attractions explicitly.
4. Search districts, restaurants, shops, hotels, and other amenities only to the depth required by the request; do not turn an attraction audit into an unbounded estate census.

## Complete each park

For every added or updated park, account for each applicable lane:

- Identity, alternate names, Wikidata ID, and current status.
- Full postal address, country, first-level administrative region, coordinates, timezone, and administrative hierarchy.
- Official website and useful official links.
- Current immediate operator, direct owner, and ultimate owner as separate relationships.
- Public opening, closure, rebrand, acquisition, ownership, and operator history.
- Area and attendance when reliable evidence exists.
- Destination, district, organization, image, and other related-entity relationships.
- Eligible Commons images.
- Attraction and amenity inventory only when included in the assignment.

Classify every lane as `applied`, `alreadyComplete`, `notApplicable`, `notFound`, or `reviewRequired`. A blank optional field is not a research result: record `notFound` with the sources and search paths checked. A worker may apply an otherwise complete park when an optional lane is explicitly `notFound` or `notApplicable` and no ambiguity remains.

Treat country and administrative hierarchy as a publication gate. Set `address.countryCode` to the sourced ISO 3166-1 alpha-2 code and require the applicable first-level boundary in `administrativeHierarchy`. Resolve placeholders such as `ZZ` and unknown hierarchies before applying a park change. When the jurisdiction has no applicable first-level division, record `notApplicable` instead of inventing one.

When OpenStreetMap supplies a hierarchy, store it in `administrativeHierarchy` and remove the legacy `administrativeRegionLevel1` field. A fixed English label prevents one boundary from being split into groups such as `Vlaanderen`, `Flanders`, and `Flemish Region`. Keep the OSM feature URL in `sources`, identify OpenStreetMap contributors, and state that the hierarchy is ODbL data. If the target shares a site and coordinates with a destination, keep their hierarchy synchronized.

Before publishing the first park in a country, verify the country's first-level OSM boundary semantics and ensure `firstLevelAdminLevelByCountry` in `src/lib/entity-display.ts` maps that country to the correct `admin_level`. Add a focused grouping test with the mapping.

The public `nominatim.openstreetmap.org` service is suitable only for interactive lookups and small, bounded one-off audits. Before using it, read its current usage policy. Use one machine and one sequential worker, send the repository's identifying User-Agent, make no more than one request per second, cache every response, and do not repeat cached queries. Do not use the public endpoint for a recurring job, a large systematic sweep, a grid query, or a complete-area extraction; use a self-hosted Nominatim instance, an OSM extract, or another provider whose reuse and access terms have been approved. Record the chosen service and compliance decision in the audit report.

Research ownership and operation even when the park brand makes the relationship seem obvious. Prefer the immediate legal entities, add an ultimate parent when supported, and create only complete related organization records. A name mentioned only in limitations does not complete the lane.

## Complete the branch

Account for every entity in the requested scope as confirmed, corrected, newly proposed, conflicting, or unresolved. For inventory audits, include repository-only and source-only records in the ledger, explain mismatches, and avoid treating a missing official listing as proof of removal without corroboration.
