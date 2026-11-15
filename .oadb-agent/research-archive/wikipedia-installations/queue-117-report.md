# Queue 117 — Jambore, Cavallino Matto

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact owned files

- `src/content/attractions/jambore-cavallino-matto.json` — new complete supported-subset attraction, draft false.
- `src/content/rideModels/huss-rainbow.json` — new family, draft false, owned under explicit assignment.
- `.oadb-agent/research-notes/wikipedia-queue-117.md` — unresolved evidence and image handoff.
- `.oadb-agent/research-archive/wikipedia-installations/queue-117-report.md` — this report.

No staging, commits, downloads to repository, shared images, park, organization, taxonomy, or unrelated model edits. Existing park `q845460` remains draft true. Historical manufacturer `huss-maschinenfabrik` reused; the existing modern successor organization was not substituted for the original builder. No new shared dependency required.

## Applied evidence and coverage

| Lane | Outcome |
| --- | --- |
| Identity / park | Applied Jambore at Cavallino Matto, removed outdoor ride. Park-scoped new ID; no existing record found by Jambore/name/park search. |
| Current status | Applied removed: historical removal accounts, later French named installation, and current official directory agree it is no longer a Cavallino Matto attraction. Current directory checked 2026-11-15: https://www.cavallinomatto.it/index.php/attrazioni/ . |
| Opening | Applied 2007, year precision. Italian park article lists it among that season’s additions; onride discussion dated 2007-11-08 names Jambore and park photos: https://onride.de/viewtopic.php?t=12136 . Commons own-work photograph dated 2007-09-09 was uploaded 2007-09-11. This disproves the English Rainbow list’s 2009-only claim. |
| Closure / transfers | Conflicting. Italian article says removed 2009; German Rainbow article gives 2007–2015. Fan compilation claims Gardaland second Nuvola → SBF → Cavallino Matto through 2009 → Cap d’Agde 2010–2021. Kept as attributed uncertainty, no false dated closure/relocation event. |
| Manufacturer / family | Applied HUSS Maschinenfabrik / Rainbow family. Contemporary German discussion identifies Jambore in the HUSS Rainbow thread; independent French firsthand report identifies the later Jambore as HUSS Rainbow. NAFLIC primary bulletin confirms the product/mechanism: https://adips.co.uk/technical-bulletins-library-dir/349-Huss-Rainbow-accident.pdf . No Ali Baba manufacturer conflation and no invented exact variant/custom flag. |
| Motion / appearance | Applied upright gondola and palm-tree decoration, from product bulletin and contemporary onride description. |
| Specifications | Investigated, notFound at sufficient installation-specific quality. 30 m is a vague old caption claim; generic 32/36-seat or family capacity figures were not copied into this installation. No speed, cycle, throughput or restriction claim adopted. |
| Refurbishment | Conflicting attribution SBF versus Technical Park. No mandatory company role/dependency created from this uncertainty. |
| Official links | Current official directory sourced. No surviving official Jambore page found; no unrelated ride URL assigned. |
| Area / district | Old Italian copied text calls this African area; no independently supported immutable region record found, so no new park-region dependency made. |
| Commons | Two eligible provenance candidates, inspection only. Visual review blocked; coordinator owns selection/import/link. |

## Multilingual and historical lanes

Opened English Ali Baba and Rainbow discovery articles; Italian Cavallino Matto; German Rainbow and Cavallino Matto; French Rainbow and Cavallino Matto. French 2007-in-parks list surfaced Jambore / HUSS–SBF as another lead. Dutch Ali Baba translation was attempted but failed to fetch. No dedicated Jambore article located. German onride’s contemporary discussion supplies stronger time evidence than later Wikipedia lists. Current HUSS catalog/about pages had no installation evidence; the old hussride.com link from Wikipedia now resolves to unrelated archived gambling content and was rejected. SBF homepage link failed and site-specific SBF/Technical Park searches produced no project evidence. Italian Parksmania and local/current park searches did not yield a contemporary opening/closure announcement. Old WordPress Italian text closely resembles Wikipedia and is not treated as independent corroboration.

French fallback: https://coasterrider.fr/luna-park/luna-park-cap-d-agde/25-juillet-2020 (visit 2020-07-25; publication 2020-08-17) says the French Jambore is an inactive HUSS Rainbow. Useful corroboration of the later named ride, not proof of the whole provenance chain. The serial-25 discovery label was rejected as unverified; the fan compilation instead proposes 55 442 and 1992. No serial field or build event added.

## Access and reuse decisions

No systematic database extraction or bulk harvesting performed. Wikipedia and Commons provided individual leads and limited metadata; onride and Coasterrider provided individual historical reports. Coasterpedia surfaced only as a discovery result and was not extracted. The HUSS Rainbow compilation was read for this unit’s leads, not imported as an installation database. Its robots endpoint failed to fetch, so no bulk reuse authorization inferred. Kulturgut Volksfest’s Rainbow entry was consulted as a discovery lead; its imprint restricts reuse in databases (https://kulturgut-volksfest.de/impressum/) and robots fetch failed, so no content was taken from it into the model. The model’s support instead comes from NAFLIC and onride. Coasterrider media/prose were not copied; only the individually reported identity/inactive status is paraphrased with attribution. No Nominatim request.

## Commons coordinator handoff

1. https://commons.wikimedia.org/wiki/File:Jambore.JPG
   - Emanuele Taddei; CC BY-SA 3.0; JPEG 1600×1200; 1,182,329 bytes.
   - SHA-1 `9b6e2ff8669da8bfb55d8de041260d3dcf3286ca`.
   - Own work dated 2007-09-09, uploaded 2007-09-11. EXIF retains camera-default 2003; do not use it as the ride date.
2. https://commons.wikimedia.org/wiki/File:Jambore_I.JPG
   - Emanuele Taddei; CC BY-SA 3.0; JPEG 1600×1200; 1,339,715 bytes.
   - SHA-1 `e9086edd76f29073a960abb5a03806986135901e`.

Both inspection plugin results were `verified` on 2026-11-15. Both belong to the Commons Cavallino Matto category and describe Jambore/former Nuvola. File-page HTML for the first was read via urllib after browser fetch failed. Actual visual review remains blocked: no browser available, image endpoints failed through web tool. No primary chosen. No asset paths or image IDs exist from this task. Coordinator should inspect actual images, choose one or both, import sequentially and link to attraction.

## Validation

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings, 0 hints; data validation passed for 6,788 entries across 15 collections. The glob loader noted the existing empty contributors collection. Reviewed the two new JSON files using `git diff --no-index /dev/null`: park/manufacturer/model references resolve, family scope is minimal, and no speculative numeric specifications or duplicate existing entities were added. Research files are under ignored `.oadb-agent`; coordinator must include them explicitly if retaining them in a commit. No staging or commits performed.
