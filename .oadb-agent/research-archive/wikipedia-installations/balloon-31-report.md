# Balloon 31 — Les montgolfières, Didi’Land

Checked 2026-11-15. Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; branch: `codex/wikipedia-ride-installations`.

## Exact changed files

- `src/content/attractions/les-montgolfieres-didiland.json` — new published attraction; immutable ID `les-montgolfieres-didiland`; existing park `q3026873` and manufacturer `technical-park` reused.
- `src/content/rideModels/technical-park-balloon-tower.json` — new manufacturer-sourced model family, linked from the attraction.
- `.oadb-agent/research-notes/wikipedia-balloon-31.md` — cleared the resolved model dependency; no outstanding backlog items.
- `.oadb-agent/research-archive/wikipedia-installations/balloon-31-report.md` — this coverage/evidence/check report.

The two `.oadb-agent` files are ignored by Git. No staging, commits, unrelated shared entity changes, schema changes, assets or image records. All concurrent files preserved.

## Coverage and evidence

| Lane | Outcome | Evidence / decision |
| --- | --- | --- |
| Identity and official link | Applied | https://www.didiland.fr/attraction/38-les-montgolfieres supplies the current public name **Les montgolfières**, associated with Didi’Land. No existing park-scoped ride was found. |
| Status | Applied | Current official attraction page, with 2026 season context, continues to list the ride. `operating` represents ongoing operation, not daily opening during the winter off-season. |
| Park / district | Applied / notFound | Existing park `q3026873` reused; no named themed district established. |
| Manufacturer and model | Applied | https://www.technicalpark.com/global-europe/ explicitly lists **Balloon Tower — Didiland — France**. This resolves the incorrect Zamperla attribution in the discovery page. Existing manufacturer reused. Following exclusive assignment of the missing model, created `technical-park-balloon-tower` from the official product page and linked it through `rideModel.rideModelId`. No custom configuration asserted. |
| Fingerprint / classification | Model family confirmed | https://www.technicalpark.com/amusement-rides/balloon-tower/ describes a central column, rising rotating crown, eight balloon gondolas with four seats each. This is a tower ride, not the tilting Zamperla Balloon Race. No bespoke configuration asserted. |
| Opening | Applied, secondary evidence | https://www.parkwelt.info/fahrgeschfte/34xi1usbbre6entaa1dj03fmt5kp63 reports 2007. French Wikipedia’s park article agrees. Month/day or contemporary opening announcement not found; source descriptions explicitly preserve this evidence level. |
| Capacity | Applied | Parkwelt reports eight gondolas, four seats each, 32 riders per cycle; manufacturer product description corroborates. |
| Admission | Applied subset | Official ride page: below 100 cm prohibited; 100–140 cm accompanied; above 140 cm alone. Minimum 100 cm applied; strict unaccompanied boundary preserved in source prose rather than inventing an inclusive threshold. |
| Other specifications | notFound for this installation | Manufacturer catalog https://www.technicalpark.com/wp-content/uploads/2014/03/balloon-tower-amusement-rides-doc.pdf describes general product dimensions/throughput, not a Didi’Land-specific as-built specification. Those values were not copied to the ride. No installation-specific speed, duration or throughput established. |
| Closure, relocation, modification | notFound | Targeted French/German searches, current official page, park history and manufacturer references produced no supported transition beyond the reported opening. No negative historical claim is asserted. |
| Commons | notFound | https://commons.wikimedia.org/wiki/Category:Didi%27Land and Commons API category listing contain only Drakkar, La Pomme and Magic Mouse photos. Commons file search `Didiland` returns the same three; targeted web queries using Didi’Land, montgolfières and balloon found no subject image. No candidate selected/imported; no provenance or asset path applies. |

## Research paths and access

- Discovery https://fr.wikipedia.org/wiki/Balloon_Race was treated as a lead. Its Zamperla claim loses to the manufacturer’s installation-specific listing.
- https://fr.wikipedia.org/wiki/Didi%27Land identifies Technical Park and 2007 but uses the generic Balloon Race label. Its only linked translation, https://de.wikipedia.org/wiki/Didi%E2%80%99Land, adds no target-specific facts.
- Discovery article translations checked: https://de.wikipedia.org/wiki/Samba_Balloon, https://en.wikipedia.org/wiki/Balloon_Race_(ride), https://nl.wikipedia.org/wiki/Luchtballonnencarrousel. No additional Didi’Land-specific evidence. No Italian translation linked; Italian manufacturer’s own English-language product/reference pages used.
- French historical searches included `nouveauté 2007`, `ouverture`, `fermeture rénovation` and Ameworld; German local enthusiast coverage was opened directly. No stronger exact-date evidence emerged.
- Parkwelt web-reader opens failed with cache-miss, but direct HTTP retrieval succeeded and its article text was read. Commons category web-reader failed similarly; its API category and file-search responses succeeded. One Commons API search variant returned HTTP 403; the broader `Didiland` query subsequently succeeded.
- No systematic third-party database extraction. Coaster.cloud/Coasterpedia search results were discovery only; no records copied. Parkwelt was a single targeted editorial article, not a database bulk export. No restricted database, Google Maps or Nominatim data used.
- Official 2026 leaflet was discovered and opened but yielded no readable text through the web tool; no additional claim relies on it.

## Checks and handoff

Initial `pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6659 entries across 15 collections. The final `pnpm check` after adding and linking the model also passed: 115 files, 0 errors/warnings/hints, and 6674 entries across 15 collections. `git diff --check` passed. Initial content sync printed an existing empty-contributors-directory warning.

Reviewed the complete new-file diff for identity, sources, allowed fields, reference integrity and scope. No existing IDs or draft flags were changed. The local write and check required approved sandbox escalation because the assigned worktree is outside this chat’s default writable roots.

**Handoff:** model dependency resolved under the follow-up assignment. Both attraction and model are ready for the coordinator’s separate commit. The backlog is empty; known historical/specification limitations remain documented in the record and coverage table. Commons imports remain centralized.
