# Balloon 4 — Idlewild completion report

Research checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`. Supported enrichment is applied; model mapping and image selection remain explicitly unresolved. Nothing was staged or committed.

## Exact changed paths

- `src/content/attractions/idlewild-balloon-race.json` — new park-scoped attraction.
- `.oadb-agent/research-notes/wikipedia-balloon-4.md` — unresolved model relationship and blocked image inspection.
- `.oadb-agent/research-archive/wikipedia-installations/balloon-4-report.md` — this report.

No park, organization, taxonomy, shared model, other park’s ride, image record, asset or schema was edited. Other chats’ concurrent changes were preserved. The park dependency already exists as `q3147882`; `zamperla` is reused. No missing dependency remains: shared Balloon Race family/8/12 model records appeared during research, but the installation relationship remains unset because of conflicting identification.

## Applied evidence

| Facts | Evidence and outcome |
| --- | --- |
| Name, current operating attraction, park, Olde Idlewild location, eight gondolas and rotating/rising motion | Confirmed/applied from https://www.idlewild.com/discover-the-park/attractions/balloon-race/ . Official link stored as a source because attractions have no website field. Area is in prose because no existing Olde Idlewild region ID was found and new regions are outside assigned ownership. |
| 48-inch unaccompanied minimum | Confirmed/applied from https://www.idlewild.com/content/dam/idw/files/accessibility-guides/2025%20Height%20Requirements.pdf . Converted to 122 cm (121.92 rounded to integer). |
| No accompanied minimum height, upright posture, eight vehicles, companion sharing | Confirmed/applied from the Balloon Race section, printed page 16, of https://www.idlewild.com/content/dam/idw/Idlewild%202023%20Safety%20Accessibility%20Guide.pdf . A supervising companion can share with up to three shorter guests. |
| 1995 Idlewild opening | Applied with primary-statement corroboration: ACE’s 2025-05-12 report of park marketing director Jeff Croushore’s 30th-anniversary statement: https://www.ridewithace.com/blogs/api-user/2025/05/12/ace-western-pennsylvania-coasterbash-xxxvi . Year precision only. |
| Zamperla manufacturer, reported 32 riders/cycle, reported 1995 relocation after Kennywood operation in 1990–1994 | Applied with explicit secondary-source qualification: https://coasterpedia.net/wiki/Balloon_Race_(Idlewild_%26_SoakZone) and https://en.wikipedia.org/wiki/Idlewild_and_Soak_Zone . No installation-specific primary corroboration found for manufacturer, rated capacity or relocation. No generic catalog maximum is copied. |
| Kennywood/Idlewild identity separation | Separate `idlewild-balloon-race` ID and `q3147882` park reference. History describes arrival/opening at Idlewild; no Kennywood opening or closure is attributed to Idlewild. The other ride record was not edited. |

## Verified unchanged facts and limits

The ride was absent, so there are no pre-existing attraction facts to preserve. Existing park ID `q3147882`, name Idlewild and Soak Zone, country US and operating status match the official park identity and were left unchanged, including its `draft: true`. Existing manufacturer ID `zamperla` is retained; its organization and model records were not edited. New attraction uses `draft: false` per the skill.

- **Conflicting model:** Balloon Race is the stronger installation-specific secondary designation, but Wikipedia’s Zamperla table says Samba Balloon (and 1991): https://en.wikipedia.org/wiki/Zamperla . The park’s anniversary evidence supersedes the 1991 opening claim; the exact product distinction has no primary installation confirmation. No `customConfiguration` flag or guessed relationship added.
- **Restrictions conflict resolved:** Coasterpedia’s 46-inch minimum is rejected in favor of the park guides’ explicit accompanied/no-minimum rule. The source description documents this without creating a redundant research backlog item.
- **Technical details notFound:** no adequately sourced installation height, speed, footprint, ride duration, hourly throughput, manufacture date or serial number found in official ride/accessibility material, targeted manufacturer/government searches, or historical/independent fallback searches. These fields remain absent. Catalog dimensions and other parks’ specifications were not used. Outdoor environment is plausible but was not populated without successful visual verification.
- **History notFound:** no precise opening day, later modification, closure or refurbishment event was established. Current official listing supports operating lifecycle status, not year-round daily operation.
- **Other manufacturer roles notFound:** no installation-specific designer, builder or theming contractor evidence found.
- **Translations checked:** the source ride page links German https://de.wikipedia.org/wiki/Samba_Balloon , French https://fr.wikipedia.org/wiki/Balloon_Race , Indonesian https://id.wikipedia.org/wiki/Balon_ubur-ubur , and Dutch https://nl.wikipedia.org/wiki/Luchtballonnencarrousel . All were opened; none adds an Idlewild-specific fact. German/French distinguish the larger Balloon Race from smaller Samba Balloon. No Italian translation is linked; Italian discovery search for Idlewild/mongolfiere found no primary installation lead. The park’s French https://fr.wikipedia.org/wiki/Idlewild_%26_Soak_Zone and Egyptian Arabic translation were attempted but could not be fetched; the French search preview was not used as evidence.
- **Historical fallback checked:** https://duquesnehunky.com/2014/08/08/kennywood-on-our-minds/ was opened and reports the 1995 transfer, but its timeline resembles Wikipedia and is not counted as an independent evidential origin. ACE gives independent corroboration for Idlewild’s opening year. Coasterpedia cites Charles Jacques Jr., *More Kennywood Memories*, p. 128, for the original Kennywood addition; the book was not inspected.
- **Manufacturer access:** https://www.zamperla.com/product/balloon-race and https://www.zamperla.com/product/samba-balloon could not be fetched. The historical manual referenced by the shared model records (https://s3.amazonaws.com/appforest_uf/f1533049088775x903259628219530000/Field%20Reference%20Manual%20%234%201993.pdf) exceeded the web tool’s file-size limit. Shared records were read but not changed or treated as installation evidence.

## Commons and reuse

The Idlewild category and targeted Balloon Race/Idlewild/current and former-name searches produced no clearly identified ride photograph: https://commons.wikimedia.org/wiki/Category:Idlewild_and_Soak_Zone . Generic candidates and the concrete access block are retained in the backlog. Night Time Fun metadata was verified by the read-only Commons connector: Ron Shawley, CC BY 3.0, 640×480 JPEG, 61,563 bytes, SHA-1 `968e78a360b988619c43e7041857af1510a173f3`. Subject fit could not be verified. No eligible image was selected, so no asset path or image ID was created and no importer apply operation ran.

Access/reuse decision recorded separately from factual evidence: Coasterpedia https://coasterpedia.net/robots.txt allows ordinary reference/search access, declares `use=reference`, and disallows training; its article footer links https://creativecommons.org/licenses/by-sa/4.0/ . Only the assigned installation was consulted; no bulk database extraction or copied prose was used. Wikipedia translations were discovery leads and named secondary evidence, with independently written descriptions. No restricted database extraction or Nominatim call occurred.

## Validation

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings, 0 hints; data validation passed for 6,633 entries across 15 collections. A nonfatal content-loader notice reported an empty contributors directory. `git diff --check` passed; the new attraction’s complete diff was reviewed for scope, park identity, references, source precision and absence of guessed model/image fields. Other chats’ concurrent files were not staged or altered. A final description-only cleanup removed implementation wording from public source/history text.
