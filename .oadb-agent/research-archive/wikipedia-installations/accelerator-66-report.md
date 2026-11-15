# Furius Baco enrichment — accelerator-66

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`. No existing park-scoped ride was found; added a non-draft record, reusing park `q58051219` and manufacturer `intamin`. Existing park draft flag preserved.

## Exact owned paths

- `src/content/attractions/furius-baco-portaventura-park.json`
- `src/content/rideModels/intamin-wing-coaster.json`
- `src/content/organizations/ingenieurbuero-stengel.json`
- `src/content/organizations/ride-construction-service-worldwide.json`
- `.oadb-agent/research-notes/wikipedia-accelerator-66.md`
- `.oadb-agent/research-archive/wikipedia-installations/accelerator-66-report.md`

## Applied evidence and coverage

- Identity, area, operating lifecycle status and 140–195 cm rider restrictions: [current official page](https://www.portaventuraworld.com/atracciones/furius-baco). Status is not same-day availability.
- Manufacturer and model-family classification: [Intamin project](https://www.intamin.com/project/furius-baco/) and [Wing Coaster product](https://www.intamin.com/product/wing-coaster/). Created `intamin-wing-coaster` and linked the ride, after checking all existing models for equivalents. B&M Wing Coaster is a different manufacturer's family. Re-read `intamin-accelerator-coaster` but left it unchanged: current Intamin Wing Coaster covers multiple propulsion systems, so no unsupported parent relationship was introduced. No standardized children or custom-configuration flag were added. Hydraulic propulsion and historical Accelerator terminology remain in the ride record.
- Company relationships: created minimal German company records `ingenieurbuero-stengel` and `ride-construction-service-worldwide` after checking names, website domains and IDs for equivalents. Added subject-side designer and builder roles. [Stengel imprint](https://www.rcstengel.com/de/impressum) establishes company identity; [official engineering overview](https://www.rcstengel.com/de/ueber-uns) confirms its business. The ride credit is supported by the contemporary [Attractions Management supplier/product report, 3 September 2007](https://www.attractionsmanagement.com/index.cfm?codeID=31693&pagetype=products&subject=product), retrieved through direct HTML after web-tool fetch failed. Its precise engineering work package is not asserted. [RCS official references](https://www.rcsgmbh.eu/referenzen) list the 2007 Intamin launch coaster at PortAventura, corroborating the named Pafans construction account; [RCS homepage](https://www.rcsgmbh.eu/) establishes the legal name and German identity. Only the relevant contractor project was extracted, not the reference database or linked RCDB records.
- Speed 135 km/h, height 15 m and maximum claimed capacity 1,500/hour: manufacturer project HTML counters. Browser text renders initial zeros; raw `data-end-val` values were inspected: length 858, speed 135, capacity 1500, height 15. Park length 850 is used, with 858 retained in source descriptions.
- Hydraulic launch and 4.7 g: [official technical article](https://www.portaventuraworld.com/blog/como-alcanza-velocidad-furius-baco). Launch time varies between 3 and 3.5 seconds even within official material; not forced into a single value.
- Three 24-rider trains: [German enthusiast review](https://www.freizeitpark-welt.de/freizeitparks/port_aventura/attraktionen/furius-baco-c304). One inline twist also corroborated by [Pafans guide](https://www.pafans.com/portaventura/portaventura-park/mediterrania/furius-baco).
- Construction 2006: [local retrospective](https://www.pafans.com/actualidad/2025/la-construccion-de-furius-baco-90568). Public opening has sourced 5/7 June 2007 candidates; exact first access is uncertain. The 7 June press inauguration is separately confirmed by [contemporary Pafans](https://www.pafans.com/actualidad/2007/rossi-inaugura-furius-baco-90274) and [official retrospective](https://www.portaventuraworld.com/blog/atracciones-mas-rapidas-portaventura-world). The latter reports 55-second ride time, retained in capacity notes without equating it with dispatch cycle time.
- No supported permanent closure, relocation, conversion or train replacement was identified in reviewed official/local/history sources. Current and original manufacturer remain Intamin; no reconstruction was inferred. Official URL retained as a source because the attraction schema has no website field.

## Language and access coverage

Opened Wikipedia editions [English](https://en.wikipedia.org/wiki/Furius_Baco), [German](https://de.wikipedia.org/wiki/Furius_Baco), [Spanish](https://es.wikipedia.org/wiki/Furius_Baco), [Catalan](https://ca.wikipedia.org/wiki/Furius_Baco), [French](https://fr.wikipedia.org/wiki/Furius_Baco), [Dutch](https://nl.wikipedia.org/wiki/Furius_Baco), [Russian](https://ru.wikipedia.org/wiki/Furius_Baco), [Swedish](https://sv.wikipedia.org/wiki/Furius_Baco). These are all eight linked editions; Italian was not available. English/German/Swedish give 5 June; Spanish/Catalan/French give 7 June. Height varies 13–15 m; primary manufacturer 15 m is used. Wikidata Q1474975 resolved through the Wikipedia Wikidata link. Spanish Pafans and German Freizeitpark-Welt provided local/home-language corroboration. Coastersandmore and 3Cat discovery leads failed full-page retrieval and were not applied. No RCDB data extracted, no systematic third-party database extraction, no Nominatim requests.

## Commons handoff

[File:Furius Baco Port Aventura 1.jpg](https://commons.wikimedia.org/wiki/File:Furius_Baco_Port_Aventura_1.jpg): own work, Михаило Јовановић, 25 May 2013, CC BY-SA 3.0, 4000×3000 JPEG, 3.93 MB. Metadata page opened successfully. Preview fetch failed and IAB browser was unavailable, so visual suitability and original validation remain pending with coordinator. [File:Furius_Baco.jpg](https://commons.wikimedia.org/wiki/File:Furius_Baco.jpg) and [File:FuriusBaco.jpg](https://commons.wikimedia.org/wiki/File:FuriusBaco.jpg) were also discovered but page retrieval failed. No downloads, assets, imports or shared image edits.

## Validation

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,707 entries across 15 collections. The loader noted the pre-existing empty contributors directory. `git diff --check` passed. Reviewed the full new ride via `git diff --no-index /dev/null`, confirming identity, resolved existing park/manufacturer IDs, scope, source descriptions, date candidates and absence of image edits. No staging or commits performed. Both `.oadb-agent` files are gitignored and require explicit force-add by the coordinator if they are to be committed.

Follow-up dependency enrichment: `pnpm check` passed after adding the family and two organizations: 115 Astro files, 0 errors/warnings/hints; 6,749 data entries across 15 collections. Scoped `git diff --check` and explicit new-file `git diff --no-index --check /dev/null` reviews passed. A whole-worktree whitespace check reported a concurrent blank line at EOF in `.oadb-agent/research-notes/wikipedia-balloon-13.md`; that unrelated file was left untouched. Notes now retain only the coordinator-owned Commons image handoff. No staging or commits.

Coordinator image follow-up: verified Commons File-page metadata and actual image. Clear waterfront track view, photographed 2013-05-25 by Михаило Јовановић, CC BY-SA 3.0. Imported the verified original with the repository CLI and linked image 40b140ea-cc89-4e65-88d7-8b30541cae1d. Asset public/uploads/40b140ea-cc89-4e65-88d7-8b30541cae1d.jpg; provenance and license retained on its image record.
