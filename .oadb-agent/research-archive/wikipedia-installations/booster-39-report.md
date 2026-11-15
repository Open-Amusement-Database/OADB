# Booster 39 research report

Checked: 2026-11-15 (Europe/Amsterdam). Assigned checkout: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Result and exact files

Research outcome: travelling-unit identity resolved to Jester (former Ecstasy / Booster), but attraction creation is **blocked by the park-scoped model**. No content JSON, park, model, organization, taxonomy, image record or asset was changed. Existing IDs, draft flags and concurrent work were preserved. No staging, commit, merge or cleanup was performed.

Created only:

- `.oadb-agent/research-notes/wikipedia-booster-39.md`
- `.oadb-agent/research-archive/wikipedia-installations/booster-39-report.md`

Both requested paths are ignored by Git (`git check-ignore` confirms this). The coordinator must explicitly include them if committing this research outcome; this chat did not alter ignore rules or stage files.

## Identity and representation

The subject is the 1999 travelling HUSS Booster associated with Wingender and subsequently Asian carnivals, now known as Jester. It is distinct from the earlier Rüdiger/Löffelhardt Ghost Rider and the former Linnanmäki park ride Kieppi. Existing-content searches for Ecstasy, Wingender, Global Fun, Jester and Booster did not locate a matching attraction or park.

`src/content/schemas.ts:956` requires an attraction `parkId`; optional `eventIds` does not remove that invariant. The event schema also requires at least one `parkIds` entry. The Studio registry's attraction relationships resolve `parkId` to parks. Consumers in `src/lib/data.ts`, `src/pages/parks/[slug]/[attractionSlug].astro`, `src/pages/parks/[slug].astro`, `src/pages/parks/[slug]/rides.astro` and `src/pages/ride-models/[slug].astro` rely on park scope. Neither an operator record nor a fairground city can accurately satisfy this relationship. The simplest authorized outcome is sourced notes, not a new mandatory field or fabricated park dependency.

Existing manufacturer organization `huss-park-attractions` is present (draft flag preserved). The original Booster model was absent at initial inspection; the owning chat created `huss-booster`, `huss-booster-original` and `huss-booster-revolution` during this run. The original-generation record was read at final review and is the relevant dependency if representation is later unblocked. No model or organization file was edited here.

## Evidence and coverage

