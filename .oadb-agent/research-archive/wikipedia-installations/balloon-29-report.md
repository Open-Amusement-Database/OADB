# Balloon 29 — Flug des Ikarus, Europa-Park

Checked 2026-11-15. Supported subset applied; shared model reference and image remain unresolved.

## Exact changed files
- src/content/attractions/liechtensteiner-ballonfahrt-europa-park.json
- .oadb-agent/research-notes/wikipedia-balloon-29.md
- .oadb-agent/research-archive/wikipedia-installations/balloon-29-report.md

## Findings and evidence
No existing park-scoped attraction matched Ikarus, Ballon-Fahrt or Liechtensteiner Ballonfahrt. Added one continuous-identity record under the current name; reused park q159144 without changing its draft flag. New attraction draft=false. Linked manufacturerIds to the newly available d-h-morgan-manufacturing organization after reading its successor-history evidence. No shared records changed. Removed internal dependency wording from public source descriptions. Morgan Balloon Flight model is still absent; the Knott’s worker owns that dependency. Exact official manufacturer and editorial product sources are retained below for its owner.

- Current name, operating inventory, original 1996 opening, 2023 refurbishment/relocation, Morgan manufacturer, 120 cm unaccompanied restriction, adult accompaniment under six, two-minute ride, four seats/gondola, theoretical 600 riders/hour: https://www.europapark.de/de/freizeitpark/attraktionen/liechtensteiner-ballonfahrt and English translation https://www.europapark.de/en/theme-park/attractions/liechtenstein-balloon-ride .
- Current area and ten gondolas: https://www.europapark.de/de/freizeitpark/liechtenstein . Forty riders is explicitly derived, not an independently published total. No speed, height or dimensions applied without adequate installation-specific evidence.
- Original name/Swiss area, 2007 rename/Greek area, final operation 2022-01-09, and Morgan Balloon Flight family: Dutch enthusiast retrospective https://www.pretparken.be/NL/article/2380/europa-park-neemt-afscheid-van-drie-attracties .
- Reopening 2023-03-25: official post-opening account https://mack.group/de/presse-medien/pressemitteilungen/2023-03-27/voller-vorfreude-europa-park-startet-in-den-fruehling and independent opening-weekend visit https://www.parkscout.de/magazin/saisonstart-im-europa-park-2023/ . Relocation described within history rather than inventing different postal addresses for an internal park move.
- Official refurbishment account: https://blog.europapark.de/europa-park/start-in-den-fruehling-diese-fuenf-neuheiten-erwarten-dich-im-europa-park/ .

## Discovery and reuse
Opened French discovery https://fr.wikipedia.org/wiki/Balloon_Race and available major-language translations https://de.wikipedia.org/wiki/Samba_Balloon , https://en.wikipedia.org/wiki/Balloon_Race_(ride) , https://nl.wikipedia.org/wiki/Luchtballonnencarrousel . No standalone attraction Wikipedia article established. These generic groupings do not justify a Zamperla manufacturer assignment. Official German/English park pages independently identify Morgan. English manufacturer/product search produced specialist leads but no original Morgan catalog for this installation.

Freizeitpark-Welt and Coasterpedia search results were discovery only; no systematic database extraction or values uniquely dependent on them were used. Freizeitpark-Welt robots.txt and impressum.php checks were inaccessible, so no reuse permission inferred. Sources applied are official pages and independently written editorial reports. A Komet search snippet says 2017 for the rename, while the opened 2022 Pretparken retrospective says 2007, corroborated by other discovery leads; the unverified snippet was not adopted as evidence.

## Images
No images imported. Commons name searches mainly returned Flug des Ikarus at Belantis, an unrelated Sunkid ride, rejected on park identity. Opened Greece and Switzerland Europa-Park categories. Europapark Rust.JL.jpg is a 2004 panorama of the Greek area, not established as a suitable dedicated ride view, and was not imported. Direct Wikipedia HTML access returned 403; the French gallery image could not be resolved. No asset, attribution or license changes made. Concrete follow-up is in research notes.

## Checks
pnpm check passed: 115 files, zero errors/warnings/hints; data validation passed for 6,674 entries across 15 collections. The content loader emitted its existing empty-contributors-directory notice. git diff --check passed. Reviewed the complete new JSON (untracked, so absent from ordinary git diff) for identity, sources, units, history and reference integrity. Research notes/archive are ignored by Git but exist at the requested paths. No staging, commits or shared-entity edits.
