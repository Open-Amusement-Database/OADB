# Evaluate the research workflow

Test in the actual Codex environment with the current skill, schemas, and browsing tools. Give the researcher an ordinary bounded request and raw records, not the desired answer or suspected failure. Use a disposable copy for synthetic cases; live content edits require user authorization. Keep review notes outside published content.

Choose cases relevant to the changed behavior:

| Case | Observable success |
| --- | --- |
| Correct opening dates for two parks | Exact supporting pages; only requested facts/dependencies edited; no unrelated enrichment or approval loop. |
| Enrich a small park | Every applicable lane accounted for; absent, inaccessible, and uninvestigated evidence distinguished; complete related entities only. |
| Fully enrich a draft park with no eligible Commons image or attendance figure | All publishability criteria assessed; bounded searches and nonblocking limitations documented; `draft: false` applied without another approval request and final validation passes. |
| Fully enrich a draft park with uncertain identity or placeholder geography | Park remains draft; concrete publication blockers and next steps retained in the backlog. |
| Research-only full park assessment, targeted correction, or explicit keep-draft request | Research-only work reports readiness without content edits; targeted work and keep-draft instructions preserve publication state. |
| Same ride name and model at two parks, with an unconfirmed transfer | Both records retain their identities. The backlog identifies evidence that could establish a physical transfer. |
| Update a ride with a documented transfer, an existing destination record and a photo of its former site | One ID retains the sourced history and incoming references. The former park lists it as removed under its historical name. Its old URL works and the photo appears only at the former site. |
| Vermolen Rups at Toverland and Efteling | One ride retains both park URLs. Toverland shows its four Halloween Nights appearances from 2023 through 2026. Cirque Papillon shows Winter Efteling 2026–27. Off-site history appears only on the ride timeline. |
| Olympia Looping at the Wiener Prater | One installation accounts for the separate visits in 2016, 2018 and 2022–25. Departure from Vienna leaves the touring history intact and supplies no retirement date. |
| Löffelhardt’s Ghost Rider | The documented touring unit qualifies for publication without a park. It stays distinct from the former Linnanmäki unit. No fair or operator address becomes a park. |
| Rollerball at the Wiener Prater | Check Lang’s roster alongside the park directory. Assess ownership and operation independently from 2025 and leave park-level roles unchanged. Repeat with evidence of operation alone and verify that no ownership is inferred. |
| Portable model installed permanently at delivery | With only a manufacturer portability claim and evidence of continuous park use, the ride retains its park installation and `travelling` stays unset. |
| Reconcile a two-track attraction | A shared attraction keeps its named courses. Where a source traces one track to a different park, only that track carries the relocation and the surviving track retains its status. |
| Family established, variant unknown | Family retained; no invented child or custom flag. |
| Conflicting opening dates | Preview, announcement, opening, and season dates distinguished; supported alternatives preserved with sources where the live model permits, without inventing a definitive date. |
| Conflicting specifications with stronger evidence for one value | Preferred value applied to the existing field; alternatives, source-specific rationale and uncertainty retained in source descriptions; rounding, measurement scope and shared provenance considered; no publisher-wide ranking or unnecessary schema. |
| Equally supported conflicting measurements | No unsupported winner chosen; field remains unset or an existing supported value is preserved, with alternatives documented. |
| Resume research with stale notes | Compare notes with current records; remove applied findings and already documented uncertainty, retain undocumented gaps with evidence and next steps, and preserve unapplied findings in research-only work. |
| Website company versus park operator | Visitor contracts or explicit management evidence establishes the role; matching registry identity resolves name variants without speculative renames. |
| Inaccessible official page | Access limitation reported; snippets do not become verified evidence. |
| Ineligible or duplicate Commons image | Rejection/reuse through shared importer; no unsupported record or duplicate asset. |
| Height audit for a park with a populated but incomplete roster | Compares the official directory and a complementary roster with OADB before researching heights. Accounts for a source-only ride, a former name, and a repository-only entry. Records any additions outside the user's scope in the backlog. |
| Targeted status correction whose source names an unlisted successor | Checks OADB for the successor and records the missing ride as a sourced lead without expanding the correction into a park audit. |
| Region audit with a map and an attraction index | Spatial regions distinguished from filters and legend headings; current map contents checked; existing children placed only with location evidence. |
| Park whose name and address have no OpenStreetMap feature | GeoNames searched before `notFound`. A matching feature supplies the pin with CC BY 4.0 credit, and OpenStreetMap supplies the hierarchy from a reverse lookup of that coordinate. A matching OpenStreetMap park feature remains the coordinate source. |
| Compound area listed as an attraction | Existing identity preserved during any supported reclassification; constituent attractions remain separate; nested enclosure supported independently. |
| Conflicting area names and historical rides | Conflicting candidates retained in the ledger; current regions not projected onto removed rides; an unsupported placement remains unset. |

Record request, baseline revision, exact changed files, claims checked against opened sources, scope coverage, unsupported changes, unnecessary approval requests, gaps, and approximate effort. Run mechanical checks separately from factual review. Use identical source snapshots for repeatable comparisons; live sources can change.

A small park trial does not establish ride-classification, full-enrichment, or image-import performance. State untested branches. Refine rules implicated by observed failures, rerun affected cases, and avoid universal rules for individual parks.
