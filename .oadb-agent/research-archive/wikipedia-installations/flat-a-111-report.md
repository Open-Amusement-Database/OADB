# Bulgy the Goldfish / Gilroy Gardens — flat-a-111

Research checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/bulgy-the-goldfish-gilroy-gardens.json` — new park-scoped published record; no prior matching attraction found.
- `.oadb-agent/research-notes/wikipedia-flat-a-111.md` — unresolved opening/history and maker/specification follow-up.
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-111-report.md` — this report.

## Applied evidence and outcomes

| Lane | Outcome | Evidence / decision |
| --- | --- | --- |
| Identity / park | Applied | Official https://www.gilroygardens.org/rides/ names Bulgy the Goldfish. Reuses park `q2775027`; park’s existing `draft: true` preserved. |
| Current status | Confirmed operating | Current official directory lists this ride with location and operating restrictions, checked 2026-11-15. No inference from Wikipedia’s old open/closed column needed. |
| Theme / location | Applied | Official directory: orange goldfish vehicles near Pitch ’n’ Win Games. No unsupported named district assigned. |
| Height restriction | Applied | Official directory requires under 48 inches and independent sitting; 121.92 cm rounded to integer 122 with exact threshold retained in prose/source. |
| Opening | Not found | 2001 on https://en.wikipedia.org/wiki/Gilroy_Gardens lacks a ride-specific source. https://gilroydispatch.com/gilroy-gardens-a-gem-for-our-community-and-well-worth-saving/ (2009-09-24, Erika Mailman) establishes operation by 2009. No false opening history event added. |
| Closure, relocation, modification | Not found | No supported ride-specific transitions found in official, local press and historical visit searches. |
| Manufacturer / model | Unresolved | Eyerly Bulgy the Whale is a lead from https://en.wikipedia.org/wiki/Bulgy_the_Whale and https://en.wikipedia.org/wiki/Eyerly_Aircraft_Company. Both point to the former official https://www.gilroygardens.org/play/rides/bulgy-the-goldfish, inaccessible (web cache miss / direct HTTP 403). Current official page omits maker/model. Did not turn a name resemblance into a reference. |
| Technical specifications | Not found beyond rider limit | No adequate installation-specific vehicle count, seats, dimensions, speed or throughput evidence. Model-wide Wikipedia figures not transferred. |
| Official link | Applied in sources | https://www.gilroygardens.org/rides/ is the current working directory. Attraction schema has no website field. |
| Commons image | No suitable candidate found | Searched exact name, Bulgy + Gilroy, historic Bonfante name context, and https://commons.wikimedia.org/wiki/Category:Gilroy_Gardens (14 general files, roller-coaster subcategory). No confirmed Bulgy File URL surfaced. No image assets downloaded or imported; coordinator retains shared image ownership. |

## Additional research coverage

- Wikipedia’s Bulgy the Whale page has no listed translations. Park article checked in English, Spanish (https://es.wikipedia.org/wiki/Gilroy_Gardens), French (https://fr.wikipedia.org/wiki/Gilroy_Gardens) and Dutch (https://nl.wikipedia.org/wiki/Gilroy_Gardens). Spanish/French only identify a children’s fish ride; Dutch adds no installation detail. German https://de.wikipedia.org/wiki/Gilroy_Gardens was inaccessible (cache miss), including a second URL form. No translation supplied manufacturer or a sourced opening.
- English was prioritized as the local and candidate manufacturer’s home language. Targeted searches paired the ride with Eyerly, Chance, Sellner, Zamperla, specifications, 2001 and the former park name. Searches for California DIR and Theme Park Review installation references yielded no corroborating technical lead.
- Local historical source above and firsthand https://beanieblog.wordpress.com/2015/07/14/return-to-gilroy-gardens-2/ (visit July 12, 2015) corroborate operation. The latter describes bobbing motion but is unnecessary for assigned technical specifications.
- Official https://www.gilroygardens.org/wp-content/uploads/2025/01/2024guestassistanceguideweb.pdf opened (revision June 21, 2024), also confirms under-48-inch rule. No unverified accessibility/medical interpretation added.
- Coasterpedia and coaster.cloud appeared as search leads only; no systematic database extraction or facts imported from them. Wikipedia used for discovery and explicit uncertainty, not as independent corroboration. Official and authored local pages provide applied facts; no restricted database reuse.

## Dependencies / scope

No shared park, organization, model, taxonomy, image, schema or registry files edited. Shared Eyerly family was absent when checked; creating or waiting for it would not resolve the installation-specific evidence gap. Reuse it only after corroboration. All unrelated concurrent modifications preserved. No staging, commits, merges or worktree cleanup performed.

## Validation

- `pnpm check` passed: Astro diagnostics across 115 files reported 0 errors, 0 warnings, 0 hints; data validation passed for 6,757 entries across 15 collections. The content loader noted the existing empty contributors directory.
- Reviewed the complete new attraction diff and both research documents for identity, evidence, references and scope. Focused `git diff --no-index --check /dev/null <path>` checks produced no whitespace issues for all three owned files.
- Whole-worktree `git diff --check` reported an unrelated pre-existing/concurrent blank line at EOF in `.oadb-agent/research-notes/wikipedia-balloon-13.md`; left to its owner.
- Research documents live under the ignored `.oadb-agent` directory and may require the coordinator’s usual explicit/forced staging. Attraction is untracked and ready for the coordinator to stage with its report/notes.
