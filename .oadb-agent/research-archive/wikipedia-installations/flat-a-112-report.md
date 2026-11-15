# flat-a-112 — Dancer’s Fish / Salmon Run

Research date: 2026-11-15. Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; branch: `codex/wikipedia-ride-installations`.

## Exact owned changed paths

- `src/content/attractions/dancers-fish-holiday-world.json` — new non-draft ride, scoped to existing park `q1624689`.
- `.oadb-agent/research-notes/wikipedia-flat-a-112.md` — outstanding opening-date research.
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-112-report.md` — this report.

No shared park, organization, model, taxonomy, image, asset, schema, or instruction files edited. Existing park draft flag preserved. No staging, commits, or cleanup performed.

## Evidence and outcomes

| Lane | Outcome | Evidence / decision |
| --- | --- | --- |
| Identity/current status | applied | https://holidayworld.com/rides/dancers-fish/ and https://holidayworld.com/rides/ list the current ride. Official 2026 map https://holidayworld.com/wp-content/uploads/2026/08/2026-Holiday-World-Happy-Halloween-Weekends-Park-Map.pdf independently lists it as attraction 5 in Christmas. Current lineup status is operating despite the seasonal park being closed on the check date. |
| Names/location/history | applied | Official ride page explicitly ties Salmon Run to Dancer’s Fish and dates the move to Rudolph’s Reindeer Ranch to the 2014 season. Added year-precision rename and internal relocation; no invented day. |
| Original opening | notFound | Coasterpedia https://coasterpedia.net/wiki/Dancer%27s_Fish lists 1975 but without identified primary support. Official timeline https://holidayworld.com/news/timeline-santa-claus-land-holiday-world-splashin-safari/ does not establish the date. Kept out of publicOpening history. |
| Manufacturer/model | applied — model family | Official type is Bulgy the Whale, with eight one-child fish and counterclockwise motion. Eyerly family confirmed by https://lagoonhistory.com/project/attractions/bulgy-the-whale/ (retrieved using curl after web timeout), Coasterpedia ride page (curl fallback), and operator family corroboration https://deggeller.com/rides/byid/13. No custom-configuration flag or fish-specific variant needed. Reused newly available shared IDs `eyerly-aircraft-company` and `eyerly-bulgy-the-whale`, created by the assigned Arnolds Park chat. No shared records edited. |
| Conflicting discovery claim | documented | https://en.wikipedia.org/wiki/Holiday_World_%26_Splashin%27_Safari lists Sellner and 1970s without supporting ride-specific citation, whereas https://en.wikipedia.org/wiki/Bulgy_the_Whale and the Eyerly company article identify Eyerly. Independent park model wording and matching design support the Eyerly family. Contrary attribution retained in source description. |
| Specifications | applied / notFound | Official ride page supplies 8 vehicles, 1 child each, hence 8 simultaneous riders, up/down motion, counterclockwise direction, 54-inch maximum height (137.16 cm rounded to integer schema 137). No reliable installation-specific dimensions, speed, duration, or hourly throughput found; omitted. Seating count is not riders/hour. |
| Official link | applied | Dedicated ride URL retained as first source (no separate official-URL field exists in the live attraction schema). |
| Commons image | notFound | Searches for Dancer’s Fish/Dancers Fish/Salmon Run with Holiday World produced no suitable File page. Inspected https://commons.wikimedia.org/wiki/Category:Holiday_World and https://commons.wikimedia.org/wiki/Category:Amusement_rides_at_Holiday_World (curl fallback); latter contains coaster/Frightful Falls/Giraffica/Gobbler Getaway subcategories and Raven/Wildebeest/Zinga files. No suitable subject image, no candidate provenance to report, no import attempted. |

## Coverage and source handling

- Inspected English discovery/model and park pages. Bulgy the Whale has no linked translations. Checked German park translation https://de.wikipedia.org/wiki/Holiday_World (no relevant fish entry) and French https://fr.wikipedia.org/wiki/Holiday_World_%26_Splashin%27_Safari (curl fallback; older list includes Dancer’s Thunder Bumpers Junior, not evidence for this fish ride). Manufacturer and park home language is English.
- Searched current/former names in official park pages, the official historical timeline and WP search endpoint (Salmon returned only the current ride page), local/US enthusiast sources, and manufacturer/model material. Lagoon History Project and Deggeller provide independent model corroboration. Kings Island Central’s 2008 trip report is a historical Salmon Run lead, but browser retrieval failed; no facts were applied from its snippet.
- The apparent Wikipedia Banshee-site history was not adopted: no independent support was found and it conflicts with other descriptions of the park layout. The confirmed 2014 move stands without inventing an earlier location.
- No systematic database extraction. Coasterpedia was read as a single ride corroboration/discovery page, not used to populate unverified opening dates or bulk specifications. No restricted database values or images were copied. Commons category browsing only; no file download, image importer, or Nominatim call.
- Historical Eyerly advertisement PDF leads were blocked (403 / oversized PDF) and were not used as sole evidence.

## Validation

- Final `pnpm check` passed after adding shared model/manufacturer references: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed 6,770 entries across 15 collections.
- The first sandboxed attempt could not write Astro caches because the assigned worktree is outside this chat’s default writable root. Approved execution in the assigned worktree passed; this was an environment restriction, not a content failure.
- Reviewed the full new JSON diff, source descriptions, chronology, IDs and reference targets. `git diff --check` passed. The three owned files are the only authored outputs; research directories are git-ignored and may require force-add by the coordinator.
- Remaining limitations: original opening date unconfirmed; no suitable Commons image found; exact dimensions, speed, cycle duration and hourly throughput not established. No unresolved dependency remains.
