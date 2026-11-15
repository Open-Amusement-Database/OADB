# Balloons at Storybook Land — research completion report

Research date: 2026-11-15. Branch: `codex/wikipedia-ride-installations`.
Research/data commit: `0ebe2777a6a0400a8d0ae2cccdfb84582a2f3064`.
This report is recorded in a subsequent documentation-only commit.

## Applied

Created `balloons-storybook-land` as a removed outdoor ride at existing park `q7620441`. Its name and operation by 2010 are documented by blooloop; a 2011 firsthand photograph visibly shows the Balloons sign, Zamperla logo and spinning basket handwheels. Classification is **model family**, referencing existing `zamperla-samba-balloon`, without a custom-configuration flag. Exact eight-arm configuration remains unverified. Shore Local explicitly reports replacement by Out on a Limb; the current official inventory corroborates its absence. No exact lifecycle dates or catalog specifications were asserted for the installation.

Corrected the existing park's locality from New Jersey to Egg Harbor Township and added its official address and website. Preserved its existing `draft: true`; no new park, organization, schema, geographic lookup or Nominatim request was needed. This dependency correction is not a full park enrichment.

Updated the existing Samba Balloon family and Samba Balloon 8 sources, replacing a 404 brochure link with current manufacturer product pages. Created the shared `zamperla-balloon-race` family and `zamperla-balloon-race-8` / `zamperla-balloon-race-12` variants from the manufacturer's June 1991 product sheet. Balloon Race and Samba Balloon remain separate families. Existing manufacturer `zamperla` reused unchanged. No speculative Samba 6 or tower dependency was created.

## Exact paths changed in the research commit

- `src/content/attractions/balloons-storybook-land.json`
- `src/content/parks/storybook-land-q7620441.json`
- `src/content/rideModels/zamperla-balloon-race.json`
- `src/content/rideModels/zamperla-balloon-race-8.json`
- `src/content/rideModels/zamperla-balloon-race-12.json`
- `src/content/rideModels/zamperla-samba-balloon.json`
- `src/content/rideModels/zamperla-samba-balloon-8.json`
- `.oadb-agent/research-notes/wikipedia-storybook-balloons.md`

This report adds `.oadb-agent/research-archive/wikipedia-installations/balloon-1-report.md`.

## Evidence

- https://blooloop.com/uncategorised/in-depth/amusement-parks-storybook-land-a-potted-history/ — 2010-07-07 article identifies Balloons in the New Jersey park.
- https://amanhattanmomma.blogspot.com/2011/08/storybook-land.html — 2011-08-28 firsthand visit; actual linked photograph inspected for manufacturer branding, ride signage and basket controls. Used as evidence only, not imported or republished.
- https://shorelocalnews.com/the-story-of-storybook-land/ — explicit replacement by Out on a Limb; exact closure date not provided.
- https://storybookland.com/rides — current official inventory.
- https://storybookland.com/ — current park identity and postal address.
- https://www.zamperla.com/product/samba-balloon6 and https://www.zamperla.com/product/samba-balloon8 — manufacturer evidence for the Samba family and standardized arm-count variants.
- https://s3.amazonaws.com/appforest_uf/f1533049088775x903259628219530000/Field%20Reference%20Manual%20%234%201993.pdf#page=4 — Zamperla Field Reference Manual No. 4 (January 1993), PDF page 4, manufacturer sheet dated June 1991. Downloaded and visually inspected; documents Balloon Race 8 and explicitly lists the 12-balloon alternative. Historical manufacturer evidence, not a ride-database extraction.
- https://web.archive.org/web/20150906010141/https://storybookland.com/rides.html — historical official list examined, but insufficient to establish a closure date.

## Discovery and reuse boundary

English https://en.wikipedia.org/wiki/Balloon_Race_(ride), German https://de.wikipedia.org/wiki/Samba_Balloon and French https://fr.wikipedia.org/wiki/Balloon_Race were opened as discovery leads. German and French distinctions among Balloon Race, Samba Balloon, Samba Tower and Chance/Morgan designs were checked against manufacturer material. Their installation claims were not copied as verified data. Other new installation leads in those translations belong to the coordinating audit, not this single-ride scope. No restricted database was systematically extracted; search results from such databases were discovery only.

Commons searches covered Storybook Land, Balloons and Balloon Race. The surfaced File:StorybookLand.jpg depicts the entrance rather than this attraction; no image imported. Direct Commons category/API requests were blocked (403/cache miss), recorded in the backlog. No image asset, license or contributor record was changed.

## Verification and remaining limitations

`pnpm check` passed after the final content edits: Astro checked 115 files with zero errors/warnings/hints; data validation passed for 6,633 entries across 15 collections at that shared-worktree snapshot. The glob loader printed its existing empty-contributors-directory notice. Exact owned diffs and `git diff --cached --check` were inspected. Named paths only were staged; the preexisting index was empty and another staged change would have aborted the commit. Other workers' Flambards, Kennywood and Idlewild files were left untouched.

Research covered all requested attraction lanes, with unresolved outcomes retained in `.oadb-agent/research-notes/wikipedia-storybook-balloons.md`: exact variant, installation technical data and restrictions, opening/closure/relocation/modification dates, eligible Commons image, named park region and historical dedicated official ride page. No merge, push or worktree cleanup performed.
