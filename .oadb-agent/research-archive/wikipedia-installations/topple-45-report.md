# Ørnen / Topple Tower installation 45 — research report

Checked: 2026-11-15. Scope: full enrichment of the existing park-scoped ride. Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; branch: `codex/wikipedia-ride-installations`.

## Exact changed files

- `src/content/attractions/djurs-sommerland-oernen.json`
- `.oadb-agent/research-notes/wikipedia-topple-45.md`
- `.oadb-agent/research-archive/wikipedia-installations/topple-45-report.md`

No staging, commits, image downloads/imports, shared model/organization/taxonomy changes, schema changes, or Nominatim requests. Pre-existing and concurrent changes are outside this report.

## Applied findings and coverage

| Lane | Outcome | Evidence / decision |
| --- | --- | --- |
| Identity / park | confirmed | Existing immutable `djurs-sommerland-oernen`, slug and park `q593464` retained; public Danish name Ørnen; `draft: false` retained. |
| Type / environment / theme | applied | Outdoor ride with eagle decoration and rotating tilting tower, supported by the installation editorial description on the opened Freizeitpark-Welt page. |
| Present status | confirmed | `removed`, official Danish park history. |
| Opening | confirmed | 2006 retained, exact day not established. |
| Last operation | applied | 2018 closure separated from removal; exact last ride day unknown. |
| Removal | applied | Separate `statusChange` to `removed` in August 2018; contemporary reports on 21 August describe dismantling underway/already complete. No fabricated completion day. |
| Replacement | applied | Tigeren replaced it; park history records Tigeren in 2019. |
| Relocation / scrapping | notFound | No corroborated destination or disposal evidence; no relocation event asserted. |
| Manufacturer / model | applied | HUSS; reuse `huss-park-attractions` and `huss-topple-tower`. Classification: model family; no evidence requiring variant or custom flag. |
| Other company roles | notFound | No installation-specific designer/theming/builder attribution established. Shared model design history is owned by another chat. |
| Capacity / restrictions | applied | 40 simultaneous riders, published 800 riders/hour (`claimed`), 120–195 cm limits from installation-specific Freizeitpark-Welt; 40 and passenger-size range corroborated by HUSS. |
| Other dimensions / operation | conflicting / notFound | 16 m ride height has unclear basis relative to manufacturer lift/structure figures. Do not import generic 1000 pph, 55° swing, 17–20 m height as installation values. Speed/cycle duration not established. |
| Park area | notFound | No existing Djurs park-region dependency found; historical local review describes Sommerland, but no region record created for this narrow ride assignment. |
| Official links | applied | Danish and English official history plus manufacturer page retained as sources. No current dedicated ride page found; attraction schema has no website field. |
| Wikipedia | confirmed | All four available Topple Tower language versions reviewed; no dedicated Ørnen Wikipedia article established, so no misleading ride `wikipedia` link added. Danish park article also checked. |
| Commons | notFound / blocked | No confirmed suitable ride image. Generic park photo remains unviewed; see below. |

## Evidence and date reconciliation

- https://djurssommerland.dk/om-djurs-sommerland/succeshistorien-om-djurs-sommerland/ — primary history: 2006 introduction, explicitly taken down in 2018; Tigeren 2019.
- https://djurssommerland.dk/en/about-djurs-sommerland/the-djurs-sommerland-success-story/ — primary English history specifies closure in 2018. These are translations of one origin.
- https://interpark.co.uk/features/djurs-sommerland-denmark/ — trade feature confirms HUSS Topple Tower, 2006 opening and 2018 closure.
- https://www.parkerlebnis.de/djurs-sommerland-topple-tower-oernen-geschlossen_64934.html — published 2018-08-21, removal already reported. Report date is not the event day.
- https://themeparkfreaks.eu/2018/08/djurs-sommerland-sloopt-attractie-ornen/ — published 2018-08-21, dismantling underway; park cited. Web extractor failed, so article body and linked park video URL were read via direct HTTP. It corroborates month, not exact completion. It and Parkerlebnis may share a park announcement.
- https://www.freizeitpark-welt.de/freizeitparks/djurs_sommerland/djurs_sommerland_start.php?attractionid=r937 — installation-specific editorial and technical details; mid-season 2018 removal.
- https://www.hussrides.com/en/family-rides/topple-tower/ — primary model capacity/motion. German equivalent was attempted but timed out.

