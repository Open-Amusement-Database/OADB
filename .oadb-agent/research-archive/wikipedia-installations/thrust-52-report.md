# Do-Dodonpa completion report — 2026-11-15

Worktree: /Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb
Branch: codex/wikipedia-ride-installations

## Exact changed files

- src/content/attractions/do-dodonpa-q30930493.json
- src/content/attractions/dodonpa-q1234462.json
- .oadb-agent/research-notes/wikipedia-thrust-52.md
- .oadb-agent/research-archive/wikipedia-installations/thrust-52-report.md

No shared entities, images, schema, staging or commits changed by this task. Existing IDs q30930493 and q1234462, slugs, Wikidata IDs, park q1192174 and both draft: true flags preserved. The separate Dodonpa record now describes the original 2001–2016 configuration with status defunct; the Do-Dodonpa record describes the 2017 conversion. No merge or invented installation.

## Applied evidence

- Identity, rebuilt opening and specifications: official same-day release https://prtimes.jp/main/html/rd/p/000000716.000001110.html confirms 15 July 2017 opening, 1244 m, 180 km/h in 1.56 seconds, approximately 49 m high loop with diameter 39.7 m, eight passengers and 130 cm minimum height. This corrects opening-date errors in secondary translations.
- Manufacturer/roles and final trains: Japanese ministry investigation https://www.mlit.go.jp/report/press/content/001749602.pdf, printed pp. 1–2, identifies S&S manufacturer and co-designer, Sansei co-designer/builder, four trains of four two-seat passenger cars plus a seatless lead car. Also documents progressive wheel-carrier replacement November 2019–March 2021. Existing s-s-worldwide reused. Reused the newly available sansei-technologies organization for designer and builder relationships on Do-Dodonpa. The government report concerns the rebuilt configuration, so those roles were not backdated onto the original Dodonpa record.
- Suspension: https://muzine.biz/news/1245/ (23 August 2021, syndicated Television Yamanashi report) confirms stopped operation from 12 August 2021. Recorded separately from permanent retirement.
- Permanent retirement: https://www.fujikyu.co.jp/soumu/investors/pdf/202403tokubetsu.pdf confirms 13 March 2024 closure decision, also available via https://www2.jpx.co.jp/disc/90100/140120240312552140.pdf. No demolition date inferred from this announcement.
- Current physical status: https://netanker.hatenablog.jp/entry/2026/06/17/100000 is a dated first-hand local enthusiast visit reporting dismantling with only the loop remaining. Status changed operating → removed, with retained-loop qualification and no invented removal date.
- Predecessor: https://prtimes.jp/a/?c=1110&f=d1110-595-pdf-0.pdf&r=595 establishes 21 December 2001 opening and October 2016 renewal plan. Its original 172 km/h and 52 m tower figures are kept separate from the 2017 configuration. The 2017 operator release supplies original length 1189 m; the retrospective Japanese enthusiast report https://xthrill.static.jp/park/fujiq_highland/do_dodonpa.html confirms 2 October 2016 final operation. Original record history now includes opening and final operation, explicitly explaining the rebuild rather than implying relocation or a second unrelated installation.

## Coverage and limitations

- Park scope confirmed; no missing park dependency. No supported named park district was found, so no district assigned.
- Opening, rebrand, modification, suspension, retirement and subsequent dismantling covered. No relocation found. Exact dismantling date remains unspecified in the record rather than invented.
- Model family applied to both records: s-and-s-thrust-air-2000, now created by the coordinator. Wikipedia identifies Dodonpa / Do-Dodonpa in that historical family, while the official park release and government report establish the 2017 conversion retained pneumatic-launch operation. No newer Air Launch 1800/2700/2900/3100 variant was substituted and no customConfiguration flag added. The 2017 loop, length, speed and train changes remain specific to Do-Dodonpa; historical family membership does not imply unchanged specifications.
- Specifications kept specific to each operating configuration. Throughput, duration, drop, support material and maximum G were not adequately established by reviewed eligible primary evidence; left absent. The 3.75 launch-G and 4.3 maximum-G claims in translations must not be conflated.
- Official park closure URL https://www.fujiq.jp/news/dododonpa_news.html returned 404. The live operator PDF is retained in sources. Historical official promotional URL is https://www.fujiq.jp/special/dododonpa/ (documented in the opening release); no attraction website field exists, so no schema change was made.
- Commons search covered Category:Do-Dodonpa and legacy Dodonpa discovery. The preferred loop candidate https://commons.wikimedia.org/wiki/File:Do-Dodonpa.jpg is own work by Tao1250, CC BY-SA 4.0, dated 30 April 2017, 2160×3840, 3.05 MB JPEG. The preserved-car alternative https://commons.wikimedia.org/wiki/File:FujiQ-NT-Dododonpa.jpg is own work by 中竹たけし, CC BY 4.0, dated 2 August 2024, 3648×2736, 4 MB JPEG. Metadata is suitable, but actual-image review and byte/license verification remain for the coordinator; image fetches encountered cache errors and shared importer HTTP 429 was already reported. No import or asset path exists from this task.

## Search and reuse audit

Opened English discovery and ride articles, Japanese ride article (local-language priority), and available German, French, Dutch and Polish ride translations. English/European pages generally combine original and rebuilt identities; Japanese and existing Wikidata records distinguish the 2017 phase. Polish article has a 9 July 2017 reopening claim contradicted by the official same-day 15 July release. Used translations as leads, not as sole support for applied dates/specifications. Persian was listed but not needed for local/manufacturer language coverage. English S&S official homepage and coaster-family page were checked; Japanese government/park material resolved consequential facts. Local enthusiast sources included https://xthrill.static.jp/park/fujiq_highland/do_dodonpa.html and the 2026 Neoami visit.

No systematic database extraction was performed. RCDB-linked discovery values were corroborated independently; no RCDB or other restricted database data was copied. No Nominatim requests. The 2025 annual report was opened as a demolition lead but its relevant passage was not located, so its search snippet was not used in the record.

## Verification

Initial pnpm check passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6691 entries across 15 collections. Follow-up pnpm check after model, Sansei and predecessor updates also passed: 115 Astro files, 0 errors/warnings/hints; 6717 entries across 15 collections. The content loader noted the pre-existing empty contributors collection. git diff --check passed. Reviewed attraction diff for immutable identity, preserved draft, source scope, resolved relationships and no image/shared-model changes. Notes now contain only the coordinator-owned Commons review/import handoff; model, Sansei and predecessor items have been removed as resolved.
