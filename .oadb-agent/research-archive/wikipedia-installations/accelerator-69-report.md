# Rita enrichment report

Checked 2026-11-15 in codex/wikipedia-ride-installations. No previous Rita record found by name, park or Q751928. Added non-draft record; reused park q443909 and manufacturer intamin. No shared entity edits, images, schema changes, staging or commits.

## Exact changed paths
- src/content/attractions/rita-alton-towers.json
- .oadb-agent/research-notes/wikipedia-accelerator-69.md
- .oadb-agent/research-archive/wikipedia-installations/accelerator-69-report.md

## Evidence and outcomes

- Alton Towers — Rita: https://www.altontowers.com/explore/theme-park/rides-attractions/rita/ — Official inventory checked 2026-11-15: Dark Forest, Intamin Accelerator, hydraulic launch, 2005 opening, 647 m length, 18.4 m height, 100 km/h, 4.7 G, 25 seconds, 1,150 riders/hour and 140 cm minimum. Full indexed page text available; direct retrieval returned 403. Park values adopted with manufacturer disagreement retained below.

- Intamin — Rita Queen of Speed: https://www.intamin.com/project/rita-queen-of-speed/ — Manufacturer project confirms identity. HTML counter data-end-val attributes give 640 m length, 98 km/h, 1,100 riders/hour and 21 m height. These differ from park figures. Text-only rendering shows zero before animation. Present LSM Launch Coaster website category does not establish a conversion; the park explicitly describes hydraulic propulsion.

- TowersTimes — Rita: https://www.towerstimes.co.uk/theme-park/dark-forest/rita/ — Local specialist confirms Intamin Accelerator family, actual 1 April 2005 opening, 2004 work, 20 riders per train and 2010 rename/retheme. Alternative figures are 640 m, 21 m, about 98 km/h, 1,040 riders/hour and 49 seconds; not substituted for official park figures.

- TowersStreet — Rita: https://towersstreet.com/theme-park/ride/rita/ — Corroborates opening and racing theme; dates Dark Forest rename to 20 March 2010. Also records brief Camilla - Queen of Speed publicity name in 2005, July 2012 launch-cable incident and 2016 protective walkway replacement. These do not establish a propulsion conversion or relocation.

- Alton Towers Almanac — Rita specifications: https://old.towersalmanac.com/features/rita/ritaspecs.html — Construction-era account supports September 2004 groundwork, two five-car trains with two rows of two riders per car, 140 cm minimum and 4.7 G. Its 647 m length and 18.4 m height corroborate the park listing. Its 2.3-second acceleration differs from the current park claim of 2.5 seconds.

- Wikipedia — Rita: https://en.wikipedia.org/wiki/Rita_(roller_coaster) — English, German, French and Dutch editions checked for identity, steel construction and zero inversions. They agree on 1 April 2005 opening and Intamin identity. German/French/Dutch dimensions differ from English/park figures. No conversion inferred.

Cross-language pages opened: https://de.wikipedia.org/wiki/Rita_(Alton_Towers), https://fr.wikipedia.org/wiki/Rita_(Alton_Towers), https://nl.wikipedia.org/wiki/Rita_(achtbaan), plus English above. All available editions checked; German covers manufacturer-home-language discovery. Local specialist accounts corroborate history. German specialist lead https://www.coastersandmore.de/rides/coaster05/coaster05main.shtml returned 502 and was not adopted.

Operating reflects current inventory, not daily availability. No evidence of relocation, retracking, replacement manufacturer or LSM conversion. Stengel designer attribution in Wikipedia not independently established and not applied. No unsupported drop/cost field. Dark Forest stored in prose: no existing region found, additions outside shared ownership. Reused the newly available intamin-accelerator-coaster family after reviewing its manufacturer brochure and historical family sources. No customConfiguration or bespoke variant justified.

Reuse/access decision: no systematic database extraction. RCDB and queue-times search results were discovery only, not copied. Newly written prose, primary park/manufacturer and local historical articles support applied values. Official ride link retained as a source because attraction schema has no website field.

## Commons handoff

Searched https://commons.wikimedia.org/wiki/Category:Rita_(roller_coaster); no existing image match found.
Preferred candidate https://commons.wikimedia.org/wiki/File:Alton_Towers_-_Rita_5-9-2025.jpg — BWard 1997, own work, 5 September 2025, CC BY 4.0, 4032×2697 JPEG, 2.72 MB. Description identifies Rita in action from queue. Preview retrieval failed; coordinator must visually verify before import.
Alternate https://commons.wikimedia.org/wiki/File:Rita_(Alton_Towers).JPG — Christophe Badoux (Christophe95), CC0, declared 16 August 2012, 4000×3000 JPEG, 3.02 MB. EXIF gives a conflicting 2011 date. No download/import or local asset created, per assignment and shared-service 429 warning. Rejected search false positive Rita gy 2012.jpg: singer.

## Validation
pnpm check passed: Astro checked 115 files with 0 errors/warnings/hints; data validation passed for 6,709 entries across 15 collections. Initial sandboxed attempt failed only on generated-file permissions; authorized escalated rerun succeeded. Reviewed the new-record diff, shared model reference and three owned files. git diff --check passed. Both .oadb-agent files are ignored by Git and need explicit inclusion by the coordinator if committing reports. No staging or commits performed.