Wikipedia comparison (all four are available translations; none offers a different Ørnen year):

| Article | Ørnen statement |
| --- | --- |
| https://en.wikipedia.org/wiki/Topple_Tower | Opened 2006, closed 2018. |
| https://de.wikipedia.org/wiki/Topple_Tower | Opened 2006, closure 2018. |
| https://fr.wikipedia.org/wiki/Topple_Tower | 2006–2018. |
| https://nl.wikipedia.org/wiki/Topple_Tower | Opened 2006, removed 2018. |

The wider tables disagree for other installations; those records are outside this chat's ownership. Their years must not be transferred to Ørnen. https://da.wikipedia.org/wiki/Djurs_Sommerland was additionally reviewed for local context.

Discovery-only discrepancies: https://coasterpedia.net/wiki/Djurs_Sommerland lists 2018-10-21 and scrapped, contradicted on timing by August reports; its ride page gives only 2018. https://onride.de/viewtopic.php?t=19033 has a tentative 2017? in a mutable forum list. https://themeparkfreaks.eu/2020/09/de-geschiedenis-van-djurs-sommerland-2/ places the replacement narrative under 2019. None overrides primary 2018 closure/removal and contemporary August reporting; no equal-weight date candidates added for these weaker claims. The exact last operating day and disposal remain open.

## Access and reuse decision

Targeted factual verification only; no bulk extraction. Freizeitpark-Welt robots.txt was read via direct HTTP and does not exclude the public editorial ride page; https://www.freizeitpark-welt.de/impressum.php reserves authored text/images. Limited factual values were independently paraphrased and cited; no article text/photos copied, no open content license inferred. Pretparken.be robots permits its public ride page, but https://www.pretparken.be/NL/Info/TPV/Disclaimer.asp requires permission for text/media reuse. Its ride table remained a discovery lead and was not used as the record's evidence. Coasterpedia and onride were discovery-only, not extracted as factual datasets. No restricted database fact was applied without other support.

## Commons inspection / coordinator handoff

Searches: Ørnen, Ornen, Djurs Sommerland with Commons domain; park category and linked Topple Tower category. Park category contains waterpark, logo, generic park and coaster material, with no named Ørnen file. Topple Tower category opens failed and API search returned 403.

- https://commons.wikimedia.org/wiki/File:Djurs-sommerland.jpg — description identifies Træstammerne log flume, uploaded 2005, author Lars Helbo, public domain. Rejected for subject mismatch and pre-Ørnen date.
- https://commons.wikimedia.org/wiki/File:8581_Nimtofte,_Denmark_-_panoramio.jpg — indexed metadata: Henrik Nørgaard; CC BY 3.0; original Panoramio upload 2013-10-04; 1600 × 1066; SHA-1 `e1f2ca9b56d99666d3158b741b482b58a87ea4c6`; source https://web.archive.org/web/20161028183847/http://www.panoramio.com/photo/97264996 . **Not a confirmed candidate:** actual image not viewed because page access failed; generic location title is insufficient to identify Ørnen. No import requested until visual subject verification. No image records or assets changed.

## Validation

- `pnpm check`: passed, exit 0. Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,681 entries across 15 collections. Content sync emitted the existing empty `contributors` glob notice.
- `git diff --check -- src/content/attractions/djurs-sommerland-oernen.json`: passed.
- Scoped JSON diff reviewed: existing ID, slug, park, name, removed status and draft flag preserved; only owned ride changed. References resolve. No shared entity mutations.
- Both research Markdown files exist but are ignored by repository rules (`git check-ignore` confirmed). Coordinator should explicitly account for them if archiving or staging research artifacts.
- No further checks needed for these content-only changes; no application behavior changed.
