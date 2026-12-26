# Ride research

## Build a candidate set

Treat the attraction's public name as a theme label until evidence shows it is a product name. Build a **fingerprint** and search outward:

1. Search the current and former attraction names with the park name, local-language variants, manufacturer, model, ride type, opening year, and terms such as brochure, catalog, technical data, manual, relocation, and sale.
2. Search official park/operator pages, press releases, planning or safety documents, manufacturer project/product pages, current and discontinued catalogs, archived manufacturer pages, trade publications, and established regional enthusiast sources.
3. Use specialist indexes—including RCDB, Coasterpedia, and regional ride databases—only under the evidence/reuse rules in `SKILL.md`. Use restricted databases to discover candidate names and search terms, then corroborate elsewhere.
4. Reverse-search from the physical fingerprint when name-first searches stall: motion and axis, platform geometry, vehicle or gondola count, seating orientation, capacity, dimensions, track/layout geometry and elements, opening era, serial/installation history, and distinctive visual components.
5. Compare candidates against manufacturer product families and discontinued products, not only current catalogs. Search likely competing manufacturers when a generic ride type has multiple suppliers.

Match claims to the physical unit, location and operating period they describe.

For rebuilds, apply the [attraction identity and circuit length rules](../../../../src/content/README.md#attractions-and-ride-models) before assigning specifications or splitting records.

## Trace travelling rides

1. During full enrichment, check for touring before, between and after park installations, including temporary hires. For targeted work, follow leads relevant to the requested facts. Search former touring names, showmen, family businesses and registration or serial numbers in local languages. Check operator histories, dated fair and park programmes, hire catalogues and specialist fairground publications.
2. Establish that this unit actually travelled. A portable model, hire offer or temporary installation alone leaves touring unconfirmed. Verify physical identity across appearances using the [relocation evidence rules](#trace-relocations). A returning event can hire a different unit each season.
3. For confirmed touring, record the supported periods, general areas and names in `travelling.description`, with `travelling.sources` and a documented touring name in `travelling.name` when known. Retain the history after the ride settles in a park. Temporary fairs stay outside the park directory. Record significant fair appearances and off-site photos on dated `history` events with `outsidePark: true`, keeping park transfers on their destination events.
4. With no documented park installation, use `attractionType: "ride"` and omit `parkId`. With park history, keep the latest park, local name, slug and installation status even after touring resumes. A removal describes departure from that park. Establish scrapping or retirement independently.
5. Keep one attraction ID across hires, returns and permanent moves. Follow [park changes](#trace-relocations) when the host changes. A booking establishes only the documented visit. For park events, record each supported edition in `eventAppearances`, link its `eventId` and known `eventRunId`, and set the appearance’s `parkId` for a former host. Distinguish announced and confirmed appearances. Use the ride’s documented operating dates and leave unknown dates unset. Record visits without a park event in dated history.
6. Verify that each park page links to the same ride, shows only its own appearances and excludes off-site history. Check the ride page for the full timeline and links back to each published installation.

## Identify ride owners and operators

For full enrichment and role research, investigate each role separately for the relevant period, including permanent concessions and seasonal hires. Check the operator’s own roster, contracts, acquisition reports and registration records. A park listing establishes presence. A company’s roster can include partners. Look for explicit evidence of who ran the ride and who owned it.

Use the attraction’s `operation` and `ownership` entries with the relevant `organizationId`, role-specific sources and supported `effectiveFrom` and `effectiveTo` dates. Use `notes` to distinguish park and touring roles. Reuse verified organizations. If a source names only a family or individual, preserve that attribution in sourced prose until the organization is established. Leave unsupported roles unset, even when the park’s own operator or owner is known.

## Trace relocations

1. Search across parks under the current and former ride names. Check both top-level `parkId` and park changes in `history`. Look for evidence that identifies the physical unit at both sites, such as a documented transfer or matching serial number. A shared name, model or compatible dates give you candidates. Keep uncertain matches separate and record what evidence would resolve them. Record storage or a parts sale as a sourced event when relevant. A former installation requires evidence that the attraction itself was installed there.
2. For a multi-course coaster presented as one attraction, keep its named `courses` together, as with Winja’s Fear & Force at Phantasialand. If one track moved independently, trace that track under its own attraction ID. At Bobbejaanland the left track of Speedy Bob became Vértigo in Madrid and the right track stayed. Assign each track only the history and photos supported for it.
3. For a confirmed transfer, reuse the established attraction ID and apply the duplicate-merge procedure in [the main workflow](../SKILL.md#apply-the-supported-subset) if both records exist. Keep the latest installation’s park, status and details at the top level. Record each supported move in chronological `history` with a change at `path: "parkId"`, using the former park ID as `oldValue` and the destination ID as `newValue`. When the name or slug changes with the move, record its old and new values on that event. Preserve sourced specifications and locations with the installation they describe. Record closure, transfer and reopening on their own dates when known. If the transfer date is unknown, a dated event placing the ride at its former park can establish that installation.
4. Identify the park depicted by each existing or newly selected photo. Put former-park photos in `imageIds` on a dated history event at that park. A transfer event belongs to the destination. Move a misassigned former-park photo out of the current gallery and clear or replace its top-level `primaryImageId` if needed. Keep uncertain photo placements in the backlog.
5. Verify the affected published park listings and detail URLs. Each former park should list the ride as removed under its historical name, link to its installation page and show only photos from that park. Check that the latest park shows its own status and photos, and that previously published links still resolve.

## Classify manufacturer and model

When a park credits several companies, check installation-specific sources for each role. Use `manufacturerIds` for documented ride manufacturers and `companiesInvolved` for roles such as supplier, designer or builder. A tender award identifies the contracted supplier. Assign component or manufacturing work when a source identifies who performed it. Preserve broader park credits in the source description.

Classify each attraction as one of:

- **Exact variant**: evidence supports a standardized layout, configuration, generation, size, or named variant.
- **Model family**: manufacturer and family are supported, but no exact variant or custom configuration is established. Reference the family without `customConfiguration`, even when standardized children exist.
- **Custom in a standardized family**: the family offers standardized children, evidence supports a bespoke installation, and the attraction should reference the parent with `customConfiguration: true`.
- **Conflicting**: credible evidence disagrees about manufacturer, family, or variant.
- **Unresolved**: no adequately supported manufacturer/model mapping was found.

Represent a broad manufacturer product family as a parent ride model. Represent standardized layouts, configurations, generations, sizes, and named variants as child ride models linked through `parentRideModelId`; never create a child for each bespoke installation. Reference the most specific supported model. Set `customConfiguration: true` only with affirmative evidence of a bespoke installation in a family with standardized children. Unknown variant does not mean custom. A family without standardized variants references the family directly without the flag.

Track length alone corroborates but does not prove a standardized layout. Cross-check geometry/elements, dimensions, capacity, opening context, installation history, and manufacturer material. A specialist database designation such as an RCDB layout is a discovery lead until eligible evidence confirms it.

## Complete the branch

For an audit, keep a working coverage table containing every attraction in the requested population, including records with no existing `rideModel` or manufacturer clue; include drafts when requested and otherwise state the published-only boundary. Record current mapping, candidates considered, fingerprint, evidence quality, classification, proposed mapping, and residual uncertainty. The audit is complete only when every row is classified; report conflicting and unresolved rows rather than silently omitting them. Reconcile remaining work into the backlog using `SKILL.md`.

For full attraction enrichment cover public identity, any park or district, [touring and temporary visits](#trace-travelling-rides), [owners and operators](#identify-ride-owners-and-operators), current status, opening/closure/relocation and modification history, manufacturer roles, supported technical specifications and units, official links, and Commons images. Model-only assignments cover classification and dependencies. Distinguish installation specifications from catalog maxima or other variants. Use the evidence outcomes in `SKILL.md` for missing or inaccessible information.
