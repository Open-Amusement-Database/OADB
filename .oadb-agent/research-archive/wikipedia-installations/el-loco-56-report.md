# Mumbo Jumbo completion report

Research date 2026-11-15; branch codex/wikipedia-ride-installations.

## Exact changed files

- src/content/attractions/mumbo-jumbo-flamingo-land.json (new)
- src/content/organizations/ride-centerline.json (new)
- .oadb-agent/research-notes/wikipedia-el-loco-56.md (new)
- .oadb-agent/research-archive/wikipedia-installations/el-loco-56-report.md (new)

## Applied evidence

New park-scoped record, draft false, ID mumbo-jumbo-flamingo-land and Wikidata Q952128. Reuses park q114525 and manufacturer s-s-worldwide; preserves existing park draft flag and all concurrent changes.

Official current page https://www.flamingoland.co.uk/theme-park/thrill-rides/mumbojumbo/ supports status, manufacturer, park area, 122 cm restriction, 29.87 m height (98 ft), 32 km/h, 112-degree drop and two inversions. Conflicting G-force values are documented in source description and omitted numerically. Other rides’ cards were not mistaken for this ride’s specifications.

Official retrospective https://www.flamingoland.co.uk/blog/its-official-were-record-breakers/ (9 July 2009) confirms opening on 4 July 2009 and Guinness recognition. Designer primary source https://ridecenterline.com/wp-content/uploads/2016/10/RCLRideList-2016.pdf confirms family and four-passenger configuration. No substantiated permanent closure, relocation or modification found. The confirmed El Loco family relationship now references the shared s-and-s-el-loco model, with no customConfiguration flag. Ride Centerline is linked as designer for track, structure and trains/vehicles engineering. Missing numerical specifications remain in the backlog. Public prose contains no internal dependency commentary. The Lost Kingdom is represented in prose; no shared area created.

## Source coverage and access

Opened English, German and French articles: https://en.wikipedia.org/wiki/Mumbo_Jumbo_(roller_coaster), https://de.wikipedia.org/wiki/Mumbo_Jumbo, https://fr.wikipedia.org/wiki/Mumbo_Jumbo. Available Dutch translation https://nl.wikipedia.org/wiki/Mumbo_Jumbo_(achtbaan) failed twice. English record-end date differs from official/French date; official preferred. Manufacturer page https://www.s-s.com/ride-pages/el-loco inaccessible; designer primary evidence corroborates family. Local/enthusiast search included https://themeparkreview.com/forum/topic/27596-flamingoland-mumbo-jumbo-tr/ (403 direct fetch) and https://parkworld-online.com/new-ride-at-flamingo-land-mumbo-jumbo/ (fetch failed); snippets not sole evidence for applied facts.

RCDB and Coasterpedia appeared only as discovery results; no systematic extraction or exclusive factual reuse, so no database robots/reuse decision required. No Nominatim requests.

## Commons handoff

Preferred overview https://commons.wikimedia.org/wiki/File:Mumbo_Jumbo_overview.jpg — Martin Lewison, 2009-10-10, CC BY-SA 2.0, 3264 × 2448. Flickr source https://www.flickr.com/photos/milst1/4006119124; Commons license review 2011-09-30. File metadata confirms identity. Thumbnail fetch failed and original request yielded no viewable image in this tool session. Coordinator must complete actual-image inspection and importer verification. No local asset or image record created.

Alternative https://commons.wikimedia.org/wiki/File:MumboJumbo-Flamingoland.jpg — Chris / Commons user Chrkl, own work, 2010-05-09, 3000 × 4000, CC BY 3.0 selectable (also GFDL). Metadata describes detail of 112-degree drop; actual-image inspection pending.

## Validation

pnpm check passed again after applying the shared model relationship: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6713 entries across 15 collections. Initial sandboxed validation failed on worktree cache permissions; rerun with authorized worktree access succeeded. Final new-record diff reviewed for identity, sources, references and scope. Notes/report are ignored by git and will require explicit inclusion if coordinator wants them committed. No staging or commits.

## Ride Centerline dependency completion

No equivalent organization existed after case-insensitive name/domain search. Added minimal company `ride-centerline` and linked only Mumbo Jumbo via companiesInvolved, role designer. No other rides edited.

Official https://ridecenterline.com/Company.html identifies a Utah LLC established in 2005 (page updated 10 May 2006); https://ridecenterline.com/Contact_Us.html supplies legal name Ride Centerline, LLC and Utah mailing location. Pages and PDF fetched successfully using a browser User-Agent after web-tool/direct-fetch errors. Root WordPress page currently returns a PHP error; surviving legacy pages establish identity. Secondary Wikipedia search results claim 2006; no foundedDate field added because it is unnecessary for this minimal dependency. Both dates precede the commissioned rides under review. The portfolio mixes company-era projects with earlier staff experience (e.g. Arrow rides of the 1990s). Those older rows are not attributed to the LLC.

Visually reviewed full single-page PDF at https://ridecenterline.com/wp-content/uploads/2016/10/RCLRideList-2016.pdf rendered at 3000 pixels. Read column positions against headings, not collapsed text. Local inspection copy: /private/tmp/rcl-2016.pdf; rendering /private/tmp/rcl-2016.png.

| Ride | Responsibility columns marked X | Other responsibility columns |
| --- | --- | --- |
| Mumbo Jumbo | Track; Structure; Trains/Vehicles | Overall, Launch/Drive, Misc. Mechanical blank |
| Tranan | Track; Structure | Overall, Trains/Vehicles, Launch/Drive, Misc. Mechanical blank |
| Crazy Bird | Track; Structure | Overall, Trains/Vehicles, Launch/Drive, Misc. Mechanical blank |
| El Loco at Adventure Dome | Track; Structure | Overall, Trains/Vehicles, Launch/Drive, Misc. Mechanical blank |
| Green Lantern | Track; Structure | Overall, Trains/Vehicles, Launch/Drive, Misc. Mechanical blank |
| Steel Hawg Coaster | Track; Structure; Trains/Vehicles | Overall, Launch/Drive, Misc. Mechanical blank |
| Timber Drop | Track; Structure | Overall, Trains/Vehicles, Launch/Drive, Misc. Mechanical blank |

These are engineering/design responsibilities, not manufacturing credits. Blank cells do not prove noninvolvement. For coordinator follow-up, the six other rides may use organization ID ride-centerline with role designer and narrow notes matching the table. Do not import the PDF’s questionable installation dates or model labels: it labels Crazy Bird as Launched and dates Green Lantern 2012 and Adventuredome 2015; those are not independently verified by this responsibility review. No pre-company personnel projects linked.

Validation after designer update: pnpm check passed (115 Astro files, 0 errors/warnings/hints; 6758 data entries across 15 collections). Focused diff whitespace check passed. Full-check whitespace warning in concurrent wikipedia-balloon-13.md was outside this scope and left untouched. Reviewed new organization and attraction relationship for source fit and identity. No staging or commits.
