# Netherlands park-region audit — 15 November 2026

Baseline: `4432df1` (`codex/park-regions`), the requested committed model and Efteling work.

Scope: the 46 other Dutch park records already in OADB, including draft and inactive records. Current physical regions and supported enclosure relationships for existing attractions/restaurants/shops; no new park census, full attraction census, image work, or lifecycle cleanup. Inactive parks are accounted for separately; historical regions are leads, not a completed historical-layout inventory.

Result: 25 parks with supported regions; 10 with no sufficiently supported named region; 11 inactive records left unchanged. 89 region records comprise 88 new records and one existing-identity migration. 78 existing attractions received an enclosing area. Two new region-to-region relationships were applied.

## Evidence and limitations

The [companion JSON ledger](2026-11-15-netherlands-regions.json) contains every park, exact evidence URLs, region IDs, and an outcome for every existing child. Source extracts remain local. Sources describe only applied claims in published records. Simple factual extraction from bounded official/tourism/news pages; Wikidata labels/aliases are CC0. No systematic third-party ride-database extraction, business-listing import, or image reuse.

Key unresolved cases: Slagharen’s inconsistent official region names; Dinoland’s character-based categories versus mapped spatial sections; older ride identities that cannot safely be matched to current names. Empty enclosure fields are intentional where evidence is insufficient. Existing draft flags, IDs, names and statuses are preserved except Aquaventura’s documented migration.

| Park | Outcome | Regions | Placed children |
| --- | --- | --- | --- |
| Attractiepark Slagharen | applied | Main Street | 0 |
| Autotron | notApplicable | — | 0 |
| Avonturenboerderij Molenwaard | applied | De Boomgaard, Het Erf | 0 |
| Avonturenpark Hellendoorn | applied | Oerland, Baba’s Basecamp, Aquaventura Slidepark, Discovery Zone, Piratenbaai, DrakenBurcht, Dreumesland, AvonturenJungle | 13 |
| BillyBird Park Hemelrijk | applied | Oervallei, Ruig, Kinderland, Billy’s Boulevard | 1 |
| Bommelwereld | applied | Zwarte Bergen, Rivier de Rommel, Circusterrein, Uitvindersgebied, Kasteeltuinen, Stad Rommeldam, Slot Bommelstein | 0 |
| De Valkenier | notApplicable | — | 0 |
| De Vluchtheuvel | notApplicable | — | 0 |
| De Waarbeek | applied | Dino World | 1 |
| Deltapark Neeltje Jans | notFound | — | 0 |
| Dinoland Zwolle | applied | Jura, Krijt, Trias | 0 |
| DippieDoe | applied | Dreumesbaai, Buitenhaven, Binnenhaven | 1 |
| Drievliet | applied | Papegaai Baai, Dynamite City, Exploratorium, Pelikaan Pier, Kakelhoeve | 4 |
| Drouwenerzand Attractiepark | notFound | — | 0 |
| Duinrell | applied | Rick’s Avonturen Burcht, Wonderland | 2 |
| Ecodrome | notApplicable | — | 0 |
| Familiepark Mondo Verde | applied | Engeland, Marokko, Foliesbos, Spanje, Italië, Portugal, China, Australië, Dierenplaza, Japan, Tropisch Paradijs, Oostenrijk, Woestijn | 0 |
| Familiepark Nienoord | notFound | — | 0 |
| Flevohof | notApplicable | — | 0 |
| Foreldorado | notApplicable | — | 0 |
| Het Aardbeienland | notFound | — | 0 |
| Het Land van Jan Klaassen | notFound | — | 0 |
| Het Land van Ooit | notApplicable | — | 0 |
| KidZcity | notFound | — | 0 |
| Kinderpretpark Julianatoren | applied | Het Wilde Westen, Jul’s Picknickbos | 0 |
| Linnaeushof | applied | De Oase | 0 |
| Madurodam | applied | Rivierenland | 0 |
| Mini Mundi | applied | Miniatuur Walcheren, 0-3 land | 0 |
| Park Tivoli | notFound | — | 0 |
| Plaswijckpark | applied | Wandelwijck, Dierenwijck, Speelwijck | 0 |
| Plopsa Indoor Coevorden | notFound | — | 0 |
| Speelland Beekse Bergen | applied | Avontureneiland, Speelland Outdoor, Speelland Indoor | 0 |
| Speelpark Hoge Boekel | notFound | — | 0 |
| Speelpark Klein Zwitserland | applied | Avonturenbos, Avontuurlijke Kleigroeve, Kleuterland | 0 |
| Speelpark Oud Valkeveen | applied | Miniland | 0 |
| Speelpark Sprookjeshof | applied | Sprookjesbos | 0 |
| Speelstad Oranje | notApplicable | — | 0 |
| Sprookjesbos Valkenburg | notApplicable | — | 0 |
| Sprookjeswonderland | applied | Kabouterdorp, Sprookjesbos | 0 |
| Steinerbos Belevenispark | applied | Eikenrijk, Eekiesrijk, Essenrijk, Waterrijk, Vijverrijk | 0 |
| Sybrandy's Speelpark | notFound | — | 0 |
| Toverland | applied | Ithaka, Avalon, Wunderwald, Magische Vallei, Port Laguna, Land van Toos | 22 |
| Verkeers- en Attractiepark Duinen Zathe | applied | Kinderland | 0 |
| Walibi Holland | applied | Wilderness, Play Ground, Exotic, Speed Zone - OFF ROAD, Speed Zone, Main Street, Walibi Play Land, YOY Zone, Zero Zone | 34 |
| Westerbouwing | notApplicable | — | 0 |
| Yumble Roermond | notApplicable | — | 0 |

## Skill evaluation

The existing workflow successfully required source opening, ID/draft preservation, current-map checks and explicit uncertainty. Gaps appeared in region-specific decisions: general attraction indexes missed named lands; map legend headings could resemble regions; a current map used an older filename; official marketing pages disagreed; and compound areas were marketed as attractions.

Updated the existing park-research reference with region evidence criteria, direct-child placement, independently supported nesting, temporal map interpretation and identity-preserving reclassification. Added three focused evaluation cases and a routing mention in SKILL.md. No new framework, required content fields, scripts, or broad approval rules.

Manual review against the same source snapshots: Hellendoorn 2026 yields Oerland and excludes “Lekker Smullen”; Drievliet uses 2026 map content despite the filename; Steinerbos yields its five rijken; DippieDoe’s Dreumesbaai nests inside Binnenhaven; Walibi Express remains unset; Aquaventura retains identity/draft; Slagharen’s disputed layout names remain unapplied. This is a retrospective/manual review, not an independent agent trial; image, full enrichment, ownership and ride-classification branches were not tested.

Validation: `pnpm check` passed (106 Astro files, no diagnostics; 6,068 entities across 13 collections). Skill quick validation passed. `git diff --check` passed. Semantic comparison verified that the 78 existing attraction edits change only sources and enclosure; the one reclassification is documented above. Audit consistency checks passed for resolved same-park references, nesting, preserved draft, and reviewed map cases. The Netherlands follow-up and skill edits remain uncommitted.
