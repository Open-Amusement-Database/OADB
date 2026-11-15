# Balloon 12 — Blowfish Balloon Race, Tokyo DisneySea

Checked 15 November 2026 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`. Concurrent edits present at start and preserved. No staging, commits, merge or cleanup.

## Exact owned changed paths

- `src/content/attractions/blowfish-balloon-race-tokyo-disneysea.json`
- `src/content/organizations/nissin-haguruma-kogyo.json`
- `.oadb-agent/research-notes/wikipedia-balloon-12.md`
- `.oadb-agent/research-archive/wikipedia-installations/balloon-12-report.md`

## Coverage and sources

Identity, operating status, local name, Mermaid Lagoon location, four seats/gondola and approximate 90-second duration applied from official English/Japanese attraction pages. Opening 2001-09-04 from TouringPlans attraction opening list, corroborated by Japanese Wikipedia and Coasterpedia. Indoor setting supported by TouringPlans and visually inspected Japanese enthusiast photograph. All exact factual URLs and their field-level support are retained in the attraction sources.

Exact variant: reused `zamperla-balloon-race-8` and `zamperla`, without editing shared entities. Coasterpedia park page identifies manufacturer and family; independent German Disney Parks Magazin article identifies this installation as a Zamperla Balloon Race. Japanese tdrview guide explicitly reports eight blowfish and four seats, matching Coasterpedia’s 32 riders. Direct HTML succeeded after web 403. Generic catalog dimensions and throughput not copied. Themed shells do not alone establish bespoke engineering, so no customConfiguration flag. Shared model was re-read before use.

Reused park `q1202341`, preserving draft true. New ride draft false. No existing park-scoped record matched. Mermaid Lagoon represented in prose; no shared region addition necessary. Height/speed/dimensions/hourly throughput notFound after official, manufacturer-targeted, Japanese and Italian searches and targeted enthusiasts. No numeric zero height requirement invented. No track metrics apply. No supported relocation or major physical modification found; routine closure search leads were not represented as physical modifications or permanent closures.

Supplier evidence: https://www.g-mecca.jp/news/news552.pdf#page=8, dated 2020-09-23, rendered and visually inspected. 株式会社日伸歯車工業 states its gears are in the ride’s reduction gearbox. Added supplier relationship to `nissin-haguruma-kogyo` after the coordinator assigned this dependency exclusively to this chat. No installation date stated. Zamperla manufacturer and shared model unchanged.

## Language and discovery coverage

Discovery https://en.wikipedia.org/wiki/Balloon_Race_(ride). Opened German https://de.wikipedia.org/wiki/Samba_Balloon, French https://fr.wikipedia.org/wiki/Balloon_Race and Dutch https://nl.wikipedia.org/wiki/Luchtballonnencarrousel translations; no stronger installation evidence. Opened Japanese https://ja.wikipedia.org/wiki/東京ディズニーシーのアトラクションの一覧 and its English/Chinese counterparts https://en.wikipedia.org/wiki/List_of_Tokyo_DisneySea_attractions and https://zh.wikipedia.org/wiki/東京迪士尼海洋設施列表. Italian https://it.wikipedia.org/wiki/Tokyo_DisneySea lists the ride without engineering detail. French Flik’s Flyers page could not be opened; no claims imported. Japanese local sources and supplier newsletter supplied added detail. Manufacturer-targeted Italian/English/Japanese searches found no primary installation dossier. No Nominatim requests.

## Access and reuse

https://coasterpedia.net/robots.txt permits reference/search access. https://coasterpedia.net/wiki/Coasterpedia:Terms_of_use and page footers specify CC BY-SA reuse. Only this installation’s facts used with attribution. Wikipedia used as cross-check/discovery; TouringPlans read for this one ride, without systematic extraction. No database prose or non-free photographs copied.

## Commons

English/Japanese ride-name and Mermaid Lagoon searches completed. Commons API searches returned 403; web category/file pages accessible. Read https://commons.wikimedia.org/wiki/Category:Mermaid_Lagoon (15 files). Metadata inspected for Wing1990hk’s interior view (CC BY 3.0, 2013-06-07) and Laika ac’s 24811743701 (CC BY-SA 2.0, 2015-11-01); exact links in backlog. Connector verified first original: 2,428,100 bytes, 2272×1704, SHA-1 0136638f8d8e8eecb18c615d37e3cb5a00b89d61. Local pnpm image:commons with canonical URL failed HTTP 429; raw/web image fetches yielded no viewable pixels. Browser fallback unavailable. Subject fit remains unverified, so no import or image link. No asset paths changed. Image lane blocked, not a claim that Commons has no suitable photograph.

## Validation

pnpm check passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,645 entries across 15 collections. Existing empty contributors collection emitted its usual sync notice. Initial sandbox runs could not write generated Astro files; elevated rerun succeeded. git diff --check passed. Reviewed the complete new JSON diff for park identity, exact model reference, supported date precision, sources, capacity and scope. Both research Markdown files were re-read and are gitignored by the repository, so the coordinator must account for that if preserving them in a commit. No staging or commits performed.


## Supplier dependency follow-up

Coordinator authorized the new organization. Official company profile http://www.nissin-haguruma.co.jp/publics/index/29/ identifies 株式会社日伸歯車工業 and its headquarters at 47 Kinzoku Danchi, Kakamigahara, Gifu 504-0957, Japan, and gear-design/manufacturing business. Profile read directly over HTTP (the website’s own canonical scheme); HTTPS hostname verification failed, and no TLS verification was disabled. Cooperative primary member profile https://g-mecca.jp/new_test/?page_id=703 corroborates its business and official domain. Japanese display/legal names preserve the official identity; stable ID `nissin-haguruma-kogyo` follows the company’s nissin-haguruma domain. Company dates are outside this narrow dependency task and were not added. Added supplier role on the ride using the previously visually inspected newsletter. Removed implementation/access wording from affected source descriptions. Resolved supplier backlog item removed; Commons candidates retained unchanged, with no further original-download attempts.

Follow-up pnpm check passed: 115 Astro files, 0 errors/warnings/hints; data validation passed for 6,660 entries across 15 collections. Reviewed new organization and updated attraction relationship/source text; git diff --check passed. No staging or commits.
