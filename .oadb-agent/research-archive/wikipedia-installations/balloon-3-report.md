# Balloon 3 completion report — Flamingo Land

Research checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`. Enrichment completed with supported facts and documented limitations. No staging or commit performed.

## Exact changed paths

- `src/content/attractions/balloon-race-flamingo-land.json` — new park-scoped attraction.
- `.oadb-agent/research-notes/wikipedia-balloon-3.md` — remaining research gaps.
- `.oadb-agent/research-archive/wikipedia-installations/balloon-3-report.md` — this report.

## Applied facts and evidence

- Official name, park identity, outdoor family ride, Riverside One location, four-seat gondolas: https://www.flamingoland.co.uk/theme-park/family-rides/balloon-race/
- Unaccompanied minimum 107 cm: https://www.flamingoland.co.uk/plan-your-visit/ride-restrictions/. No absolute accompanied minimum invented.
- Operating lifecycle/current lineup: https://www.flamingoland.co.uk/theme-park/family-rides/. Same-day availability is separate: current indexed listings show temporary closure and https://www.flamingoland.co.uk/plan-your-visit/whats-on-and-opening-times/ says the park and zoo are now closed. No permanent closure inferred or closure date fabricated.
- Manufacturer/capacity: https://coasterpedia.net/wiki/Balloon_Race_(Flamingo_Land); balloon count: https://en.wikipedia.org/wiki/Balloon_Race_(ride). Secondary installation claims agree with official gondola seating. No direct manufacturer installation record located. Linked the now-available `zamperla-balloon-race-12` shared model without editing it. Standardized 12-balloon park version verified visually in the June 1991 manufacturer sheet, PDF page 4: https://s3.amazonaws.com/appforest_uf/f1533049088775x903259628219530000/Field%20Reference%20Manual%20%234%201993.pdf#page=4. Other specifications on that eight-balloon sheet were not applied.
- Opening history: 1987/1989 date candidates preserve the disagreement. 1987: https://en.wikipedia.org/wiki/Flamingo_Land_Resort; 1989: Coasterpedia above. Its historical lead, Hull Daily Mail 23 March 1989 p.42 at https://www.newspapers.com/image/899004111/, could not be accessed. https://www.ukthemeparkspy.co.uk/ride-directory/balloon-race/ also reports 1987 but is not independent proof. No opening day asserted.

## Verified unchanged facts and scope

No unchanged attraction values: the record did not previously exist. Reused park ID `q114525` and manufacturer ID `zamperla`; the park name/identity agrees with the official ride page. Preserved the park's `draft: true` and all other data. No park, organization, taxonomy, model, schema, unrelated attraction, or existing draft flag changed. Riverside One remains in prose because no existing region dependency exists and creating one is outside assigned ownership. Official links are in sources, the schema-supported location.

## Discovery, coverage and limitations

Read all linked model translations: https://de.wikipedia.org/wiki/Samba_Balloon, https://fr.wikipedia.org/wiki/Balloon_Race, https://id.wikipedia.org/wiki/Balon_ubur-ubur and https://nl.wikipedia.org/wiki/Luchtballonnencarrousel. None supplied Flamingo Land installation facts. No linked Italian translation; a targeted Italian Wikipedia search provided no installation lead. English is the local-language lead. Generic Samba/Chance/Midi Wheel specifications were not transferred.

Official ride/restriction/accessibility pages, manufacturer searches, and independent/historical fallback searches did not establish further technical dimensions, speed, cycle duration, throughput, serial number, or modifications. An internal relocation is reported but undated; preserved in source description and backlog. No evidence of relocation to/from another park found. Kennywood/Idlewild are outside this installation's scope.

Commons: searched https://commons.wikimedia.org/wiki/Category:Flamingo_Land and https://commons.wikimedia.org/wiki/Category:Balloon_Race_(ride) and targeted names; no confirmed installation candidate. No image record, binary, primary image, or borrowed image from another park added. Commons API returned 403; Coasterpedia's photo was not presumed to be hosted on Commons. See backlog for next steps.

## Access and reuse decision

https://coasterpedia.net/robots.txt allows general reference use (`use=reference`, general Allow) and separately disallows training crawlers. Article footer licenses content CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Used a limited, attributed factual lookup, no bulk extraction or prose copying. Direct shell requests returned 403; browser search/open supplied the article. Wikipedia/Commons used as attributed discovery and limited factual sources. No restricted-database extraction, Nominatim call, or image import performed.

## Validation

Final `pnpm check` passed after the model link: Astro checked 115 files with 0 errors/warnings/hints; data validation passed (6635 entries, 15 collections). The pre-existing empty contributors-directory glob warning remains non-blocking. Formatted only the new attraction with Prettier. Final new-file diff reviewed for scope, park identity, reference integrity, source attribution and date candidates; `git diff --check` and the new-file whitespace check produced no diagnostics. Notes/report are ignored by Git under the repository’s existing rules; left unstaged as requested. Other chats’ concurrent files and index changes were preserved.
