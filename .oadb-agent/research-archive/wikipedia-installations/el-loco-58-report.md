# Timber Drop enrichment report

Research checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed files

- `src/content/attractions/timber-drop-q3528731.json`
- `src/content/organizations/atelier-artistique-du-beton.json`
- `.oadb-agent/research-notes/wikipedia-el-loco-58.md`
- `.oadb-agent/research-archive/wikipedia-installations/el-loco-58-report.md`

Existing immutable ID q3528731, park q950545, slug and draft:false preserved. Added the explicitly authorized minimal theming-company organization. No shared model, asset, schema, staging or commit changes made by this worker. Concurrent unrelated changes preserved.

## Applied evidence

- Official current listing https://www.fraispertuis-city.fr/dans-le-parc/timber-drop/ supports operating identity, 2011 opening year, 400 m track, 66 km/h maximum speed, 113.1° drop and 122 cm access minimum. Official URL is retained in sources (no dedicated attraction website field).
- Local construction coverage https://www.fraispfan.fr/nouveautes/nouveautes-2011/ supports S&S Power / El Loco, four four-seat cars, two inversions and roughly 30 m height. Existing organization s-s-worldwide reused. Classification: model family; no exact variant established. Linked the now-existing shared `s-and-s-el-loco` family without a custom-configuration flag.
- https://www.fraispfan.fr/histoire/evenements/inauguration-de-timber-drop/ and firsthand https://forum.coastersworld.fr/threads/fraispertuis-inauguration-de-timber-drop-01-07-2011.5643/ distinguish the invited ceremony on 1 July 2011 from public opening.
- https://www.parkstrip.fr/2011/07/timber-drop-ouvre-ses-portes.html is a contemporary 2 July 2011 report stating opening that day. This resolves the erroneous 12 July English Wikipedia infobox (its own prose also says 2 July).
- All four linked Wikipedia editions checked: https://fr.wikipedia.org/wiki/Timber_Drop , https://en.wikipedia.org/wiki/Timber_Drop , https://nl.wikipedia.org/wiki/Timber_Drop , https://pl.wikipedia.org/wiki/Timber_Drop . No German standalone article found. Polish page supplements chain-lift/steel evidence. French and Dutch pages give 420 m versus official/Polish 400 m; source description preserves discrepancy. Heights 29.26/29.3/30 m differ in precision; stored 30 m is explicitly approximate in sources.
- Manufacturer English-language research included its archived announcement linked by English Wikipedia (archive fetch unavailable), current guessed El Loco product path (unavailable), and English trade coverage https://parkworld-online.com/oct-goes-ott-with-ss/ . Local evidence independently establishes model and manufacturer.
- No supported closure, relocation, renaming, retracking or train replacement surfaced. No authoritative current hourly throughput or cycle timing found; no speculative metrics added. Wikipedia reports 80-second ride duration, but this was not treated as an operational cycle-time measurement. No existing park-region dependency matched the informal lumberjack setting.

## Commons and shared dependencies

Preferred candidate: https://commons.wikimedia.org/wiki/File:Timber_drop.jpg . Main drop, own work by Freddo, 1 July 2011, CC BY-SA 3.0, JPEG 2448×3264, 1.62 MB. File metadata inspected; thumbnail fetch failed (cache miss). Subject fit is metadata-supported only pending coordinator visual inspection and byte validation. No download/import attempted due to assigned coordinator ownership and reported HTTP 429. Existing park overview image was not repurposed without ride-specific visual verification.

Other search leads: https://commons.wikimedia.org/wiki/File:Timber_Drop_(Fraispertuis-City)_(1).jpg (Gzen92, 28 August 2024, 3648×5472, 4.87 MB; license/visual verification pending) and https://commons.wikimedia.org/wiki/File:Timber_Drop_c%C3%B4t%C3%A9_parking.jpg (Aurkawl, 15 August 2020; fetch unavailable). No asset path exists from this work.

Coordinator follow-up is limited to inspecting/importing the selected Commons image. Linked the existing El Loco model and added `atelier-artistique-du-beton` with a theming role. Identity confirmed from https://www.aab-fr.com/mentions-legales/ and https://www.aab-fr.com/beton-projete/ ; the existing Fraispfan source explicitly credits AAB and the park teams for the scenery. No matching organization existed before creation. Public prose contains ride facts only, with no internal dependency commentary.

## Access/reuse and validation

No systematic specialist-database extraction. RCDB/Captain Coaster and other database snippets were discovery only, not factual record sources. Applied evidence comes from the official park, individual local reporting and explicitly cited Wikipedia pages. No Nominatim requests.

`pnpm check` passed: Astro 115 files, 0 errors/warnings/hints; data validation 6684 entries across 15 collections. `git diff --check -- src/content/attractions/timber-drop-q3528731.json` passed. Reviewed the target diff for identity, supported values, references and preserved draft state. Research is applied except coordinator-owned image verification/import.

Follow-up validation: `pnpm check` passed after model/theming relationships (115 Astro files, zero errors/warnings/hints; 6715 entries across 15 collections). Scoped `git diff --check` passed. Reviewed both relationship IDs and minimal organization sources. Only Commons verification/import remains with the coordinator.
