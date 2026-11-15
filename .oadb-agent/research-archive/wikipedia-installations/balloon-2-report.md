# Balloon 2 — Flambards original Balloon Race

Checked 15 November 2026 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`. Initial working tree clean. No staging or commits.

## Exact owned changed paths

- `src/content/attractions/balloon-race-flambards.json` — new park-scoped original ride, draft false.
- `.oadb-agent/research-notes/wikipedia-balloon-2.md` — outstanding specifications, Commons access, and out-of-scope stale park status.
- `.oadb-agent/research-archive/wikipedia-installations/balloon-2-report.md` — this report.

## Applied evidence

- Identity/park/outdoor ride and 1991 introduction: https://www.flickr.com/photos/trainsandstuff/2996575531/ — visually inspected primary 1991 Flambards leaflet; Balloon Ride marked NEW. Resolves the unsourced early-2000s claim on the English park article in favour of the contemporary leaflet.
- Removed before the 2023 reopening: https://www.falmouthpacket.co.uk/news/23417768.rides-closed-flambards-helston-new-2023/ — contemporary report with park spokesperson. History dates the confirmed removed state to 2023, without pretending the removal day is known.
- Final reported season 2022: https://coasterpedia.net/wiki/Balloon_Race_(Flambards), corroborated by https://cornwall365.com/events/summer-at-flambards/ (2022 promotion).
- Zamperla, eight-gondola Balloon Race, 32 riders/cycle: installation-specific Coasterpedia article above. Four seats/basket and 90 cm minimum / 120 cm unaccompanied independently supported by https://vipauk.org/enter/poi/we/w04.html. These are historical installation values; no catalog height/speed copied into the ride.
- Historical official link: https://www.flambards.co.uk/rides/detail/balloon-race — inaccessible via web and direct TLS request; source description explicitly marks this limit.

## Verified unchanged facts and scope

No existing attraction matched park `q7734333`; the existing Balloon Race `q125021979` is in Plopsaland and was left untouched. Reused Flambards park ID `q7734333` (Helston/Cornwall identity corroborated by the leaflet, Packet and VIPA) and manufacturer `zamperla` (corroborated by installation evidence). Park draft true preserved. This worker did not edit the manufacturer, taxonomy, shared models, other attractions, schema or assets; other workers added shared models and other installations concurrently. No park/district dependency needed; no supported district found. No relocation or modification of this original ride established; scrapping is not asserted. Replacement Samba Balloons and its reported Marsh Farm relocation are distinct and outside this record.

## Model classification and limitations

Exact physical variant supported: eight-gondola Zamperla Balloon Race. The shared model owner created `zamperla-balloon-race-8` during this work. Re-read its manufacturer-sheet evidence and linked the attraction to that existing variant; no shared file edited and no customConfiguration flag. Do not link this original to existing Samba Balloon models. https://amusementtechnical.com/samba-balloon-race was fetched directly and describes a Samba Balloon variant formerly at Flambards; insufficient identity continuity with this original ride, therefore no facts copied from it. Additional technical metrics remain notFound; the note gives an actionable primary-source recovery path. Exact opening/closure/removal days remain unknown and are explicitly not implied by year precision.

## Language and image coverage

Opened all four linked translations from https://en.wikipedia.org/wiki/Balloon_Race_(ride): https://de.wikipedia.org/wiki/Samba_Balloon, https://fr.wikipedia.org/wiki/Balloon_Race, https://nl.wikipedia.org/wiki/Luchtballonnencarrousel, https://id.wikipedia.org/wiki/Balon_ubur-ubur. These gave family distinctions, no additional Flambards installation evidence. No Italian translation linked; targeted Italian Wikipedia search found no Flambards result. English local sources and the primary park leaflet supplied the installation evidence.

Commons: https://commons.wikimedia.org/wiki/Category:Balloon_Race_(ride) inspected; no Flambards entry. Targeted Flambards/Balloon web searches found no Commons File candidate. Commons API returned 403 and guessed park-category pages were unavailable. No eligible image imported; Flickr leaflet all rights reserved and not an asset candidate. Images on Coasterpedia were not imported.

## Access/reuse decision

Single-installation fact research, no bulk extraction. https://coasterpedia.net/robots.txt was inspected through the web tool: wildcard allows reference/search use, training crawlers disallowed. Its article footer states CC BY-SA; facts independently paraphrased with attribution/source link, no article prose or image copied. Primary leaflet inspected for facts only; no reproduction imported. Dealer used as an identity caution only. No Nominatim calls.

## Validation

Final `pnpm check` passed after linking the shared model: Astro reported 0 errors/warnings/hints; data validation passed (6633 entries across 15 collections). The content-sync stage emitted the existing empty-contributors-directory warning. Owned attraction diff inspected for scope, identity, sources, history precision and provenance; `git diff --check` passed. Research notes/archive are ignored by git and remain available at the exact paths above.
