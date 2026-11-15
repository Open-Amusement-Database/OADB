# Senzafiato / Miragica — accelerator-80

Researched 2026-11-15 in the assigned codex/wikipedia-ride-installations worktree. Entity enrichment applied; no staging or commits.

## Exact changed paths

- src/content/attractions/senzafiato-miragica.json — new published park-scoped record, immutable ID senzafiato-miragica, park q3315857.
- src/content/parks/miragica-q3315857.json — authorized park correction: operating → closed; year-precision closure history and two sources added; ID, draft true and all other existing fields preserved.
- .oadb-agent/research-notes/wikipedia-accelerator-80.md — unresolved handoff items only.
- .oadb-agent/research-archive/wikipedia-installations/accelerator-80-report.md — this report.

## Findings and evidence

- Identity/opening applied: Senzafiato at Miragica, Molfetta, 3 April 2009. Opening-day Italian eyewitness report explicitly discusses the operating Intamin coaster: https://www.theparks.it/miragica-la-terra-dei-giganti-p1100/notizie/2009/04/apre-finalmente-miragica-n589/
- Manufacturer/model applied: Intamin, Accelerator family; reused intamin and newly available intamin-accelerator-coaster owned by Desert Race chat, without editing either. Eyewitness account names the mini-accelerator and describes three-car train and compact layout: https://www.rollercoasterphilosophy.com/2010/miragica/
- Specifications applied: outdoor steel track, hydraulic launch/gravity, zero inversions; 18 m height, 80 km/h adjustable maximum and 12 passengers. Contemporary primary technical report (ISS 2015, printed p.83 / PDF p.91, table B2a): https://www.edscuola.eu/wordpress/wp-content/uploads/2015/06/15_11_web.pdf . Source description preserves conflicting 90 km/h Wikipedia figure. Three-car single train corroborated by eyewitness. Strict taller-than-140-cm restriction preserved in source description rather than approximated with an inclusive schema minimum. Length, drop, duration and hourly throughput left unset where unsupported.
- Status/history applied: removed at Miragica; last season 2018 then SBNO. https://www.barinedita.it/bari-report-notizie/n4251-molfetta-desolate-montagne-russe-e-tristi-caroselli--e-miragica-il-lunapark-abbandonato (11 March 2021), plus owner statement in https://www.theparks.it/miragica-la-terra-dei-giganti-p1100/notizie/2019/12/che-fine-ha-fatto-miragica-la-risposta-della-propr-n2465/ . German Wikipedia's 2019 closure reflects the first closed season; no 2019 operation assumed.
- Relocation/conversion applied: 2024 reopening in Vancouver as ThunderVolt. https://dailyhive.com/vancouver/thundervolt-launch-coaster-pne-playland-speed-battery explicitly links Miragica/Senzafiato track and Zamperla refurbishment, replacement LSM system and new train, based on PNE interview. https://www.zamperla.com/news/thundervolt-opens-at-playland-at-the-pne confirms Canadian opening and Lightning train. Original Miragica manufacturer/model/propulsion remain Intamin/Accelerator/hydraulic. Canadian conversion is described in history, not mixed into original technical fields. Exact removal date unresolved.
- Official links: Zamperla primary link included as source for subsequent conversion; no live Miragica ride page verified. No attraction website field exists; no schema changes.
- Translations checked: English ThunderVolt and German Senzafiato opened; French Senzafiato indexed text accessible but direct open failed. Italian Wikipedia Intamin provided discovery; no separate Italian ride article established. Italian local and enthusiast sources and German specialist research supplemented translation leads. Original discovery https://de.wikipedia.org/wiki/Accelerator_Coaster . No invented aliases.

## Commons

Category https://commons.wikimedia.org/wiki/Category:Senzafiato_(Miragica) discovered (43 files). Candidate https://commons.wikimedia.org/wiki/File:Senzafiato_(Miragica)_2010_01.jpg, attributed in discovery metadata to Jeremy Thompson, 24 April 2010, original Miragica era. File page inaccessible; original visual and license remain unverified. Another indexed file https://commons.wikimedia.org/wiki/File:Senzafiato.jpg is only 232 x 156 and not preferred. No downloads/imports or shared image records changed. Coordinator owns inspection/import when service access resumes.

## Access and reuse

No systematic specialist database extraction. RCDB, Captain Coaster and Coasterpedia search results were discovery only; no facts copied from their structured records into the new record. Opened editorial eyewitness accounts and primary report provided corroboration. Barinedita and Daily Hive web-tool failures were resolved using direct HTTP text retrieval. Commons returned 403; Coastersandmore HTTPS hostname mismatch/timeouts; no access workaround attempted. Check initial attempt failed because assigned worktree lies outside default writable roots; authorized escalation allowed the explicit worktree write and validation.

## Validation

pnpm check passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6717 entries across 15 collections. A nonfatal empty contributors glob notice was emitted. Record re-read and reviewed for scope and conversion distinction; git diff --check passed. No unrelated files edited by this chat. Follow-up park ownership was explicitly assigned: corrected status to closed and added 2018 closure with 2019 non-operation; no exact last operating day asserted. Removed the completed park follow-up from active notes. Full remaining limitations are in the active notes.

Follow-up validation passed: pnpm check reported 0 errors, 0 warnings and 0 hints across 115 Astro files; data validation passed for 6752 entries across 15 collections. Scoped git diff --check passed. Repository-wide diff check reported an unrelated trailing blank line in wikipedia-balloon-13.md; left untouched under concurrent ownership. No staging or commits.
