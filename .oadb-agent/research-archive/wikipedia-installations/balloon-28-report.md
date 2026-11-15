# Balloon 28 — Hot Air Balloons, Six Flags Great Adventure

Research checked 2026-11-15 in the assigned wikipedia-ride-installations worktree, branch codex/wikipedia-ride-installations. No existing park-scoped attraction found. Added Daffy Duck Hot Air Balloons; reused park q1064760 and manufacturer zamperla. Existing park draft flag preserved. No shared entities changed, staging or commits performed.

## Exact changed files

- src/content/attractions/daffy-duck-hot-air-balloons-six-flags-great-adventure.json
- .oadb-agent/research-notes/wikipedia-balloon-28.md
- .oadb-agent/research-archive/wikipedia-installations/balloon-28-report.md

## Evidence and coverage

- Public identity, active offering and Bugs Bunny National Park location: https://www.sixflags.com/greatadventure/attractions/daffy-duck-hot-air-balloons (opened). Official link stored in sources because attraction schema has no website field. Operating denotes the active attraction, not guaranteed daily availability.
- Independent manufacturer and family confirmation: New Jersey 2026 permits, dated March 2, page 50, NJ 05923, GST08F05293US, Zamperla Samba Tower: https://burlingtonnj.myrec.com/documents/permitted_rides_2026.pdf (opened). Separate Sky Zooma listing prevents identity conflation.
- 2006 opening, outdoor tower, eight baskets/four riders each, 32 per cycle, historical claimed 800/hour, 43-foot overall height: https://www.greatadventurehistory.com/HotAirSamba.htm (opened). Overall structural height retained in prose rather than misusing trajectory height. Rotation and power retained in source description. Exact day, cycle duration and later relocation/modification not established.
- Model classification: eight-basket Samba Tower, supported by local history and current manufacturer product https://www.zamperla.com/product/samba-tower8 ; family https://www.zamperla.com/type/samba-tower . Current brochure maxima are not installation specifications. Re-read the new shared family and variant records and linked rideModelId zamperla-samba-tower-8. No shared model files edited. Removed the obsolete dependency backlog and public source wording about missing records.
- Discovery and language review: https://fr.wikipedia.org/wiki/Balloon_Race ; https://en.wikipedia.org/wiki/Balloon_Race_(ride) ; https://de.wikipedia.org/wiki/Samba_Balloon ; https://nl.wikipedia.org/wiki/Luchtballonnencarrousel . These interconnected pages group distinct designs; French is the installation lead, other pages give no independent installation confirmation. No Italian translation in that interlanguage set. Italian manufacturer’s official English catalog and searches for the installation were checked, with the New Jersey permit providing the strongest independent attribution.
- Height restriction applied: minUnaccompanied 107 cm (42 inches rounded). The current official ride page links https://qr1.be/0HTSTT, whose viewer points to https://media.qrtiger.com/files/2026/10/sfgad-26-0025-guest-accessibility-guide-1.pdf . Retrieved with curl, extracted using pypdf, and visually checked PDF page 15 / printed page 28 using pdftoppm. The height pictogram explicitly gives 42 inches OR a supervising companion; printed page 7 defines accompaniment for shorter riders. No accompanied minimum asserted. Hand-held infants excluded. The old static 2025 URL still returns 502 but is superseded by this current official link. An unrelated commercial travel result claiming 1998 was not used against the detailed local 2006 history.

## Commons and reuse

Searched Commons by Daffy/Hot Air Balloons and Great Adventure; inspected park and rides categories: https://commons.wikimedia.org/wiki/Category:Six_Flags_Great_Adventure and https://commons.wikimedia.org/wiki/Category:Amusement_rides_at_Six_Flags_Great_Adventure . No verified ride-specific eligible image found. https://commons.wikimedia.org/wiki/File:BBNP2006.jpg is a general area/sign candidate with attribution-only licensing and inadequate ride identification; not selected or imported. Thumbnail retrieval failed. Direct Commons API searches returned 403. Coasterpedia search results supplied discovery leads only; its photos were not assumed to be Commons assets. No restricted database extraction or systematic third-party database reuse. No image files changed and no Nominatim requests made.

## Validation

Follow-up validation after model linking and height enrichment passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,684 entries across 15 collections. Reviewed the complete ride record and checked the new-file diff for whitespace. Only the three exact assigned files above changed in this follow-up. No outstanding dependency or restriction follow-up remains; no staging or commits performed.

pnpm check passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,655 entries across 15 collections. Initial sandboxed run failed on generated .astro writes; the authorized elevated rerun passed. Reviewed the new attraction diff for identity, supported fields, valid references and scope; no shared entities changed. Research notes/archive are ignored by git and remain on disk for coordinator review.
