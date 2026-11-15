# flat-a-115 — Bulgy the Whale at Tinkertown

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/bulgy-the-whale-tinkertown.json` — new published ride, seasonal, outdoor, official description and 30–52 inch height range converted to rounded integer centimetres (76–132).
- `src/content/parks/tinkertown-family-fun-park.json` — necessary missing park dependency, official current postal address and seasonal status, country/province hierarchy.
- `.oadb-agent/research-notes/wikipedia-flat-a-115.md` — unresolved attribution, historical/technical facts and blocked Commons inspection.
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-115-report.md` — this report.

No existing park, organization, model, taxonomy, image or other attraction records edited. No staging, commits or cleanup.

## Evidence and coverage

- Identity/current status **applied**: https://www.tinkertownfunpark.com/rides explicitly lists Bulgy The Whale. https://www.tinkertownfunpark.com/park-info and https://www.tinkertownfunpark.com/ explicitly say closed for the 2026 season, see you in 2027. Seasonal closure is not permanent removal.
- Official photo **inspected**: https://static.wixstatic.com/media/62591f_63fe9da5dcd645c6b9eb3d7c1deb0177~mv2.jpg shows colourful fish-shaped cars on radial arms beneath a canopy, outside. Downloaded only to `/tmp/flat-a-115-bulgy.jpg` for evidence inspection; not an eligible Commons asset and not imported.
- Restrictions **applied**: official ride directory specifies minimum 30 inches, maximum 52 inches; exact conversions are 76.2 and 132.08 cm. Schema accepts integer centimetres.
- Manufacturer/model **unresolved**: https://en.wikipedia.org/wiki/Bulgy_the_Whale is the discovery lead; available page has “Add languages” and no linked translations. English is also the US manufacturer’s home language and the local language. Searches additionally included French “baleine”; no independent attribution emerged. Coasterpedia discovery result names Eyerly, but was not harvested as a database. https://lagoonhistory.com/project/attractions/bulgy-the-whale/ was read directly with urllib after browser timeout; it establishes Eyerly’s family and describes Lagoon, not Tinkertown’s provenance. No variant or custom configuration asserted; no missing shared dependency fabricated. Model/organization absent when checked.
- Dates/history **notFound**: official park history, English/French local searches and Wikipedia do not establish this ride’s opening, manufacture, relocation or alteration date. No invented events. Regional fallback https://www.tourismwinnipeg.com/things-to-do/family-fun/display%2Clisting/06586/tinkertown-family-fun-park mentions Bulgy in search results but direct access returned 403; not used for stored facts.
- Technical specifications **notFound** beyond official height limits and motion/photo. Generic eight-vehicle model capacity is not asserted for this installation, and Wikipedia’s erroneous “8 riders per hour” is excluded.
- Park/region **applied/notFound**: current address comes from the official footer: 56111 Murdock Road, Springfield, MB R5T 0H3. No named physical park region was established; “Children’s Rides” is a directory category. New park has only necessary supported dependency fields, not speculative owner/operator links.
- Geography **applied**: https://www.openstreetmap.org/api/0.6/relation/390841.json read directly, confirming Manitoba `admin_level=4`, English name and `ISO3166-2=CA-MB`. https://www.openstreetmap.org/relation/390841 recorded as ODbL provenance. Country/province hierarchy only; no coordinates guessed, no Nominatim calls. Canada already has published park records.
- Commons **blocked/notFound**: targeted searches for Tinkertown, Bulgy and Manitoba found https://commons.wikimedia.org/wiki/Category:Tinkertown_Family_Fun_Park but category and API were blocked (403). No suitable ride File URL verified. Statue lead https://commons.wikimedia.org/wiki/File:Tinkertown,_Murdock_Rd,_Winnipeg_(506065)_(25658769593).jpg is a giraffe per category listings; unsuitable for this ride and not fully inspected. No downloads/imports/shared image writes.

## Access and reuse

Official sources used for narrowly paraphrased factual claims. Wikipedia discovery independently corroborated for identity/status. OSM is approved ODbL data with attribution. No systematic database extraction; Coasterpedia and RideHeightChecker search results were discovery only. Historical Billboard PDF access returned 403 and was not used as read evidence.

## Checks

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings, 0 hints; data validation passed (6,767 entries across 15 collections). The content loader emitted the existing empty-contributors-directory notice. Reviewed both new JSON files with `git diff --no-index /dev/null <path>`: identities are unique, park reference resolves, unsupported history/capacity/model are not invented, and no shared records or assets are changed.