| Lane | Outcome | Evidence and limits |
| --- | --- | --- |
| Public identity and model | Confirmed at HUSS Booster family level | [Looopings, 28 August 2025](https://www.looopings.nl/weblog/30011/Nederlandse-kermisexploitant-presenteert-plannen-voor-sensationele-attractie-Jester.html) connects Moonen's Jester project to the 1999 former Ecstasy/Booster returning from Asia. It describes renovation and Studio Alex Pijl's new design. No evidence establishes a custom mechanical variant. |
| German history | Supported historical secondary account | [Nordkirmes, 19 March 2026](https://nordkirmes.net/article/3761-booster-wingender/) reports 1999 construction intended for Dinali, non-operation under Dinali, March 2000 Wingender takeover and late-2005 Asian sale. It explicitly credits Ride-Index; these are not two independent origins. |
| Serial and identity separation | Secondary corroboration | [Onride](https://onride.de/viewtopic.php?t=4622) records serial 87 896, former Wingender and Global Fun Carnival operation, and current Jester identity. It cites a Kirmes & Park Revue 1+2/2000 advertisement not directly inspected here. |
| Philippine operating appearance | Confirmed contemporary eyewitness report | [Our Awesome Planet, 27 February 2006](https://awesome.blog/2006/02/a_tribute_to_eu.html) includes Booster at Euro Star Carnival, the Fort, Manila. This was a stop on an Asian tour. The article states 28 February was the carnival's last local day; no exact ride opening date is inferred. |
| Philippine storage/repair appearance | Confirmed contemporary report, damage details reported | [Our Awesome Planet, 17 November 2007](https://awesome.blog/2007/11/global-carnival.html) places Booster at Global Fun Carnival beside Mall of Asia, not operating and under repair after reported Chinese storm damage. It is not proof of a permanent installation. |
| Current status | Confirmed operating during September 2026; check-date location unknown | [Official Kermis Weert announcement, 26 September 2026](https://www.kermisweert.nl/jester-van-familie-moonen-officieel-geopend) says the Moonen ride operated the previous day and received a formal opening that afternoon. This is completed-operation evidence rather than an announcement. |
| Reopening and later transfers | Partially corroborated / remaining chronology gaps | [Polypweb](https://www.polypweb.eu/viewtopic.php?t=17722) reports July 2026 Tilburg return and the intervening Asian owners. [Themeparkfreaks, 6 January 2026](https://themeparkfreaks.eu/2026/01/jetser-van-moonen-wordt-eerste-huss-booster-voor-de-benelux/) supports the planned Dutch return but credits Polypweb/Coasterpedia/Studio Alex Pijl, so repetition is not independent verification of all dates. |
| Specifications | Historical secondary values retained, primary verification not found | Nordkirmes gives 32 passengers, 23 × 23 m and 230 kW. No verified unit-specific height, speed, hourly throughput or current rider restrictions was found. These values remain in the backlog rather than content. |
| Modern-model distinction | Confirmed | [HUSS English product page](https://www.hussrides.com/en/thrill-rides/booster-revolution/) and [German page](https://www.hussrides.com/de/thrill-rides/booster-revolution/) describe Booster Revolution with 20 gondolas / 40 passengers and a new gondola design. They cannot establish this 1999 unit's specifications. |
| Official links | Event page found; dedicated operator/ride homepage not found | Weert is an official municipal fair source. The 2007 eyewitness article links historical `https://www.globalfuncarnival.com/aboutus.html`, but opening it failed. Search results for Attractieverhuur Moonen are insufficient to equate that separate rental-business identity with Niek Moonen Jr. |
| Commons | Search completed; no verified eligible subject image | See image review below. |

## Languages and discovery checks

Opened the assigned [English Wikipedia article](https://en.wikipedia.org/wiki/Booster_(HUSS_ride)) and its only linked translation, [German Wikipedia](https://de.wikipedia.org/wiki/Booster_(Fahrgesch%C3%A4ft)). Both were used as discovery aids. The German article's unknown-status treatment is overtaken by primary 2026 operation evidence. German manufacturer and enthusiast sources, Dutch local/enthusiast sources, and Philippine contemporary English reporting were checked. A Chinese query combining Beijing, world carnival, 2009 and Booster produced no unit-specific corroboration; results about unrelated arm-type Boosters were rejected. No additional major-language Wikipedia translation was linked or found in the targeted search.

Conflicting storm chronology remains unresolved: the 2007 eyewitness source already describes damage; Polypweb places storm-related storage around 2009. A later appearance at Beijing is also listed by Onride. These do not justify a single uninterrupted closure or a scrapping claim.

## Commons review and provenance

[Model category](https://commons.wikimedia.org/wiki/Category:Booster_(HUSS_Park_Attractions)) was opened and lists four files. The Kieppi file is expressly the separate Linnanmäki ride. Three potential generic model images were discovered:

- https://commons.wikimedia.org/wiki/File:Picswiss_BS-55-31.jpg
- https://commons.wikimedia.org/wiki/File:Picswiss_BS-55-32.jpg
- https://commons.wikimedia.org/wiki/File:Picswiss_BS-55-79.jpg

File-page requests returned cache misses. Actual images, authorship, licenses and unit identity could therefore not be verified. These are **unverified discovery leads, not suitable-image recommendations**. Targeted Commons searches for Booster/Wingender, Ecstasy/HUSS and Jester/Moonen produced no better candidate. No images were downloaded, imported, attached or re-licensed; all shared image work remains with the coordinator.

## Access and reuse decisions

This was a targeted single-unit review, not systematic database extraction. Wikipedia, Ridebase and Coasterpedia search results served as discovery; no content was imported from their structured databases. Nordkirmes' historical article was read with its stated Ride-Index provenance retained. Onride and Polypweb supplied limited historical leads, with uncertainty preserved rather than wholesale copying their tables. No photos from their posts were reused. No systematic extraction or related robots/terms decision was required. The Weert regional-news URL was discoverable in search but returned 403 on direct open; it was not relied on to establish primary-confirmed September operation. No Nominatim requests were made.

## Validation

`pnpm check` initially failed because the assigned worktree is outside this chat's default writable roots and Astro could not write `.astro` generated files. Retried with sandbox escalation for the explicitly assigned checkout. The retry passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,665 entries across 15 collections. `git diff --check` also passed. The new ignored Markdown files were read directly and checked separately for whitespace because ordinary Git diff excludes them. Notes were rechecked for exact ownership, source support and the absence of a fabricated park/model dependency. Shared worktree changes outside the two named Markdown files belong to other chats.
