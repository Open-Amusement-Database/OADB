# Park research

## Establish identity and scope

- Resolve the entity under current, former, local-language, and stylized names. Distinguish a resort/destination from its parks, districts, hotels, and other child entities.
- For the English directory, store the operator’s English name in `name`. If the operator publishes only the local form, look for an established Latin-script name in a tourism authority or period source, then a romanization based on a documented reading. Keep the local spelling as `name` when the Latin form is uncertain. Check the exact venue and period, especially for a park inside a larger resort or a renamed site.
- Store a distinct, sourced local spelling in `localName`, for example `Tokyo Disneyland` and `東京ディズニーランド`. Omit the optional field when both spellings are the same. Cite the source for each newly supplied spelling and identify an editorial romanization as such. Keep IDs and slugs stable. Use dated name history for actual rebrands.
- Identify the current operator and owner separately. Build dated history for openings, closures, rebrands, acquisitions, operator changes, and boundary/scope changes rather than flattening them into current fields.
- Establish the operator role from park-management statements, visitor contracts, or relevant registry evidence. Website ownership or privacy-controller status alone establishes neither park operation nor ownership. Reconcile legal-name variants using jurisdiction and registration number where available; a name variation alone does not justify a new organization, merge, or rename.
- For current legal relationships, record the document date and why it remains applicable (for example, the live official visitor-terms page links it). A search-engine crawl date is not the date the legal fact was verified or changed. Keep historical evidence and current applicability distinct.
- Use the matching OpenStreetMap feature as the canonical source for coordinates and administrative hierarchy. Prefer a reverse lookup of already verified coordinates over a name search. Request English (`name:en`) labels consistently for OADB's English-language display, falling back to OSM's default name only when no English label exists. Preserve country-to-local ordering and country-specific `admin_level` semantics; never infer that a particular numeric level has the same meaning in every country.
- When a reverse lookup lands on a path, toilet, shop, or a different postal label, inspect the named park feature itself. Match its name, feature type, and locality to the operator or municipal source. For a mapped area, choose a representative point inside the actual polygon, respecting holes and separate components. A reverse lookup can identify an internal amenity even for a correct point.
- Match the footprint to the record’s scope and dates. Tokyo Dome City and its amusement park have separate boundaries. For redeveloped sites such as Toshimaen, check an operating-period map and cite the dated feature version. For an indoor park or multi-site resort, a documented host building or visitor entrance can represent the location when the source identifies it explicitly. Explain what the pin represents. If the match remains uncertain, record the candidate, the ambiguity, and the evidence needed in the research backlog.
- When OpenStreetMap returns no feature for the park name, local spelling, or address, search GeoNames with those same queries before recording the location as `notFound`. Accept a feature whose name, place, and type match the venue; parks are often feature code `L.PRK`. Store its coordinate, cite the GeoNames feature page, and credit GeoNames under CC BY 4.0. Take `administrativeHierarchy` from an OpenStreetMap reverse lookup of that coordinate, and state that the stored pin is the GeoNames point.
- For a historical park whose exact site remains unknown, choose a representative point within the narrowest area supported by the evidence. For example, match a named stretch of road and a nearby landmark to a dated map. Set `geo.approximate: true`, cite the location clues and map in `sources`, and explain what the point represents. Keep the address and administrative hierarchy at the supported level. If the evidence cannot distinguish an area, leave the coordinates unresolved.
- Track the exact site in `.oadb-agent/research-notes/<park-id>.md` with the evidence, remaining uncertainty and a way to verify it. Once the site is confirmed, update the point and sources, remove `geo.approximate` and close the note. Omit the flag for a representative point inside a verified park footprint.
- Verify relationships from the subject side: destination membership, parent district, operating organization, and physical location. Keep marketing groupings distinct from legal ownership and operation.

## Search the estate

Track coverage during research; reconcile remaining work into the backlog using `SKILL.md`:

1. Start with official park and operator pages, maps, accessibility guides, press releases, annual reports, and archived versions.
2. Search local-language news, government/planning records, tourism bodies, trade press, and established regional enthusiast sources for omitted history and former entities.
3. Search districts, restaurants, shops, hotels, and other amenities to the depth required by the request.

## Reconcile the attraction inventory

