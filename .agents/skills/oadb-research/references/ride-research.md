# Ride research

## Build a candidate set

Treat the attraction's public name as a theme label until evidence shows it is a product name. Build a **fingerprint** and search outward:

1. Search the current and former attraction names with the park name, local-language variants, manufacturer, model, ride type, opening year, and terms such as brochure, catalog, technical data, manual, relocation, and sale.
2. Search official park/operator pages, press releases, planning or safety documents, manufacturer project/product pages, current and discontinued catalogs, archived manufacturer pages, trade publications, and established regional enthusiast sources.
3. Use specialist indexes—including RCDB, Coasterpedia, and regional ride databases—only under the evidence/reuse rules in `SKILL.md`. Use restricted databases to discover candidate names and search terms, then corroborate elsewhere.
4. Reverse-search from the physical fingerprint when name-first searches stall: motion and axis, platform geometry, vehicle or gondola count, seating orientation, capacity, dimensions, track/layout geometry and elements, opening era, serial/installation history, and distinctive visual components.
5. Compare candidates against manufacturer product families and discontinued products, not only current catalogs. Search likely competing manufacturers when a generic ride type has multiple suppliers.

Name collisions are expected. Scope every candidate to park, location, operating dates, and images before merging evidence.
Attraction identity is park-scoped, but IDs and filenames remain globally unique.

## Classify manufacturer and model

Classify each attraction as one of:

- **Exact variant**: evidence supports a standardized layout, configuration, generation, size, or named variant.
- **Model family**: manufacturer and family are supported, but no exact variant is established or the installation is bespoke.
- **Custom in a standardized family**: the family offers standardized children, evidence supports a bespoke installation, and the attraction should reference the parent with `customConfiguration: true`.
- **Conflicting**: credible evidence disagrees about manufacturer, family, or variant.
- **Unresolved**: no adequately supported manufacturer/model mapping was found.

Represent a broad manufacturer product family as a parent ride model. Represent standardized layouts, configurations, generations, sizes, and named variants as child ride models linked through `parentRideModelId`; never create a child for each bespoke installation. Reference the most specific supported child. A family with no standardized variants references the family directly without `customConfiguration`.

Track length alone corroborates but does not prove a standardized layout. Cross-check geometry/elements, dimensions, capacity, opening context, installation history, and manufacturer material. A specialist database designation such as an RCDB layout is a discovery lead until eligible evidence confirms it.

## Complete the branch

For an audit, create a **ledger** containing every in-scope non-draft attraction, including records with no existing `rideModelId` or manufacturer clue. Record current mapping, candidates considered, fingerprint, evidence quality, classification, proposed mapping, and residual uncertainty. The audit is complete only when every row is classified; report conflicting and unresolved rows rather than silently omitting them.
