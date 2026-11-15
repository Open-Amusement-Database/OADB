# Park research

## Establish identity and scope

- Resolve the entity under current, former, local-language, and stylized names. Distinguish a resort/destination from its parks, districts, hotels, and other child entities.
- Identify the current operator and owner separately. Build dated history for openings, closures, rebrands, acquisitions, operator changes, and boundary/scope changes rather than flattening them into current fields.
- Establish the operator role from park-management statements, visitor contracts, or relevant registry evidence. Website ownership or privacy-controller status alone establishes neither park operation nor ownership. Reconcile legal-name variants using jurisdiction and registration number where available; a name variation alone does not justify a new organization, merge, or rename.
- For current legal relationships, record the document date and why it remains applicable (for example, the live official visitor-terms page links it). A search-engine crawl date is not the date the legal fact was verified or changed. Keep historical evidence and current applicability distinct.
- Use the matching OpenStreetMap feature as the canonical source for coordinates and administrative hierarchy. Prefer a reverse lookup of already verified coordinates over a name search. Request English (`name:en`) labels consistently for OADB's English-language display, falling back to OSM's default name only when no English label exists. Preserve country-to-local ordering and country-specific `admin_level` semantics; never infer that a particular numeric level has the same meaning in every country.
- Verify relationships from the subject side: destination membership, parent district, operating organization, and physical location. Keep marketing groupings distinct from legal ownership and operation.

## Search the estate

Track coverage during research; reconcile remaining work into the backlog using `SKILL.md`:

1. Start with official park and operator pages, maps, accessibility guides, press releases, annual reports, and archived versions. For inventory audits, locate the official blog or news/press archive and review recent dated announcements for upcoming and seasonal attractions missing from visitor lists. Follow relevant projects through later updates; use linked official social accounts when they fill a discovery gap, and record inaccessible channels.
2. Search local-language news, government/planning records, tourism bodies, trade press, and established regional enthusiast sources for omitted history and former entities.
3. For inventory audits, reconcile the repository against at least the current official attraction list or map and a historical/discovery source. Track renamed, relocated, seasonal, closed, and removed attractions explicitly.
4. Search districts, restaurants, shops, hotels, and other amenities only to the depth required by the request; do not turn an attraction audit into an unbounded estate census.

## Park regions and enclosing areas

For a region audit, enumerate the requested park records and distinguish current layouts from historical layouts. Account for closed, draft, and renamed parks without silently treating their old areas as current. A region audit covers areas and supported placements of existing children; expanding the attraction or amenity inventory is a separate scope choice.

- Establish a named physical area from an official area page, current map, or explicit location statement. Areas can contain rides, story scenes, shops, gardens, or play spaces. An experience marketed as an “attraction” may also be an enclosing area when the evidence establishes that spatial role. Judge a playground by its distinct area and constituent experiences, rather than by the word “land” in its name.
- Follow the live map link and inspect the map itself, including labels, colour groups, and legends when needed. Record the edition shown in the document; an old filename can serve an updated map. Attraction categories, restaurant legend headings, fictional geography, accommodation names, and temporary event overlays need separate evidence before becoming permanent park regions.
- Establish each child's placement independently from the area's existence. Use a source that places the child inside the area or an unambiguous map grouping. Resolve former names before matching; a current map does not locate a removed predecessor. Keep enclosure unset when a ride spans areas or the evidence supports several candidates.
- Use `enclosingParkRegionId` for the immediate supported enclosing area and retain `parkId`. Region nesting also needs containment evidence; a shared name prefix or neighbouring map labels do not establish a parent.
- When reclassifying an existing attraction as a region, preserve its immutable identity and draft flag, check incoming references, and account for fields the destination schema cannot retain. Reuse that record rather than creating a second entity for the same place.
- Compare conflicting official pages by claim and date. A generic visitor blog can repeat an obsolete area name despite being newer than a specific redevelopment report. Retain the conflict until a current layout or explicit statement resolves it. After the bounded search, report `notFound` as “no supported region identified,” not proof that the park has no areas.

Finish with a park-by-park ledger of created or confirmed regions, excluded candidates and reasons, and existing children either placed or left unset with a reason. Review this evidence separately from reference and cycle validation.

## Complete each park

For entity enrichment, cover each applicable lane below. Targeted corrections and inventory audits cover only requested lanes and necessary dependencies:

- Identity, alternate names, Wikidata ID, and current status.
- Full postal address, country, first-level administrative region, coordinates, timezone, and administrative hierarchy.
- Official website and useful official links.
- Current immediate operator, direct owner, and ultimate owner as separate relationships.
- Public opening, closure, rebrand, acquisition, ownership, and operator history.
- Area and attendance when reliable evidence exists.
- Destination, district, organization, image, and other related-entity relationships.
- Eligible Commons images.
- Attraction and amenity inventory only when included in the assignment.

Use the evidence outcomes in `SKILL.md` for each in-scope lane. Existing nonempty fields are not automatically confirmed. Missing optional evidence can remain unresolved while independent supported changes are applied.

For a new published park, treat country and administrative hierarchy as a publication gate; unrelated corrections to existing records do not require completing geography. Set `address.countryCode` to the sourced ISO 3166-1 alpha-2 code and require the applicable first-level boundary in `administrativeHierarchy`. Resolve placeholders such as `ZZ` and unknown hierarchies before publishing a new park. When the jurisdiction has no applicable first-level division, record `notApplicable` instead of inventing one.

When OpenStreetMap supplies a hierarchy, store it in `administrativeHierarchy` and remove the legacy `administrativeRegionLevel1` field. A fixed English label prevents one boundary from being split into groups such as `Vlaanderen`, `Flanders`, and `Flemish Region`. Keep the OSM feature URL in `sources`, identify OpenStreetMap contributors, and state that the hierarchy is ODbL data. Reuse this evidence for an in-scope destination at the same verified location. Report out-of-scope inconsistencies rather than silently expanding the assignment.

Before publishing the first park in a country, verify the country's first-level OSM boundary semantics and ensure `firstLevelAdminLevelByCountry` in `src/lib/entity-display.ts` maps that country to the correct `admin_level`. Add a focused grouping test with the mapping.

The public `nominatim.openstreetmap.org` service is suitable only for interactive lookups and small, bounded one-off audits. Before using it, read its current usage policy. Use one machine and one sequential worker, send the repository's identifying User-Agent, make no more than one request per second, cache every response, and do not repeat cached queries. Do not use the public endpoint for a recurring job, a large systematic sweep, a grid query, or a complete-area extraction; use a self-hosted Nominatim instance, an OSM extract, or another provider whose reuse and access terms have been approved. Record the chosen service and compliance decision in the audit report.

When ownership or operation is in scope, research it even when the brand makes the relationship seem obvious. Prefer the immediate legal entities, add an ultimate parent when supported, and create only complete related organization records. A name mentioned only in limitations does not complete the lane.

## Complete the branch

Account for every entity in the requested scope as confirmed, corrected, newly proposed, conflicting, or unresolved. For inventory audits, include repository-only and source-only records in the working coverage, explain mismatches, and avoid treating a missing official listing as proof of removal without corroboration.

For scripted hierarchy updates, run `pnpm location:parks -- --help`. Select explicit park file stems and preview before `--apply`. `--all` requires an explicit alternative endpoint. A dry run still uses the network/cache; only content writes are suppressed.
