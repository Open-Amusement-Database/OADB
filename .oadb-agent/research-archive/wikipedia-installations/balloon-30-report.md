# Mongolfiere, Mirabilandia — enrichment report

Researched 2026-11-15 in the assigned wikipedia-ride-installations worktree on codex/wikipedia-ride-installations. No staging or commits. Existing concurrent changes preserved.

## Exact changed files

- src/content/attractions/mongolfiere-mirabilandia.json (new)
- .oadb-agent/research-notes/wikipedia-balloon-30.md (new)
- .oadb-agent/research-archive/wikipedia-installations/balloon-30-report.md (new)

No shared park, organization, model, taxonomy or image changes. Reused q180878 (Italian Mirabilandia; existing draft flag untouched), zamperla and zamperla-balloon-race-12. No missing dependencies. No schema changes or Nominatim requests.

## Applied findings and evidence

- Identity, location, opening: https://www.mirabilandiaforever.it/attrazioni-rimosse/mongolfiere/ identifies the former Vecchia Europa ride near Music and 24 Ore, opened 1992. Direct HTML fetched successfully after browser timeout. Supports four-seat baskets, rotation/lift/tilt, 90 cm historical minimum height. The 1992 year is corroborated by the independent profile below; no precise opening day inferred from the park date.
- Manufacturer/configuration: https://www.freizeitpark-welt.de/freizeitparks/mirabilandia/attraktionen/mongolfiere-r376 explicitly identifies Zamperla Ballon Race and 12 gondolas, four seats each. Exact variant mapped to existing Balloon Race 12. This independently corroborates the Wikipedia discovery attribution; no Chance or Morgan evidence found for this installation. No custom flag needed.
- Specifications: same installation profile reports three-minute duration, 600 riders/hour, 10 m riding height. Capacity 48 calculated as 12 x 4; four seats independently corroborated by the Italian fan page. Reported riding height retained in prose rather than misrepresented as structural height. Throughput is reported, not observed. Historical restrictions are not current visitor advice.
- Status: removed; https://www.mirabilandiaforever.it/2017/08/28/novita-2019-mirabilandia-location-dimensione/ describes the empty former site. The dated status event records confirmation by 2017-08-28, not an invented dismantling date. Google-derived area measurements and future speculation excluded.
- Closure conflict: https://fr.wikipedia.org/wiki/Mirabilandia gives 2013; Mirabilandia Forever gives 2014. Both represented as sourced date candidates, no preferred date. Italian Wikipedia search result also reports 2013. Exact final operation/removal distinction remains unknown and is documented in the record.
- Official/current identity check: https://www.mirabilandia.it/attivita/attrazioni/boots-balloons and https://www.mirabilandia.it/en/organizza-la-tua-visita/attivita/attrazioni reviewed. Current Boots’ Balloons is in Nickelodeon Land; no unsupported continuity or transferred access restrictions. No historical official Mongolfiere page located.

## Search coverage and limitations

Discovery https://fr.wikipedia.org/wiki/Balloon_Race and available linked English https://en.wikipedia.org/wiki/Balloon_Race_(ride), German https://de.wikipedia.org/wiki/Samba_Balloon and Dutch https://nl.wikipedia.org/wiki/Luchtballonnencarrousel reviewed. These broadly group related types and do not independently settle this installation. Park pages checked in Italian, French, German and English (https://en.wikipedia.org/wiki/Mirabilandia_(Italy)); Spanish fetch failed. Local Italian and German enthusiast sources supplied the useful corroboration. Zamperla website search found no installation-specific historic page; shared model source was read locally and left unchanged. Coasterpedia product search results were discovery leads, not imported bulk data.

All applicable enrichment lanes investigated: public identity, park/area, status, opening/closure/removal, manufacturer/model, specifications, official links, Commons. Sale/relocation, modification history and exact operating dates not found. No modification or relocation invented. Physical location described without adding a shared region entity. Relevant follow-ups are in the active notes.

Commons search: name plus Mirabilandia web searches and https://commons.wikimedia.org/wiki/Category:Mirabilandia yielded no identified suitable file. Direct API search returned HTTP 403. Coasterpedia category lists a 2007 Mongolfiere photograph, but it is not established as Commons material. No file imported, no image IDs or primary image set.

## Access/reuse decision

This was a single-attraction editorial lookup, not systematic database extraction. Freizeitpark-Welt robots.txt and https://www.freizeitpark-welt.de/impressum.php fetched directly: Googlebot exclusions concern newsletter, forum and internal database endpoints, not the public attraction profile. Impressum reserves copyright in authored text and photographs; no images or prose copied. Narrow facts paraphrased with attribution and corroboration. Mirabilandia Forever commentary paraphrased; no photos copied. Wikipedia used for discovery and explicit date disagreement. No restricted database harvested.

## Checks

Re-read target existence and shared model before creating the record; reviewed the full new-file diff and notes. pnpm check passed: Astro 115 files, zero errors/warnings/hints; data validation 6,659 entries across 15 collections. Initial sandbox runs could not write Astro caches in this worktree; rerun with authorized elevated filesystem access succeeded. Normal empty contributors collection log warning remains unrelated. Only the three owned files above should be included in this chat’s commit.
