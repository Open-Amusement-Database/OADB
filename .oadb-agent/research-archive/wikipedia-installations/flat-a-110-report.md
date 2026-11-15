# flat-a-110 — Whales, DelGrosso’s Amusement Park

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/whales-delgrossos-amusement-park.json` — new park-scoped record; none existed.
- `.oadb-agent/research-notes/wikipedia-flat-a-110.md` — unresolved backlog.
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-110-report.md` — this report.

## Evidence and coverage

- **Applied identity/status:** https://www.mydelgrossopark.com/amusement-park-rides/whales/ and https://www.mydelgrossopark.com/amusement-park-rides/ currently list Whales. Operating denotes current inventory, not daily or winter operation. Reuses park `q5252847`; existing park draft flag preserved, park untouched.
- **Applied specifications:** Official individual page describes eight single-passenger cars on hills and valleys. Stored eight vehicles, one seat each, eight simultaneous riders. No hourly throughput inferred. Maximum height 52 inches converted to 132 cm (schema accepts integer centimeters). Official page is a source link; attraction schema has no website field.
- **Corroboration:** https://familyfunpa.com/delgrossos-amusement-park/ includes Whales and contains 2023 pricing. Supports identity, not opening year.
- **Manufacturer/model unresolved:** https://en.wikipedia.org/wiki/Bulgy_the_Whale and https://en.wikipedia.org/wiki/DelGrosso%27s_Park suggest Eyerly Bulgy the Whale. Former cites the official ride page, which does not establish maker. Official eight-car configuration is compatible but not independent attribution. No manufacturer or model relation asserted; `rideModel: unknown`. Shared Eyerly records absent at inspection but not needed for supported subset. No shared organization/model edits.
- **History notFound:** https://www.mydelgrossopark.com/our-history/ has no Whales entry. Searches combining DelGrosso/Bland’s Park, Whales, Eyerly, Hampton and history yielded no supported opening, closure, move or modification date. No history events invented.
- **Other specifications notFound:** No supported dimensions, speed, cycle time or hourly capacity. No coordinates guessed.
- **Languages:** Bulgy the Whale article shows “Add languages”, no alternate article linked. French probes https://fr.wikipedia.org/wiki/DelGrosso%27s_Amusement_Park and https://fr.wikipedia.org/wiki/DelGrosso%27s_Park failed; searches did not locate an accessible major-language counterpart. English is local and candidate manufacturer home language. Wikipedia langlinks API failed with no route to host. Translation mirrors are not independent corroboration.
- **Local/enthusiast fallback:** Family Fun Pennsylvania opened. Theme Park Archive search result lists a Whales photo but direct park page failed: https://www.themeparkarchive.com/parks/delgrosso%27s-amusement-park. No photo copied or manufacturer inferred. Coasterpedia discovery result leaves manufacturer unknown; not used for applied facts.
- **Commons blocked/notFound:** Targeted Commons searches for DelGrosso, park and Whales located no suitable File URL. Category probes https://commons.wikimedia.org/wiki/Category:DelGrosso%27s_Amusement_Park and https://commons.wikimedia.org/wiki/Category:DelGrosso%27s_Park failed. Commons search API returned HTTP 403. No candidate provenance available for coordinator; no downloads/imports/shared image edits.

## Access/reuse

Single-attraction investigation, no systematic database extraction. Applied facts derive from official pages and regional editorial coverage. Wikipedia and specialist search results are discovery leads only. No restricted database values or images copied; no Nominatim requests.

## Checks

`pnpm check` passed: Astro diagnostics 115 files, zero errors/warnings/hints; data validation 6758 entries across 15 collections. Initial sandbox runs could not write Astro cache; rerun with authorized worktree write access passed. Reviewed the new-record diff, sources, park reference, and unresolved notes. Concurrent changes preserved; no staging or commits. Research notes/archive are ignored by default and may require coordinator force-staging if intended for the commit.