1. Build a roster for each park from the official attraction directory and a complementary source such as the current visitor map, accessibility guide, or height chart. If an official source is missing or inaccessible, use the best available fallback and record the gap. Check seasonal event programmes for visiting rides and, where concessions operate, independent operators’ rosters for both permanent and temporary attractions. Distinguish partner listings using the [ride ownership and operation checks](ride-research.md#identify-ride-owners-and-operators). Check entertainment and games pages when those experiences are in scope. Review recent dated operator news for openings, replacements, and seasonal attractions that visitor lists may omit. Follow announcements through later updates and use linked official social accounts when they fill a gap. For historical scope, use sources from the relevant period.
2. Compare the roster with all OADB records for the park, including drafts and attractions whose history places them there. For a possible hire or return, [trace the travelling unit](ride-research.md#trace-travelling-rides) across the entire collection, including rides without a park. For a possible transfer, follow the [relocation procedure](ride-research.md#trace-relocations) before counting or adding a ride. Match by identity, local and former names, and operating period. Account for each unmatched entry in either direction as a missing record, rename, relocation, temporary appearance, replacement, status discrepancy, exclusion with a reason, or unresolved lead. Corroborate closures and removals independently of a listing's omission.
3. Once every candidate has an outcome, fill the requested fields for the reconciled population. For audits that authorize edits, compare the confirmed rides with the park listing generated from public records. Account for each missing ride by applying the [ride publication rule](../SKILL.md#apply-the-supported-subset) or documenting why it remains hidden. Archive the park, scope, date checked, source URLs and editions when available, and coverage gaps with the audit report. Carry unresolved leads and supported additions outside the assignment into the existing backlog. When prioritizing parks for a broader audit, use recorded coverage to find operating parks whose rosters have never been checked, including parks with existing attractions.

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

- Identity, alternate names, Wikidata ID, and current status. Set `seasonal: true` on parks, waterparks, or attractions only when they open for a specific holiday, festival, or short themed season (such as Christmas or Halloween), not for regular off-season winter closures; omit `seasonal` otherwise.
- Full postal address, country, first-level administrative region, coordinates, timezone, and administrative hierarchy.
- Official website and useful official links.
- Current immediate operator, direct owner, and ultimate owner as separate relationships.
- Public opening, closure, rebrand, acquisition, ownership, and operator history.
- Area and attendance when reliable evidence exists.
- Destination, district, organization, image, and other related-entity relationships.
- Eligible Commons images.
- Attraction and amenity inventory only when included in the assignment.

Use the evidence outcomes in `SKILL.md` for each in-scope lane. Existing nonempty fields are not automatically confirmed. Missing optional evidence can remain unresolved while independent supported changes are applied.

When OpenStreetMap supplies a hierarchy, store it in `administrativeHierarchy` and remove the legacy `administrativeRegionLevel1` field. A fixed English label prevents one boundary from being split into groups such as `Vlaanderen`, `Flanders`, and `Flemish Region`. Keep the OSM feature URL in `sources`, identify OpenStreetMap contributors, and state that the hierarchy is ODbL data. Reuse this evidence for an in-scope destination at the same verified location. Report out-of-scope inconsistencies rather than silently expanding the assignment.

The public `nominatim.openstreetmap.org` service is suitable only for interactive lookups and small, bounded one-off audits. Before using it, read its current usage policy. Use one machine and one sequential worker, send the repository's identifying User-Agent, make no more than one request per second, cache every response, and do not repeat cached queries. Do not use the public endpoint for a recurring job, a large systematic sweep, a grid query, or a complete-area extraction; use a self-hosted Nominatim instance, an OSM extract, or another provider whose reuse and access terms have been approved. Record the chosen service and compliance decision in the audit report.

When ownership or operation is in scope, research it even when the brand makes the relationship seem obvious. Prefer the immediate legal entities, add an ultimate parent when supported, and create only complete related organization records. A name mentioned only in limitations does not complete the lane.

## Assess publishability

A park is **publishable** when the researched record is trustworthy and useful as a public park page. This is an editorial judgment using the existing `draft` flag, not a new content field. After a full park enrichment, check all of these criteria against the final records and evidence:

- **Identity and status:** the park is unambiguously identified, its name and current status are supported, and its identity is distinct from a resort, another park, or a predecessor. Planned and former parks can qualify when represented accurately.
- **Geography:** sourced coordinates and a real `address.countryCode` are present, with the applicable first-level boundary in `administrativeHierarchy`. A documented, flagged estimate qualifies for a historical park. Resolve placeholders such as `ZZ` and unknown hierarchies. When the jurisdiction has no applicable first-level division, document `notApplicable`. Before publishing the first park in a country, verify its OSM boundary semantics and ensure `firstLevelAdminLevelByCountry` in `src/lib/entity-display.ts` uses the correct `admin_level`; add a focused grouping test if the mapping changes.
- **Research coverage:** every applicable lane in “Complete each park” has an evidence outcome, including a Commons search; none remains `notInvestigated`. Reconcile attraction and amenity inventories only when included in the assignment. A park-only enrichment does not require an exhaustive estate inventory.
- **Evidence and integrity:** factual claims have eligible supporting sources, references resolve to the intended entities, and included images have verified provenance. Resolve gaps or contradictions that would materially misidentify or misrepresent the park. Optional facts may remain absent or explicitly uncertain after the prescribed search: unavailable attendance, area, exact historical dates, legal ownership details, or a suitable Commons image need not block publication. Explain why each remaining limitation is nonblocking; schema validity or an empty backlog alone is insufficient.
- **Validation:** the final diff has been reviewed and `pnpm check` passes with the proposed publication change.

For a full park enrichment that authorizes content edits, set `draft: false` when these criteria pass, including for an existing draft, without a separate confirmation. Keep a new or existing draft at `draft: true` if a criterion fails, and retain concrete publication blockers in the research backlog. If validation fails after changing the flag, resolve it before leaving a previously draft park published. Preserve an explicit user instruction to keep the park in draft. Research-only runs report readiness without changing content; targeted corrections and partial audits preserve existing publication state. An already published park with gaps remains published unless unpublishing was requested; report the gaps.

Report the publication decision, a brief rationale, and remaining blockers or nonblocking limitations. Keep the assessment in the final report or existing audit artifact, and only unresolved actionable follow-ups in the backlog.

## Complete the branch

Account for every entity in the requested scope as confirmed, corrected, newly proposed, conflicting, or unresolved.

For scripted hierarchy updates, run `pnpm location:parks -- --help`. Select explicit park file stems and preview before `--apply`. `--all` requires an explicit alternative endpoint. A dry run still uses the network/cache; only content writes are suppressed.
