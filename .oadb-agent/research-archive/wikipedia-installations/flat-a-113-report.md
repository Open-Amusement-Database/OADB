# flat-a-113 — Bulgy the Whale, Lagoon

Checked: 2026-11-15. Worktree: `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`; branch: `codex/wikipedia-ride-installations`.

## Exact changed paths

- `src/content/attractions/bulgy-the-whale-lagoon.json` — new park-scoped published record, ID `bulgy-the-whale-lagoon`.
- `.oadb-agent/research-notes/wikipedia-flat-a-113.md` — unresolved fields.
- `.oadb-agent/research-archive/wikipedia-installations/flat-a-113-report.md` — this report.

No park, organization, ride model, taxonomy, image record, upload, schema, staging or commit changes by this chat. Existing park `q3216196` and its draft flag remain unchanged. No matching existing ride was found. No park-region record for Kiddieland was available; its name is preserved in prose without creating a shared dependency.

## Evidence and outcomes

- **Identity / current status: applied.** The park's [2026 accessibility guide](https://www.datocms-assets.com/198192/1784721120-optimized_2026_disibility_guide_web.pdf), page 8, confirms the current ride and 54-inch maximum height. Stored as operating and 137 cm, documenting rounding from 137.16 cm. Track guidance is explicit in the guide. The [current official ride link](https://www.lagoonpark.com/rides-and-attractions?ride=IAboqV_RQIeGBvQPQEZT8Q) is retained; the legacy `/ride/bulgy/` redirects to the directory, whose detailed rides are client-rendered. Search indexing exposes Bulgy but that snippet alone was not used to establish status.
- **Opening: applied, 1956.** [NPS documentation prepared for Lagoon](https://npgallery.nps.gov/GetAsset/59af6555-5a29-4820-9519-159a3b2571a0), section E page 9, independently corroborates the original Mother Goose Land installation. No day/month invented.
- **Manufacturer/model and seating: applied.** [Lagoon History Project](https://lagoonhistory.com/project/attractions/bulgy-the-whale/) is the installation-specific source. The record preserves the manufacturer in prose and eight single-rider cars. Model-family classification; no custom variant asserted. Shared records created by the Freddie the Fish chat are now linked using eyerly-aircraft-company and eyerly-bulgy-the-whale.
- **Moves / modifications: applied.** The same local-history page supports the dated internal relocation events and associated 2017 changes. The undated small shift after 2008 remains in the backlog. No speculative sponsorship or repaint dates were asserted.
- **2020 closure / 2021 return: applied.** [FOX 13 local reporting](https://www.fox13now.com/news/local-news/lagoon-amusement-park-works-to-reopen-after-damaging-windstorm) confirms storm damage. The [2020 recap](https://lagoonhistory.com/project/2020-season-recap/) establishes removal during that season. The [2021 mid-season recap](https://lagoonhistory.com/project/2021-mid-season-recap/), published June 17, reports the ride back for the March opening weekend. Stored month precision. No claim about the amount of original hardware retained; that limitation is documented in the ride source description.
- **Further specifications: not found.** Official, historical and manufacturer/model searches provided no adequate installation-specific dimensions, speed or throughput; see backlog. Competing capacity snippets were not substituted for the local source.

## Discovery, language and access review

[English model Wikipedia](https://en.wikipedia.org/wiki/Bulgy_the_Whale) is a discovery source, not an attraction-specific Wikidata identity; it exposed no language translations. Checked the [French Lagoon article](https://fr.wikipedia.org/wiki/Lagoon), which lists Bulgy as a children's ride without additional technical evidence. German Lagoon resolves through a disambiguation page to `Lagoon_(Freizeitpark)`; that page and the Japanese park-page fetch were unavailable (cache miss). No non-English ride-specific translation was discovered. English is both the local language and Eyerly's home language; primary American records and the Lagoon History Project were prioritized. [Lagoon Fans' 2020 discussion](https://lagoonfans.com/rip-bulgy-the-whale-t6194.html) provided a disputed retirement lead, superseded by the observed 2021 return and official 2026 listing. Billboard's May 26, 1956 PDF was a discovery lead but retrieval was blocked (403); NPS corroboration was used instead.

The history page timed out in browser retrieval but was successfully read via a direct standard-library HTTP request. Only this individual article was read; no systematic database extraction. Coasterpedia search results were discovery-only and no database facts were copied from it. No Nominatim calls.

## Commons search

Searched indexed Commons results for Bulgy + Lagoon and Bulgy + Wikimedia, and inspected [Category:Lagoon (amusement park)](https://commons.wikimedia.org/wiki/Category:Lagoon_(amusement_park)), which has no named Bulgy file or subcategory. No suitable attraction-specific Commons File URL was found. Commons API search returned HTTP 403; web Special:MediaSearch was inaccessible. Unrelated Bulgy bus files were excluded. Historical photos on Lagoon History Project are explicitly copyrighted, so are not eligible Commons candidates. No image downloads/imports or shared image records were attempted; no candidate provenance or asset path to hand off.

## Validation

Initial `pnpm check` was blocked by sandbox writes to the worktree's generated `.astro` cache. The permitted rerun passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,754 entries across 15 collections. `git diff --check` also passed. The empty-contributors loader warning is pre-existing and non-fatal. Reviewed the complete new-record diff against identity, scope, evidence and live schema. Immutable existing IDs/draft flags and concurrent changes preserved.

## Coordinator review

Linked the supported Eyerly manufacturer and Bulgy family after both shared records became available; removed the resolved dependency backlog. Existing identity, dates, specifications and draft flags preserved. Combined validation is recorded in flat-a-review.json.
