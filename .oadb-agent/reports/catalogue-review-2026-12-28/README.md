# Catalogue review · 28 December 2026

**Keep Park Desk for targeted follow-up.** Every original draft received a review. Geography is the clearest bottleneck. Of 326 remaining drafts, 300 lack a point and four more lack part of the administrative hierarchy or time zone. The 22 with all three fields still have questions about scope, location quality, identity, operating status or dependent records. A queue organized by missing evidence would make better use of the existing research than another full country pass.

## Results

| Measure | Starting catalogue | Reviewed branch |
| --- | ---: | ---: |
| Published parks | 1,883 | 1,958 |
| Park drafts | 386 | 326 |
| All parks | 2,269 | 2,284 |
| Country or territory codes with parks | 94 | 135 |
| Codes with published parks | 78 | 94 |
| Rides with standalone addresses | 54 | 70 |

* [Original drafts](drafts.md) covers 386 records in 57 countries and territories, with 1,217 source links. Of those records, 71 became public, 54 were archived as exclusions, three were duplicates and two became destinations. Of the 256 that remain in draft, 217 changed and 39 have research findings only.
* [New parks](additions.md) lists 78 additions in 56 codes, eight published and 70 in draft. Six of the published additions are operating parks in Minsk, Tashkent, Addis Ababa and Doha. The other two are the historical Kure Portopialand and Transworld in Liverpool.
* [Country and territory review](countries.md) covers the 156 codes absent at the start. Fifty-four drafts filled 41 gaps. Of the 115 remaining codes, some have promising leads without a current operator, permanent installation, identifiable site or other essential evidence. A blank code does not establish that the country has no parks. There was no exhaustive search for every missing park in the 94 already represented codes.
* [Catalogue structure](structure.md) covers venue boundaries, 16 additional rides with independent addresses, touring history for 14 units, earlier placements and cases left open. The [screen of all 1,883 original public parks](published-park-screen.csv) measures recorded installations and dependencies. A low count alone does not establish eligibility.
* [Identity matches](merges.md) documents eight consolidations. [Structured fields](fields.md) links 41 records that now use existing schema features. Candidate matches in prose and overlapping loan histories required individual review.

## Decisions and limits

Three formerly public Japanese venues were archived and their public paths redirect to the surviving rides. Tokyo Disney Resort became a destination, with Tokyo Disneyland and DisneySea as distinct gates. Together these account for four prior public parks leaving that collection. The [archive](../../research/excluded-venues/2026-12-28/) preserves venue data, including earlier decisions from the same date. The new exclusions also include seven draft heritage exhibits and a draft zoo event whose hosts were retired.

Location research distinguishes the entrance or mapped footprint of a park from the centre of a larger venue. Historical locations can be approximate. [Coney Park](../../research-notes/coney-park-kingston.md), [Lake Lansing](../../research-notes/lake-lansing-amusement-park.md) and [Exposition Park](../../research-notes/exposition-park-aurora.md) document specific limits. The catalogue retains competing dates and measurements where sources disagree. An operator of the surrounding venue is not automatically credited with owning a ride. Complete ride inventories and image searches for every unresolved lead remain outside this review.

## Scope and checks

The comparison starts at `fcbd77d56` and ends at `2d18ebd18` before this report. It includes two previously separate Park Desk histories, South and Central Asia (`343b4e2f9`) and the Middle East (`fa134b73b`). Eleven work streams covered the drafts, four checked missing codes and three reviewed structure. Seventeen country groupings and their tests were added. Public status here refers to the content flag in the local branch.

* `pnpm check` passed with 64,443 entries in 16 collections and zero Astro diagnostics. All 499 tests across 62 files in the source and scripts suites passed.
* The route comparison used the repository’s installation and ride page helpers on the starting and final records. All 49,085 prior public park, park ride list, ride, installation and resort paths were present or redirected, with no collisions in 51,963 current paths. This checks generated paths and redirect targets locally. It does not test a live deployment.
* The count and identity checks reconcile the original drafts, additions, archive and missing codes. Validation checks structure and references. Historical evidence and field-level limitations are linked in the records and reports.
