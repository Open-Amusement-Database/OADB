# Balloon Race — Bobbejaanland completion report

Checked 2026-11-15 in codex/wikipedia-ride-installations. Scope: full enrichment of the currently listed Kinderland attraction discovered through French Wikipedia. No matching park-scoped record existed; Plopsaland record Q125021979 is unrelated and unchanged.

## Exact changed files

- src/content/attractions/balloon-race-bobbejaanland.json
- .oadb-agent/research-notes/wikipedia-balloon-25.md
- .oadb-agent/research-archive/wikipedia-installations/balloon-25-report.md

## Evidence and outcomes

- Applied identity, operating status, indoor ground-floor Kinderland location, official link and maximum rider height: https://www.bobbejaanland.be/parkactiviteiten/attracties/balloon-race . Current listing checked; operating means an active attraction, not a claim about daily seasonal hours.
- Applied unaccompanied height threshold 110 cm; official accessibility PDF permits accompanied riders without a stated minimum: https://www.bobbejaanland.be/content/dam/bjl/files/personen-met-een-beperking/Bobbejaanland_gedetailleerd%20overzicht%20attracties.pdf (page 4).
- Applied manufacturer Zamperla and Samba Balloon family, independently of Wikipedia: https://bjlnostalgie.be/attractie/ballon-race/ explicitly identifies both and explains replacement of the original 1995 version by a newly purchased version in 2000. Web reader failed on this URL; direct HTTP read succeeded. This is the decisive historical source.
- Corroboration and date distinction: https://www.europarcs.net/parcs/belgique/bobbejaanland/ identifies Zamperla Samba Balloon but gives 1996 without replacement history. Retained this distinction in record sources/history rather than assigning that year to the current physical ride.
- https://bjlnostalgie.be/geschiedenis/tijdlijn/ also mentions purchase of a new Kinderland Balloon Race around 2000; same origin, not independent corroboration.
- https://bjlnostalgie.be/attractie/balloon-race/ concerns the separate 1986–1995 outdoor attraction (Lutz, 12 gondolas, four seats each). Not conflated with the current ride. Historical manufacturer conflict remains in backlog.
- Exact variant/specifications unresolved. https://www.zamperla.com/product/samba-balloon8 establishes current manufacturer family characteristics only. No catalog capacity, dimensions, speed or cycle time copied to this historical installation. No unsupported custom flag.
- Reused park q888402, organization zamperla, model zamperla-samba-balloon. No shared entity edits or missing mandatory dependencies. Kinderland has no existing park-region entity; location retained in prose.
- No supported later closure, relocation or modification found in official/current and local historical paths.

## Discovery and reuse

Reviewed https://fr.wikipedia.org/wiki/Balloon_Race and linked major-language pages https://en.wikipedia.org/wiki/Balloon_Race_(ride), https://de.wikipedia.org/wiki/Samba_Balloon, https://nl.wikipedia.org/wiki/Luchtballonnencarrousel. FR lists Bobbejaanland without distinguishing installations; other linked pages added no installation-specific proof. EN Bobbejaanland listing and Europarcs give 1996; local historical source explicitly explains the replacement. Dutch local history was decisive. Italian manufacturer search and official Zamperla product review did not yield an installation-specific specification sheet. German Freizeitpark-Welt prose corroborates indoor Zamperla, but its 12-gondola specification was withheld.

This was targeted reading of one installation, not systematic database extraction. Coasterpedia results were discovery only; no facts were applied solely from that database. Robots endpoints for Europarcs/Freizeitpark-Welt failed in web reader; no systematic extraction undertaken. Original source prose was not copied.

## Commons

Searched Bobbejaanland Balloon Race and Ballon Race with Commons domain restriction, and inspected https://commons.wikimedia.org/wiki/Category:Bobbejaanland . No matching eligible image located. Kinderland category/API follow-ups were inaccessible via the web tool. No assets imported; park/enthusiast photos are not assumed reusable.

## Validation

pnpm check passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,651 entries across 15 collections. Non-fatal existing empty contributors-directory loader notice. git diff --check passed. Reviewed the full added-record diff for identity, references, source claims and scope. Research notes/report are ignored by repository rules and remain local handoff artifacts; attraction JSON is untracked and ready for the coordinator to stage. Nothing staged or committed. Concurrent files left untouched.
