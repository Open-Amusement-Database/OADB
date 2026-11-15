# Booster 37 — Kieppi at Linnanmäki

Research date: 2026-11-15 (Europe/Amsterdam). Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; branch `codex/wikipedia-ride-installations`. Full attraction enrichment plus exclusive ownership of the HUSS Booster shared model dependency. No staging, commits, merges or cleanup performed.

## Exact changed files

All six files are new:

1. `src/content/attractions/kieppi-linnanmaki.json`
2. `src/content/rideModels/huss-booster.json`
3. `src/content/rideModels/huss-booster-original.json`
4. `src/content/rideModels/huss-booster-revolution.json`
5. `.oadb-agent/research-notes/wikipedia-booster-37.md`
6. `.oadb-agent/research-archive/wikipedia-installations/booster-37-report.md`

The `.oadb-agent` paths are gitignored; the coordinator must explicitly decide whether to force-add them for the requested separate commit. Content JSON files are unstaged. Concurrent unrelated changes were preserved. No image assets/records, parks, organizations, schema, registry or taxonomy changed.

## Applied facts and evidence

- **Identity/location — applied.** New park-scoped record for Kieppi at existing park `q1635596` (Linnanmäki, Helsinki), outdoors near the south entrance. No pre-existing Kieppi record was found. Existing park draft flag remains true and untouched; new complete content uses `draft: false`.
- **Opening — applied, 2003.** [Contemporary firsthand Huvipuisto.Net report](https://www.huvipuisto.net/uutuus03.html), updated 26 May 2003, and [Lintsi.info 2003 guide](https://www.lintsi.info/lintsi/2003/lintsi2003.htm) establish the opening season. The latter gives park opening day 26 April, but not an independently established first Kieppi ride. Some later indexes say 2005; contemporaneous evidence rules that out as its opening year, so no false equal-weight date candidate was added.
- **Closure/removal — applied.** [ParkErlebnis, 16 September 2016](https://www.parkerlebnis.de/linnanmaeki-kieppi-2016-schliessung_32191.html) reports the closure announcement for season end and the park closing day of 23 October. [Historical Finnish account](https://huvipuisto.net/lost.html) confirms 2003–2016. [Mondo firsthand visit, 8 May 2017](https://www.apu.fi/artikkelit/mondo-testasi-linnanmaki) confirms Kieppi had been removed for Magia. Closure remains year precision; removal history uses 2017 as the confirmed replacement state, not the dismantling date. Current park-scoped status is `removed`.
- **Official link/context — applied in sources.** [Linnanmäki release, 25 April 2017](https://www.sttinfo.fi/tiedote/59471201/mahdottoman-magia-kesa-linnanmaella?publisherId=3179) establishes Magia and the south entrance redevelopment. [Current directory](https://www.linnanmaki.fi/laitteet/) was checked but its fetched view is category-oriented, so absence there alone was not used to prove status. No active official Kieppi page was verified. The live attraction schema has no website field; official material is represented with source URLs.
- **Manufacturer/model — applied, exact generation.** Reused existing `huss-park-attractions` manufacturer ID and left its draft flag unchanged. The 2003 firsthand report names HUSS Booster and describes 16 two-seat gondolas arranged in four rotating groups. Kieppi references `huss-booster-original`, a child of family `huss-booster`. The sibling `huss-booster-revolution` documents the manufacturer’s newer 40-seat generation using [English](https://www.hussrides.com/en/thrill-rides/booster-revolution/) and [German](https://www.hussrides.com/de/thrill-rides/booster-revolution/) official product pages. Both languages are one evidential origin. No unsupported custom configuration or park/transportable child split was added. The original generation name is an explicit descriptive label, not an invented official marketing name.
- **Capacity/motion — applied.** Contemporary firsthand report supports 32 simultaneous riders, 16 gondolas, two seats each and therefore 32 riders per cycle. No hourly capacity derived. Description records sideways inversions. Current Revolution dimensions and throughput remain on its model description only.
- **District/region — notFound.** No verified formal district entity for this historical installation; south entrance locality is descriptive. No dependency was invented.
- **Later relocation/modification/ownership — conflicting / blocked.** Preserved separately in the backlog; no later travelling identity or false park relationship created. Existing park installation remains distinct from Ghost Rider.
- **Images — blocked.** Candidate and provenance below; no image imported or linked.

## Language and historical coverage

The [English Booster article](https://en.wikipedia.org/wiki/Booster_(HUSS_ride)) lists German as its sole translation; [German Booster article](https://de.wikipedia.org/wiki/Booster_(Fahrgesch%C3%A4ft)) was opened and compared. Finnish and [French Linnanmäki](https://fr.wikipedia.org/wiki/Linnanm%C3%A4ki) pages were also checked; the [Finnish park page](https://fi.wikipedia.org/wiki/Linnanm%C3%A4ki) and attempted dedicated Finnish Kieppi page supplied no stronger fact than the local sources. German manufacturer pages were preferred for product corroboration. The German download index was inspected and its German Revolution brochure located, but that PDF was inaccessible via web fetch; HTML specifications were accessible.

Finnish contemporary reports, local historical accounts and German enthusiast discussion were checked. [Huvipuistot.com](https://huvipuistot.com/linnanmaki-poistuneet-laitteet/) corroborates 2003–2016 and reports sale to the Netherlands; [Kirmesforum discussion](https://www.kirmesforum.de/threads/huss-booster-de-voer-nl-kommt-er-oder-nicht.35036/) provides historical relocation leads but no verified current park/site. Coasterpedia appeared in discovery results with a 2005 opening and storage claim; its data were not copied into records. The later location uncertainty remains material and is not presented as solved.

## Access/reuse and image provenance

No systematic database extraction, Nominatim request or restricted database copying performed. Individually opened manufacturer pages, official park release and editorial/firsthand accounts support facts in original wording. Wikipedia and specialist search results were discovery/cross-check material; no bulk extraction requiring a reuse grant was performed.

Candidate: https://commons.wikimedia.org/wiki/File:Kieppi.JPG — indexed description identifies Kieppi at Linnanmäki; author kallerna, own work, year 2009, CC BY-SA 3.0; indexed original 4272 × 2567 JPEG, 10.08 MB. Potential subject fit is historical Kieppi, not its later stored/travelling incarnation. File-page access and visual inspection remain blocked (web cache/access failures, direct HTTP 403, no in-app browser available). Metadata is provisional, not an importer approval. Downloads/imports/shared image records remain with the coordinator because the shared service was reported to be returning HTTP 429. No local asset path or image ID exists.

## Validation and review

- Initial write and check attempts were blocked by filesystem permissions because the assigned worktree is outside the default writable roots; no content was written by that failed attempt.
- Scoped escalated writes succeeded in the explicitly assigned worktree.
- `pnpm check` passed after the four content additions: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,671 entries across 15 collections. The existing empty contributors-directory glob notice was nonfatal.
- `git diff --check` passed. The four new content files were reread in full and reviewed for identity, units, sources, generation relationships and existing IDs; no unrelated tracked changes were altered.
- Backlog contains only unapplied/blocked later-unit findings, image handoff and missing technical evidence. No commit created.
