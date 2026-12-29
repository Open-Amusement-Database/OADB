# OADB dataset

Each JSON file describes one record. For example, [Python](attractions/python-q15727.json)
has the ID `q15727`. Its `parkId` is `q733234`, the ID of [Efteling](parks/efteling-q733234.json).
Follow that link by ID even if the park changes its name or URL.

| What you're looking for | Collections |
| --- | --- |
| Parks and surrounding areas | [Parks](parks/), [destinations](destinations/), [districts](districts/), [park regions](parkRegions/) |
| Things to do | [Attractions](attractions/), [shows](shows/), [events](events/), [restaurants](restaurants/), [shops](shops/) |
| Manufacturers, operators and products | [Organizations](organizations/), [ride models](rideModels/) |
| Photos and credits | [Images](images/), [contributors](contributors/), [licenses](licenses/) |
| Sourced reports about individual entities | [News items](newsItems/) |
| Shared classifications | [Taxonomy](taxonomy/) |

The [Zod schemas](schemas.ts) define the fields for each collection. The [Studio registry](../studio/core/collections.ts)
describes the relationships used by the editor. Records marked `draft: true` are under review and
excluded from the public site. See [what belongs in OADB](../../CONTRIBUTING.md#scope-what-belongs-in-oadb)
before adding new records.

## Using the data

Read JSON directly for the full dataset, including sources and history. For published parks and
attractions, try the [query explorer](https://oadb.fyi/query/). Combine filters, sort results or
open the SQL editor for examples and a list of columns.

Join `attractions.park_id` to `parks.id`. A relocated attraction keeps its ID and has a row for each
park where it was installed. Park counts include historical installations.

To run the [query API](../../netlify/functions/query.mts) locally, [start the site](../../CONTRIBUTING.md#running-oadb-locally)
and open [/query](http://localhost:4321/query) once to generate `generated/query.sqlite`.
Production builds generate this snapshot from published JSON when Astro renders the page.

```sh
curl -X POST http://localhost:4321/api/query \
  -H 'Content-Type: application/json' \
  -d '{"sql":"SELECT country, count(*) AS parks FROM parks GROUP BY country ORDER BY parks DESC, country","offset":0}'
```

The response contains `columns`, an array of `rows` in column order and a boolean `more`.
Use a stable `ORDER BY` and increment `offset` by 50 while `more` is true. The endpoint accepts one
read-only `SELECT` or `WITH` query, allows 8 KiB per request and stops the SQLite process after
1.5 seconds. Each page allows up to 50 rows, 32 columns and 256 KiB of result data.
Netlify limits requests to 30 per minute per IP and domain.

### Attribution

Follow the [license and attribution requirements](../../LICENSE.md) when reusing OADB data.
Retain attribution to © OpenStreetMap contributors for coordinates and administrative boundaries
sourced from OpenStreetMap. Check each photograph's [image record](images/) for its own license and credit.

## Data modeling guidelines

### IDs, slugs and relationships

- Use the immutable `id` for references. Filenames can differ from IDs. Preserve existing IDs and filenames.
- Use `slug` for URLs. Attraction and show slugs are unique within their respective lists at a park.
  For example, Python's slug is `python` in [its park URL](https://oadb.fyi/parks/efteling/python/).
- Use `wikidataId` for an optional Wikidata QID such as `Q15727` where supported.
- Store each relationship on the child or subject. OADB derives the reverse links.
  Attractions reference parks via `parkId`. Parks and districts reference destinations via
  `destinationId`. Child organizations use `parentOrganizationId` for a corporate parent.
  Organizations, parks and destinations can list owners in `ownership` with an `organizationId`,
  optional `stakePercent`, effective dates, notes and sources. Identify indirect interests in
  `notes`. An acquisition agreement belongs in history until the transfer takes effect.
  Restaurants and shops have exactly one of `parkId` or `districtId`.

### Sources and history

Cite evidence in `sources`. Each source has a `name` and can include a `url`, a `description`
or an `imageId` for a physical source such as a ride plaque. Contributor profiles have no sources.

Keep current values at the top level. Record openings, closures, renames, ownership changes and
transfers in chronological order in `history`. Match date precision to the evidence using
`YYYY`, `YYYY-MM` or `YYYY-MM-DD`. See [history validation](history.ts) for the supported changes.

Use [news items](newsItems/) for dated reports that fall short of a significant milestone.
News appears in recent updates and on the subject’s news page. It leaves history and current values intact.

### Attractions and ride models

- Use `modelCode` for the manufacturer’s catalogue code, preserving suffixes such as
  `MX607/TM`. Cite the manufacturer in `sources`. When a family has variants, put each
  code on the corresponding child model. Leave the family uncoded and keep installations
  linked to the family until the variant is known. A ride’s serial number identifies
  an individual unit and belongs outside this field.
- Give a major reconstruction its own ID when it reuses substantial physical infrastructure
  for a newly designed layout or ride system. Set the successor’s `convertedFromAttractionId`
  to the immediate original and cite the reuse. A replacement on the same site alone has no link.
  Keep renames, rethemes, train changes and retracking that preserves the ride design in history.
- For conversions, document the original’s last operating specifications and the successor’s
  own measurements. Keep earlier configurations in history. For coasters, `trajectory.lengthM`
  measures one complete passenger circuit. Use a shared length for equal racing courses.
  If courses differ or only the combined length is known, leave it unset and describe the
  courses and measurements in sources.
- Keep one attraction ID when a physical ride moves. Record the former and new `parkId` in the
  transfer event, along with any name or slug change. A track that moves independently may have its own record.
- `travelling` documents a physical ride's touring history and sources. Its optional `name`
  is the touring name. A portable design alone does not establish touring. Use `operation`
  and `ownership` for separately documented organizations and dates.
- For a fixed ride outside a qualifying park, set `attractionType: "ride"` and supply
  `standaloneAddress` using the park address format. Omit `parkId` and `travelling`.
  Use `location` for the ride's coordinates when known. A move alone does not establish touring.
  When a ride moves from a park to a standalone address, keep its ID. On the relocation
  event set `parkId` from the last park ID to an explicit `null`. Include name and slug
  changes there so the former park keeps its own ride name and URL.
- For a travelling ride with park visits, `parkId`, `name`, `slug` and `status` describe the latest
  park installation. A travelling ride with no park history has `attractionType: "ride"` and
  omits `parkId`. Mark off-site history events with `outsidePark: true` to keep them out of
  park timelines. Use `eventAppearances[].parkId` for visits at a former installation.
- Use top-level `imageIds` for the current installation. Attach earlier photos to dated events at
  the former park. The transfer event itself belongs to the destination park.
- Link to the most specific documented ride model. Model families are parent records. Standard
  layouts, configurations, generations and variants use `parentRideModelId`. If only the family is
  known, link to it and omit `customConfiguration`. Set `customConfiguration: true` only for a
  documented bespoke installation in a family with standard variants.
- Embed named `courses` on multi-course attractions. Use official names when available or clear
  labels such as left and right. Courses have no separate IDs.
- Choose `attractionType` by the main visitor experience. The options are `ride`, `activity`,
  `exhibit`, `theater` and `movieTheater`. An interactive scene can still be an exhibit.
  Leave the field unset when unknown. List theater productions under `shows`.

### Shows, events and park regions

A show requires `id`, `slug`, `name` and `parkId`. Use `showFormat` for live, automated or film
productions and `presentationMode` for fixed, roaming or parade performances. A show can be
`seasonal`. Its `status` can be `planned`, `active` or `retired`. An active show belongs to the
repertoire, even on days when it has no performance. Set at most one default location, either
`venueId` for a same-park attraction or `enclosingParkRegionId` for an area.

Use show `runs` for engagement periods. Each run needs a `label`, a `status` of `announced` or
`confirmed` and at least one source. A past announcement alone cannot confirm a performance.
Include `startDate`, `endDate`, `scheduleNote` and `scheduleUrl` when known. A run can override
the show's default location. If it references an `eventId`, source the show dates independently.

Events span one or more parks via `parkIds`. Reuse the same event across editions and record
each return in `runs`. Optional `themes` include `winter`, `christmas`, `halloween` and `music`.
Use `eventIds` on attractions and regions only for an event-specific experience.
An event run can have an immutable `id` scoped to its event. Show runs, attraction and area
`eventAppearances`, and overlay runs can pair `eventId` with `eventRunId` to identify a specific
edition even when performance dates are unknown. Otherwise the event page uses definite date
overlap. Labels and array positions do not establish participation.

Record a seasonal version of an existing ride in its `overlays` array. Each overlay has a
`name` and sources or sourced `runs`. Descriptions and `imageIds` can apply to the entire
overlay or an individual run. Use the same labels, dates, status and evidence as show runs.
Keep the underlying ride's operating season and its history independent of the overlay.

Use sourced `aliases` for seasonal names of the same region. Give a temporary area its own
record when it has a distinct identity and mark it `seasonal` where appropriate. Create a
temporary stage as an attraction only if the venue itself has a useful identity or history.

### Parks and destinations

Parks require an `address` and `status`. They can include `geo`, `destinationId`, `ownership` and
`operation`. Order OpenStreetMap `admin_level` entries in `administrativeHierarchy` from the
country down to the most local boundary.

Park status `cancelled` describes a documented project abandoned before public opening, including
one where construction began. A project still in development is `planned`. An operating park
that permanently shut down is `defunct`. A lapse in announcements alone does not establish
cancellation. Dated project milestones and their sources belong in `history`.

Destinations are classified as `shared-site` or `resort`. They can include ownership, operation,
accommodations (`hotel`, `holiday-village`, `campsite`) and waterparks with a name and website.

### Images

An image record links the uploaded file to its `licenseId`. Use `contributorId` for a contributor
profile or `attribution` with an optional `attributionUrl` for a text credit. A contributor ID
takes precedence over legacy text credits. Credit the original creator for Wikimedia Commons imports.

Add the image ID to the subject's `imageIds` and optionally set `primaryImageId`. Mark a landscape
photo `suitableHeroImage` only after reviewing its composition for the home page and confirming
the license is published and permits derivatives.

Run `pnpm validate:data` from the repository root to check records and cross-references.
For changes to the schema itself, follow the [content model checklist](../../CONTRIBUTING.md#content-model-changes).
