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

## Complete the branch

Account for every entity in the requested scope as confirmed, corrected, newly proposed, conflicting, or unresolved. For inventory audits, include repository-only and source-only records in the ledger, explain mismatches, and avoid treating a missing official listing as proof of removal without corroboration.

Treat location completeness as a publication gate for every added or updated park. Set `address.countryCode` to the sourced ISO 3166-1 alpha-2 code and set `administrativeRegionLevel1` to the sourced first-level region name and Wikidata ID so country and region listings can group the park. Resolve placeholders such as `ZZ` or unknown regions before applying the park change. When the jurisdiction has no applicable first-level division, document that limitation instead of inventing one.
