# El Loco 54 — completion report

Research date: 2026-11-15. Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; branch: `codex/wikipedia-ride-installations`.

## Exact changed files

- `src/content/attractions/el-loco-adventuredome.json` — new published attraction, immutable ID `el-loco-adventuredome`, Wikidata `Q18149791`, park `q379978`.
- `.oadb-agent/research-notes/wikipedia-el-loco-54.md` — unresolved image and capacity work.
- `.oadb-agent/research-archive/wikipedia-installations/el-loco-54-report.md` — this report.

No park, organization, taxonomy, model, image or asset records changed. Existing park draft flag remains true. Concurrent changes preserved; no staging or commits.

## Applied evidence and coverage

- Identity/current status: [official Circus Circus ride list](https://www.circuscircus.com/attractions/adventuredome/) lists El Loco and 48-inch minimum height. Indoor steel coaster in existing Adventuredome; no separate park region established. Published attraction may sit beneath the existing draft park; its flag was deliberately preserved.
- Opening: 2014-02-18 corroborated by Robert Niles’s [firsthand opening-day report](https://www.themeparkinsider.com/flume/201402/3885/), retrieved directly after web-reader 502. Also independently confirms S&S and two inversions. The [park’s 2014-02-19 release](https://www.prnewswire.com/news-releases/el-loco-opens-at-the-adventuredome-introducing-drops-twists--turns-for-thrill-seekers-of-all-ages-246123541.html) confirms actual operation, design credit, 90 ft height / 1,300 ft length / 45 mph speed, four-seat cars, 72-second duration, onboard sound. Metric values are unit conversions, not extra measurement precision.
- History: [2013-02-07 MGM announcement](https://s22.q4cdn.com/513010314/files/doc_news/World-Class-Record-Breaking-Roller-Coaster-Speeding-to-the-Adventuredome-at-Circus-Circus-Las-Vegas.pdf) establishes custom S&S design replacing Rim Runner and planned December 2013 opening. Preliminary 70 ft / 75 sec are superseded by opening publicity. No exact construction start/end dates verified; no relocation found or asserted.
- Temporary closure: 2019-03-25 after rider fall; reopened by August 5, 2019 following inspection/recertification, operator-rule revisions and restraint-sensor changes. [KSNV](https://news3lv.com/news/local/four-months-after-a-double-amputee-fell-from-el-loco-roller-coaster-ride-re-opens) and [KTNV quoting MGM](https://www.ktnv.com/news/el-loco-roller-coaster-re-opens-after-womans-fall-in-march). Year precision used for reopening, retaining “reopened by August 5” in the history description: the August 5 report confirms an already-completed reopening and does not establish the event month. Indexed ACE/Review-Journal leads suggest August 2 but their full pages were blocked, so that date is not adopted.
- Manufacturer/model: reused `s-s-worldwide` for manufacturer and designer. El Loco custom installation is confirmed. Linked `rideModel.rideModelId` to the newly available `s-and-s-el-loco` family. No `customConfiguration` flag is added because the shared family currently has no standardized child models; the custom layout remains documented in factual prose and the park announcement. Removed the resolved dependency from the backlog. [Manufacturer brochure](https://assets-global.website-files.com/60be9a2c8c73a085920bb514/63c84c8912060fb07222ae80_S%26S%20El%20Loco%20Coaster.pdf) reviewed; catalog numbers were not applied to this custom installation.
- Specifications: steel track, two inversions, length 396.24 m, height 27.432 m, speed 72.42 km/h, four riders per vehicle, 72 sec duration, minimum 122 cm (48 inches rounded for integer field). Vehicle count and throughput blocked pending full article access. No separately established drop height, positive maximum G, track gauge or installation-specific lift hardware asserted. Opening release’s negative 1.5 G claim cannot populate the positive-only maximum-G field. Precise drop angle omitted: park publicity says beyond vertical, while Wikipedia reports 90 degrees. Source descriptions document this disagreement and the 72/73-second duration difference.
- Official link retained in sources because attraction schema has no website field.

## Languages and source access

The [installation Wikipedia article](https://en.wikipedia.org/wiki/El_Loco_(Adventuredome)) has no linked translations. The [discovery model page](https://en.wikipedia.org/wiki/El_Loco_(roller_coaster)) links German and Dutch. [Dutch model page](https://nl.wikipedia.org/wiki/El_Loco) opened and reviewed; generic values were not assigned to the custom ride. [German model page](https://de.wikipedia.org/wiki/El_Loco_(Achterbahnmodell)) indexed the installation/opening date but failed full-page retrieval. Primary manufacturer language and local reporting are English and were prioritized. Regional/enthusiast paths included Theme Park Insider (retrieved), ACE (403), Coaster101 (verification screen), Las Vegas Weekly (403), Las Vegas Sun (402), and Amusement Today (PDF size limit/direct 403). Concrete supported subset applied; inaccessible leads were not treated as inspected evidence.

Access/reuse decision: no systematic specialist-database extraction. RCDB, Coasterpedia and database-derived aggregator values were not imported. Facts rely on official releases, current park list, firsthand journalism, local news and limited Wikipedia identity/type support. No Nominatim calls. No schema changes.

## Commons handoff

[Category:El Loco (Adventuredome)](https://commons.wikimedia.org/wiki/Category:El_Loco_(Adventuredome)) lists three files. Metadata reviewed for:

- https://commons.wikimedia.org/wiki/File:El_Loco_(Adventuredome)_1.jpg — Jeremy Thompson, 2017-07-03, CC BY 2.0; 2736 × 1824, 3.89 MB. Flickr origin https://www.flickr.com/photos/rollercoasterphilosophy/35689635666/; Commons FlickreviewR check recorded 2022-10-21. Viewing-area candidate.
- https://commons.wikimedia.org/wiki/File:El_Loco_Adventuredome_Las_Vegas.jpg — John Biehler, 2014-05-14, CC BY-SA 2.0; 3264 × 2448, 2.64 MB. Flickr origin https://www.flickr.com/photos/retrocactus/14301527026/; Commons records license verification on transfer.
- https://commons.wikimedia.org/wiki/File:El_Loco_(Adventuredome)_2.jpg — category discovery only; individual page inaccessible.

No candidate was visually verified: thumbnail/original viewing failed with cache misses and in-app browser unavailable. Image selection remains provisional; coordinator must inspect and verify before import. No local image asset paths or image IDs created.

## Validation

`pnpm check` passed after the final source addition: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,697 entries across 15 collections. Content-loader notice about the existing empty contributors directory remains unrelated. `git diff --check` passed. Reviewed the full new-file diff with `git diff --no-index /dev/null`; identity, source claims, existing dependency IDs, units and chronological history checked. The model dependency is now resolved; image work and vehicle-count/throughput verification remain deferred as described above.

Follow-up: re-read the shared model and attraction, applied the family relationship, and removed retrieval-method commentary from the public source description. Shared model and other attractions were not edited. Follow-up `pnpm check` passed: Astro checked 115 files with 0 errors, warnings or hints; data validation passed for 6,713 entries across 15 collections. `git diff --check` also passed.

Date-precision review: corrected reopening from `2019-08` to `2019`, preserving the sourced upper bound “reopened by August 5.” Source description and coverage above reconciled. `pnpm check` passed: 115 Astro files with zero errors, warnings or hints; 6,749 entries across 15 collections validated. Scoped whitespace/diff checks passed; repository-wide diff check noted an unrelated trailing blank line in `.oadb-agent/research-notes/wikipedia-balloon-13.md`, left untouched. This correction changed only the attraction JSON and this report. No staging or commits.
