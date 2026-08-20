# Park research

## Establish identity and scope

- Resolve the entity under current, former, local-language, and stylized names. Distinguish a resort/destination from its parks, districts, hotels, and other child entities.
- Identify the current operator and owner separately. Build dated history for openings, closures, rebrands, acquisitions, operator changes, and boundary/scope changes rather than flattening them into current fields.
- Prefer the matching OpenStreetMap feature for coordinates, address, and administrative hierarchy. Preserve country-to-local ordering and country-specific `admin_level` semantics.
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

Treat country and region as a publication gate. Set `address.countryCode` to the sourced ISO 3166-1 alpha-2 code and `administrativeRegionLevel1` to the sourced first-level region name and Wikidata ID. Resolve placeholders such as `ZZ` or unknown regions before applying a park change. When the jurisdiction has no applicable first-level division, record `notApplicable` instead of inventing one.

Research ownership and operation even when the park brand makes the relationship seem obvious. Prefer the immediate legal entities, add an ultimate parent when supported, and create only complete related organization records. A name mentioned only in limitations does not complete the lane.

## Complete the branch

Account for every entity in the requested scope as confirmed, corrected, newly proposed, conflicting, or unresolved. For inventory audits, include repository-only and source-only records in the ledger, explain mismatches, and avoid treating a missing official listing as proof of removal without corroboration.
