# Pony Express at Bobbejaanland — enrichment report

Checked 2026-11-15. Worktree `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/pony-express-bobbejaanland.json`: new record, ID `bobbejaanland-pony-express`, `draft: false`.
- `src/content/rideModels/schwarzkopf-bayern-express.json`: new sourced model, child of `schwarzkopf-bayern-kurve`.
- `.oadb-agent/research-notes/wikipedia-flat-a-100.md`: unresolved later itinerary; completed model dependency removed.
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-100-report.md`: evidence and checks.

No existing Pony Express or Cowboy Express record found. Reused park `q888402`, manufacturer `schwarzkopf-gmbh`, parent family `schwarzkopf-bayern-kurve`. Added the explicitly assigned Bayern Express model and mapped only Pony Express to it. Existing shared family, other rides, schemas, organizations, parks and images untouched; no staging/commits.

## Findings and evidence

- **Identity/status/dates: applied.** [Bobbejaanland Nostalgie](https://bjlnostalgie.be/attractie/pony-express/) explicitly lists 1976–1996, removed 1996, Schwarzkopf, and location near Wervelwind. Roof survived until preparations for Fury (2019). [LetsGoDigital](https://nl.letsgodigital.org/pretparken-attractieparken/bobbejaanland-attracties/) corroborates 1976 opening and removal in the 1990s; [English Wikipedia](https://en.wikipedia.org/wiki/Bobbejaanland) agrees on 1976–1996. Coasterpedia’s approximate 1997 endpoint is weaker and internally inconsistent with its own prose (around 1996); not adopted as an equal date candidate.
- **Manufacturer/model: exact model applied.** [Schwarzkopf Coaster Net](https://schwarzkopf-coaster.net/ESbayernexpressHF.htm) explicitly identifies Pony Express as Bayern Express, a covered derivative of Bayern Kurve with wider vehicles. Three built; this was Höllen Taxi from 1967. Created `schwarzkopf-bayern-express` and changed Pony Express from the broad family to this model. SCN explicitly describes a derivative/spin-off, supporting `parentRideModelId: schwarzkopf-bayern-kurve`; this relationship is not inferred merely from visual similarity. No custom flag. General model side-by-side seating does not resolve the documented park-specific seating disagreement.
- **History: supported subset applied.** SCN identifies the prior Höllen Taxi and later Cowboy Express at OK Corral; undated continuation included in prose. Its alleged Kirchhorst stop and exact later moves remain unverified. [German onride discussion](https://onride.de/viewtopic.php?p=351996) links the later Höllentaxi with Bobbejaanland and discusses horse-headed vehicles; [onride inventory](https://onride.de/viewtopic.php?t=70747) corroborates the chain. No 1967 opening event incorrectly attached to the Bobbejaanland installation. Later overseas status left unapplied.
- **Specifications: applied.** Nostalgie lists 16 vehicles, two persons each, 64 km/h; total 32 explicitly marked as calculated. SCN supports track guidance. Seating orientation conflicts (Nostalgie tandem; SCN side-by-side), so neither orientation asserted; conflict documented in sources/capacity notes. General model footprint (about 21 m) not imported as park-specific. Length, hourly throughput, restrictions and precise dimensions not found after local history and manufacturer-specialist searches.
- **Official links: not found for retired ride.** [Current official directory](https://www.bobbejaanland.be/parkactiviteiten/attracties) checked; dynamic inventory does not establish historical dates. No dedicated current Pony Express official page found. Modern Pony Ride is a different attraction.
- **Park region: not found.** Historical position near Wervelwind retained in prose; no unsupported region relationship added.

## Languages, access and reuse

[Discovery article](https://en.wikipedia.org/wiki/Bayern_Kurve) has no language links. Checked park pages in [English](https://en.wikipedia.org/wiki/Bobbejaanland), [Dutch](https://nl.wikipedia.org/wiki/Bobbejaanland), [French](https://fr.wikipedia.org/wiki/Bobbejaanland), [German](https://de.wikipedia.org/wiki/Bobbejaanland), and [Italian](https://it.wikipedia.org/wiki/Bobbejaanland). Dutch lists Pony Express among former rides; other translations provided no more precise evidence. Dutch local histories and German specialist/enthusiast material prioritized.

Coasterpedia search results used only as discovery leads, not database extraction. No restricted database values imported. SCN is a manually reviewed historical article; robots.txt returns 404. Its frameset `ESbayernexpressGF.htm` links to actual text `ESbayernexpressHF.htm`, successfully fetched directly after a browser cache miss. No bulk extraction or source photographs copied.

## Commons

Searched Pony Express + Bobbejaanland, Cowboy Express and Höllentaxi. Reviewed [Bobbejaanland](https://commons.wikimedia.org/wiki/Category:Bobbejaanland) and [Ride in Bobbejaanland](https://commons.wikimedia.org/wiki/Category:Ride_in_Bobbejaanland) categories. No suitable image found. [File:Pony Ride 1.jpg](https://commons.wikimedia.org/wiki/File:Pony_Ride_1.jpg) depicts the distinct 2002 Pony Ride and was rejected on identity. No eligible File URL to hand off, no asset downloads/imports. Commons API searches returned HTTP 403; category/index browsing remained available. Coordinator-owned importer not retried given reported HTTP 429.

## Checks

Initial write and an initial check were blocked by the worktree filesystem sandbox (EPERM); no partial content files were created. Authorized worktree writes/checks then succeeded with explicit escalation. `pnpm check` passed: 115 files, 0 errors, 0 warnings, 0 hints; data validation passed for 6,749 entries across 15 collections. The new-record diff was reviewed for identity, scope, references and sourced precision. Public source descriptions contain ride facts; the former model handoff is now resolved. Research files are ignored by Git and need explicit inclusion if the coordinator wishes to commit them. No staging or commits performed.


Follow-up model change: directly re-read the SCN German/English page on 2026-11-15. Model description retains the supported roof, wider train, 16 two-person cars, track/motion and 1967 introduction. No mandatory fields or schema changes introduced. Validation after the model change passed: `pnpm check`, 115 files, 0 errors/warnings/hints; data validation 6,767 entries across 15 collections. `git diff --check` passed; new-model diff and ride reference reviewed. No staging or commits.
