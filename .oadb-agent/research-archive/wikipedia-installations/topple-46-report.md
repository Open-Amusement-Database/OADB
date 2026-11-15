# Timber Tower / Dollywood enrichment report

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, existing branch `codex/wikipedia-ride-installations`.

## Exact changed files

- `src/content/attractions/timber-tower-dollywood.json` (new)
- `src/content/organizations/huss-maschinenfabrik.json` (new, authorized follow-up)
- `.oadb-agent/research-notes/wikipedia-topple-46.md` (new backlog)
- `.oadb-agent/research-archive/wikipedia-installations/topple-46-report.md` (this report)

No existing park-scoped record matched name or slug. Created stable ID `timber-tower-dollywood`, draft false; reused Dollywood `q530744` and model `huss-topple-tower`. Park draft flag preserved. Added the explicitly authorized historical HUSS Maschinenfabrik organization and linked only Timber Tower. Existing organizations, shared model, taxonomy and images untouched. Concurrent edits preserved. No staging or commits.

## Coverage and evidence

| Lane | Outcome |
| --- | --- |
| Identity and area | Applied: Timber Tower, Dollywood, outdoor ride in Timber Canyon. Area retained in prose because no existing area entity was found. |
| Model | Applied: HUSS Topple Tower family; no evidence requiring a custom variant flag. Official family reference https://www.hussrides.com/en/family-rides/topple-tower/ and installation identification https://www.coaster101.com/2017/05/07/review-230-foot-tall-drop-line-dollywood/. |
| Manufacturer | Applied `manufacturerIds: ["huss-maschinenfabrik"]`. Existing organization search found only the distinct HUSS Park Attractions GmbH. Added minimal historical manufacturer record with sourced legal name and Bremen location; no speculative parent relation or dissolution date. |
| Opening | Applied 2006, confirmed by firsthand https://www.dollymania.net/wood06b.html and AP https://www.claimsjournal.com/news/southeast/2011/10/06/192478.htm. Exact opening day not established; no guessed day. |
| Last operation | Applied 2010 closure to SBNO. Contemporary 6 June 2011 report explicitly says idle since autumn 2010: https://www.coaster-net.com/news/archives/06-2011. Browser fetch failed, but direct HTML retrieval succeeded and body was inspected. AP independently confirms closure during 2011. |
| Removal/current state | Applied removed, separate 2012 status event. https://www.coaster-net.com/news/timber-tower-dispute-settled reports planned removal following settlement; 2017 Coaster101 firsthand review confirms completed removal in 2012. |
| Successor/modifications | Drop Line reused foundation and queue in 2017, documented in description/history. No guessed technical rebuild event. Original and successor HUSS maintenance roles discussed in source descriptions. |
| Relocation | Not found; not inferred from other Topple Towers. Disposal fate remains backlog. |
| Specifications | Applied installation-specific 40 seats, one gondola, 150 seconds, claimed 565 riders/hour, 19.812 m height (65 ft), rounded 122 cm minimum (48 in). Source: Dollywood fact sheet reproduced at https://www.flickr.com/photos/suzanneq/3429663297/. Contemporary Dollymania independently corroborates height and duration. Catalog maxima not substituted. |
| Official links | Manufacturer model page and current official successor page https://www.dollywood.com/themepark/Rides/DropLine included as sources. No current official Timber Tower ride page found. |
| Commons | Suitable metadata candidate https://commons.wikimedia.org/wiki/File:Timbertower.jpg. WillMcC, August 2007, CC BY-SA 2.5, 1024 × 768, 195270 bytes. Actual pixel/checksum verification and import remain coordinator-owned; no assets downloaded/imported. |

## Language reconciliation

Opened all four available Topple Tower translations: https://en.wikipedia.org/wiki/Topple_Tower, https://de.wikipedia.org/wiki/Topple_Tower, https://fr.wikipedia.org/wiki/Topple_Tower, https://nl.wikipedia.org/wiki/Topple_Tower. All give Timber Tower 2006–2012; Dutch explicitly calls 2012 removal. English/German/French table endpoints do not establish last operation. French prose also describes 2011 non-operation. These are different milestones, so no artificial conflicting date candidates were introduced. Manufacturer-home-language German search found no stronger Timber Tower-specific account; English contemporary local reporting and regional enthusiasts resolved the chronology. Dutch Timber Tower link is a redlink, not an additional article.

## Access/reuse

Targeted individual-source research, not systematic database extraction. Coasterpedia search results were discovery only; no database specifications or scrapping assertion copied. Facts corroborated through contemporary reporting and reproduced primary fact sheet. Flickr photo is all-rights-reserved and was not selected for import; only brief factual paraphrases of its reproduced press material were used. Commons metadata independently lists eligible CC BY-SA 2.5; original validation still pending. No Nominatim requests.

## Validation

`pnpm check` passed: Astro 115 files, 0 errors/warnings/hints; data validation 6677 entries across 15 collections. Initial sandboxed run could not write Astro cache files; rerun with authorized worktree access passed. `git diff --check` passed. Reviewed the full new-file diff for identity, dates, references and scope. Research notes contain only unresolved fate/image work.

## Historical manufacturer follow-up

Coordinator authorized creation after checking equivalents. `rg` across organization records found only `huss-park-attractions`; it represents Huss Park Attractions GmbH. Dollywood’s reproduced fact sheet names HUSS Maschinenfabrik GmbH & Co. KG. Contemporary trade reporting (https://www.attractionsmanagement.com/attractions-news/Theme-park-ride-manufacturer-files-for-insolvency/16577) identifies the original Bremen manufacturer and its 2006 insolvency. The German historical account https://kulturgut-volksfest.de/enzyklopaedie/huss-heinrich-wilhelm/ explicitly distinguishes legally independent businesses created during restructuring. The new organization is minimal: name/legal name, company type, country and Bremen locality, sources. No dissolution date inferred from insolvency and no parent relationship inferred from brand continuity. Only Timber Tower receives the manufacturer reference; model and other rides unchanged.

Follow-up validation: `pnpm check` passed (115 Astro files; 0 errors/warnings/hints; 6695 data entries across 15 collections). `git diff --check` passed. Reviewed the new organization and the ride manufacturer reference; no shared model or other ride edits made.
