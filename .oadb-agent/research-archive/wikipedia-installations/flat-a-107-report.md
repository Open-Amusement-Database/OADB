# flat-a-107 — Yukon Yahoo / Delta Flyer

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/yukon-yahoo-six-flags-great-america.json` (new)
- `.oadb-agent/research-notes/wikipedia-flat-a-107.md` (new)
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-107-report.md` (new)

No shared records/assets changed. Concurrent changes preserved. No staging or commit.

## Applied evidence

- https://www.greatamericaparks.com/great-america-rides/yukon-yahoo/ — 1976 opening as Yukon Yahoo; Schwarzkopf Bayern-Kurve, bobsled cars and circular track; internal move from Yukon Territory to the former Delta Flyer skyride station in Orleans Place; renamed Delta Flyer; removed, approximately 1991 final season. New record uses last operating name Delta Flyer, removed status, outdoor track guidance. Distinct from Santa Clara Berserker and the Von Roll skyride.
- https://www.coaster101.com/2023/10/17/six-flags-great-america-ride-graveyard-fright-fest/ — October 17, 2023 on-site report independently names the former Schwarzkopf Bayern-Kurve in the park’s ride cemetery. Confirms identity, model and former status. Memorial photo failed retrieval, so no dates read from it.
- https://en.wikipedia.org/wiki/List_of_former_Six_Flags_Great_America_attractions — 1976–1990, later rename and removal for Condor. Closure candidates preserve 1990 versus approximately 1991; the approximation is explicit in descriptions. Exact final operation/removal distinction unresolved in record.
- https://www.sixflags.com/greatamerica/attractions/condor — official page checked 2026-11-15 confirms Orleans Place and 1991 introduction, contextual support for replacement chronology, not an exact closure date. General directory https://www.sixflags.com/greatamerica/attractions returned a Loading shell; absence was not used as status evidence.
- Reused park `q611275`, manufacturer `schwarzkopf-gmbh`, model `schwarzkopf-bayern-kurve`. No missing dependency. Model-family classification, no variant/custom claim. https://kulturgut-volksfest.de/enzyklopaedie/bayernkurve/ corroborates German manufacturer and family fingerprint; generic metrics not transferred.

## Coverage and limitations

- Identity/park/status/opening/manufacturer/model/motion: applied. Opening only year precision.
- Internal move/rename: applied in prose, date notFound at adequate confidence; 1985/1987 indexed leads need dated maps. No invented dated history event.
- Closure: conflicting sourced candidates represented, not duplicated in backlog.
- Specifications/modifications/later relocation: searched original/final names, Gurnee and manufacturer context. No supported numeric specifications, modification event or post-removal destination found.
- Official links: successor page retained as context. No dedicated removed-ride official page found.
- Commons: exact-name queries and park category inspected; no suitable File URL. Santa Clara Berserker/Delta Flyer images rejected for subject mismatch. Ride subcategory cache miss. No import, image record, asset path or license claim. Coordinator retains imports; service HTTP 429 reported in assignment.
- Languages/local sources: English https://en.wikipedia.org/wiki/Bayern_Kurve and former-attractions list have no linked translations. German https://de.wikipedia.org/wiki/Six_Flags_Great_America and Italian https://it.wikipedia.org/wiki/Six_Flags_Great_America contain no Yukon entry; French https://fr.wikipedia.org/wiki/Six_Flags_Great_America provides park/Yukon Territory context but no further target evidence. German historian https://kulturgut-volksfest.de/enzyklopaedie/bayernkurve/ and enthusiast https://onride.de/viewtopic.php?t=70747 checked; generic/Santa Clara specifications not transferred. GREATAMERICAparks.com and Coaster101 supply local historical corroboration.

## Access/reuse

Targeted public reads and original factual paraphrases, no systematic database extraction. Coasterpedia/CoasterBuzz and database snippets used only for leads; unsupported dates not applied. No Wikipedia text copied, Nominatim requests or Commons downloads/imports. Initial write attempt was denied because the assigned worktree lies outside this chat’s default writable roots; explicit assignment supports requesting sandbox escalation for these three owned files.

## Validation

Passed `pnpm check` after the new record was written: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,752 entries across 15 collections. The first sandboxed attempt failed only because Astro could not write generated files outside the default writable roots; the authorized escalated rerun passed. Reviewed the new-file diff and both research files: park/model/manufacturer references resolve, dates preserve uncertainty, and the scope contains only the three owned paths. No tests beyond content/schema validation were needed.
