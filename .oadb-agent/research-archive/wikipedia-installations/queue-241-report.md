# Queue 241 completion report — Crazy Bus at Energylandia

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed files

- `src/content/attractions/crazy-bus-energylandia.json` — new sourced attraction, stable park-scoped ID/slug and `draft: false`.
- `.oadb-agent/research-notes/wikipedia-queue-241.md` — unresolved dependency and evidence gaps only.
- `.oadb-agent/research-archive/wikipedia-installations/queue-241-report.md` — this report.

No shared model, organization, park, image record or asset was edited. Existing Energylandia `q23805582` retains `draft: true`. No staging, commit or cleanup performed.

## Results and evidence

| Lane | Outcome | Evidence / limitation |
| --- | --- | --- |
| Identity and park | Applied | Crazy Bus, Energylandia `q23805582`, Bajkolandia, current number 88: https://energylandia.pl/atrakcje/bajkolandia/crazy-bus/ and English translation https://energylandia.pl/en/attractions/little-kids-zone/crazy-bus/. No existing park-scoped attraction matched. |
| Current state | Applied | Official Polish and English pages explicitly say summer-season operation; stored `seasonal`. No evidence of permanent closure/removal. |
| Manufacturer/model | Manufacturer applied; model relationship blocked | Official park names SBF. https://sbfrides.com/products/flying-bus/ redirects to https://www.sbfvisagroup.com/rides-1__trashed/family-rides/flying-bus/, describes Flying Bus T.02.17, and credits Energylandia among its photographs. https://coasterpedia.net/wiki/Crazy_Bus_(Energylandia) and Polish enthusiast https://energylandia.fandom.com/pl/wiki/Crazy_Bus identify this installation as Flying Bus. Reused `sbf-visa-group`; no suitable shared model exists. Coordinator should create/link the family, not reuse Zamperla Crazy Bus. Exact generation/custom configuration unproven. |
| Fingerprint | Applied | Bus-themed passenger platform moving vertically on two rotating arms, remaining upright: park identity/photos, SBF product description, and https://pl.wikipedia.org/wiki/Energylandia. |
| Announcement/history | Applied | https://www.parcplaza.net/2016/10/energylandia-promet-17-nouveautes-en.html (2016-10-03 publication) lists Flying Bus among 2017 additions. https://www.parkerlebnis.de/energylandia-2017-kinderfahrgeschaefte-neu_33049.html corroborates promotional name and motion. These are announcement coverage, not proof of opening. No operational rename inferred. |
| Opening | Applied with year precision | Coasterpedia and Polish enthusiast reference report 2017. Exact 17 April claim left unasserted after checking its cited archive: https://web.archive.org/web/20170606210101id_/https://energylandia.pl/news/bajkolandia/ only announces the expansion and displays a 2016-12-20 event date. Current original redirects to the present Bajkolandia directory. |
| Closure/relocation/modification | Not found | Current official directory, 2016 announcements, archived 2017 expansion page and installation histories revealed no supported closure, relocation or physical modification. No events invented. |
| Capacity | Applied, qualified | 24 riders/cycle from Coasterpedia and Polish local enthusiast page. Manufacturer offers 18/24 seats; Parkerlebnis’s announcement says more than 18. The record labels installation capacity as reported. |
| Other specifications | Not found for this installation | SBF catalog gives 10.2 × 5.7 m footprint, 6.2 m overall height, 37 kW, and approximately 360/480 hourly riders. No installation-specific corroboration; omitted. Do not convert overall equipment height to trajectory height. |
| Access | Unresolved | Official pages publish age 2–13 with guardian and 120 cm separately. Stored in source explanation; numeric height fields omitted pending clear rules. |
| Official links | Applied | Official Polish and English attraction URLs retained in sources (no separate website field in attraction schema). |
| Commons images | Not found | Commons category and searches below found no suitable File candidate. No import requested or asset written. |

## Language and source coverage

- Opened Dutch discovery https://nl.wikipedia.org/wiki/Vliegend_tapijt_(attractie): Crazy Bus/Energylandia is an example of a generic ride type; not proof of a Zamperla model.
- Opened park Wikipedia pages in Polish, English, Spanish, Italian, German and French: https://pl.wikipedia.org/wiki/Energylandia, https://en.wikipedia.org/wiki/Energylandia, https://es.wikipedia.org/wiki/Energylandia, https://it.wikipedia.org/wiki/Energylandia, https://de.wikipedia.org/wiki/Energylandia, https://fr.wikipedia.org/wiki/Energylandia. English/Spanish identify SBF Flying Bus; Polish describes the bus platform/two arms; Italian lists Crazy Bus without manufacturer detail; German/French provided no Crazy Bus/Flying Bus mention. Translation claims were corroborated against official park/manufacturer sources.
- Local Polish lane: official attraction and area pages, Energylandia Wiki and its archived citation. Italian-manufacturer lane: SBF’s current group catalog via the legacy product link. German and French enthusiast lanes: Parkerlebnis and ParcPlaza announcement coverage. Search-index leads from coaster.cloud and CoasterPlanner were not used as factual sources.
- Official 2017 school brochure https://energylandia.pl/wp-content/uploads/2017/03/oferta_szkolna-2017.pdf was discovered and opened, but its web rendition had no readable lines; not relied on for an opening day or specifications.

## Commons and image provenance

Inspected https://commons.wikimedia.org/wiki/Category:Energylandia (10 direct files, a roller-coaster subcategory, no identifiable Crazy Bus image). Commons file-namespace API searches for `"Crazy Bus" Energylandia`, `"Flying Bus" Energylandia`, and `Energylandia autobus` each returned zero hits. Web searches scoped to Commons likewise produced no suitable candidate. Thus no Commons File URL, creator/license or importable image is proposed. Park photograph https://energylandia.pl/wp-content/uploads/2017/09/Crazy-Bus.jpg and SBF gallery exist, but are not established Commons/free-license candidates and were not downloaded/imported.

## Access/reuse decision

This was targeted fact checking, not bulk database extraction. Coasterpedia https://coasterpedia.net/robots.txt allows reference/search access to article pages, disallows training crawlers, and specifies a 15-second crawl delay. The inspected article footer licenses article content under Creative Commons Attribution Share Alike. Used a few attributed facts with official corroboration; no prose or images copied. Fandom was a local enthusiast discovery/corroboration page, with primary citation checked independently. Wikimedia text supplied discovery leads only. No restricted database extracted, no Nominatim requests made.

## Validation

Pending `pnpm check` and final scoped diff review.

## Handoff

The supported attraction is ready for coordinator review. The model relationship is blocked on a shared SBF-VISA Flying Bus record; model creation is outside this chat’s ownership. Exact day, access-rule interpretation and installation-specific engineering measurements remain unresolved. No Commons image candidate to import.
