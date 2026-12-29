# RCDB citation audit · 29 December 2026

**Independent sourcing remains incomplete.** The offline census covers every content JSON file at `c99512aef84dbd1d09c815c00f23c082bcccc503`. Research covered a subset of the flagged claims. The [ledger](audit.tsv) records precisely what each added citation supports. No requests went to RCDB. Its existing citations, including links to copies of third-party material, remain as provenance.

## What changed

| Unit | Before | After | Gained another source |
| --- | ---: | ---: | ---: |
| Records citing only RCDB anywhere in the file | 120 | 41 | 79 |
| Individual source lists citing only RCDB | 384 | 204 | 180 |
| ↳ Record root | 122 | 42 | 80 |
| ↳ History event | 231 | 148 | 83 |
| ↳ Candidate event date | 10 | 9 | 1 |
| ↳ Course | 14 | 2 | 12 |
| ↳ Operator period | 4 | 1 | 3 |
| ↳ Candidate metric | 2 | 2 | 0 |
| ↳ Water park | 1 | 0 | 1 |

Records and lists overlap. A ride may have several dated events, and a single list may cover many claims. Of the 384 original lists, **226 occurred on 142 otherwise mixed records**. Of those 226, 95 gained a citation. In total 146 records still contain at least one exclusively RCDB list, including 41 with no other source anywhere.

The edits append 283 references and annotate one existing citation across 177 records (118 attractions, 35 models, 12 parks, 10 organizations and two park regions). The 121 distinct URLs include repeat uses of the same original evidence across records. The 261 edited locations comprise the 180 above, 74 mixed lists, two indirect references and five related events or date candidates. No changes to factual fields, identity, dates, publication status or original citation order. Some second sources only document existence, an earlier season, the model family or a conflicting account. These counts cannot measure the number of independently proven facts.

## Scope and reproducibility

Run from the checkout root with Python 3 and the baseline commit available. The script reads local files and Git objects only.

```sh
d=.oadb-agent/reports/rcdb-2026-12-29
python3 "$d/scan.py" > /tmp/rcdb-audit.tsv
diff -u "$d/audit.tsv" /tmp/rcdb-audit.tsv
python3 "$d/scan.py" --working --details > /tmp/rcdb-current.tsv
python3 "$d/scan.py" --details > /tmp/rcdb-baseline.tsv
git grep -ilE 'rcdb|roller.?coaster.?data.?base|duane marden' c99512aef84dbd1d09c815c00f23c082bcccc503 -- .oadb-agent
pnpm check
```

The first command compares the original source arrays against the same paths in the checkout. The comparison assumes unchanged paths and array positions for events and candidates. Later edits can change this output. `--working` inventories the checkout independently. Counts go to stderr. `--details` adds the original claims and citation objects for each scope, including history changes. Use a TSV reader that understands CSV quoting.

- 67,020 files in 16 collections, including 591 drafts. 945 files matched (19 drafts). Of those, 120 had only direct RCDB citations, 805 had direct and other citations, and 20 had only textual or indirect matches. All 2,160 direct occurrences remain, including 103 homepage links. A homepage reference may describe several attractions and may give no evidence for the subject.
- The scanner checks the RCDB host and subdomains, source names without a URL, spellings of Roller Coaster DataBase, RCDB and Duane Marden in the local text. It walks nested objects and arrays, including event changes, candidate measurements and dates, ownership, operation, courses, vehicles and related collections. A textual mention can be an explicit dependency, a caveat or just a comparison. Unattributed borrowing and undisclosed source dependencies cannot be detected this way.
- The ledger has 1,923 flagged locations plus five related edits. `record` describes the whole file and `references` describes the local source list. `/` is the record, all indices start at zero. `only` and `mixed` describe citation structure. `text` identifies an attribution outside a direct citation. There are also 76 events without event sources and 10 pointing to date candidates on records with RCDB at the root. No automatic attribution to the parent was made.
- Filter the saved ledger to `references = only` and a dash in the final column for the 204 remaining lists. For mixed records compare the local attribution, field values and narrowly stated new evidence. A dash means no citation edit here. Review unedited mixed rows as unresolved until the relevant passages have been checked. The same-year column looks for a year in other citation titles or descriptions within that file. Matches can be incidental. It excludes explicit RCDB mentions and several discovery indexes. No lead was accepted by year alone.
- The separate workspace search found 400 files with mentions, including run logs, reports, research notes and archived material. Excluded-venue snapshots include Taylor’s Fun Fair at Morecambe, its Crazy Worm (sole RCDB citation) and Splash Zone Water Park at Wildwood. The archived Crazy Worm still needs a dated fair photo or local report naming the operator and ride. These historical snapshots are outside the live counts and were left intact.

## Evidence and limits

Research used references already in the checkout for discovery, then opened external pages, including original company releases, archives, local press, trade publications, maps and personal visit reports. Search snippets and RCDB-derived lists were excluded as corroboration. A reproduced press release or map is one origin. Draw conclusions from the specific passage or firsthand observation. Secondary historical summaries with unstated sourcing still need primary confirmation.

| Subject | What the evidence establishes | Remaining boundary |
| --- | --- | --- |
| Geauga Lake and Magic Springs | [Cedar Fair’s 2004 filing](https://www.sec.gov/Archives/edgar/data/811532/000081153205000026/r10k_2004-filing.htm) records the acquisition. Its [2007 release](https://www.sec.gov/Archives/edgar/data/811532/000119312507207821/dex99.htm) announces water-only operation for 2008. [CNL](https://www.sec.gov/Archives/edgar/data/1261159/000119312509004197/d424b3.htm) names the former operator and new tenant at Magic Springs. | The announcement alone cannot date the last dry ride. These URLs supply originals for information also found in RCDB-hosted material. |
| Rocky Glen | [Billboard, 3 February 1951](https://www.worldradiohistory.com/Archive-All-Music/Billboard/50s/1951/Billboard%201951-02-03.pdf) identifies separately operated sections and the Sterling purchase. | A [later compilation](https://jerrygarciasbrokendownpalaces.blogspot.com/2012/07/rocky-glen-amusement-park-rocky-glen.html) names Tokio Canals in the 1950 fire. Its provenance is unclear. Check Scranton fire coverage and corporate filings for the lost rides and precise company name. |
| Ride models | [Maurer](https://media.maurer-rides.de/docs/products/2/SC_Brochure.pdf) specifies SC 2000 and 430 m. [Zamperla](https://www.zamperla.com/product/powered-coaster) documents the powered family. | Obtain dated layout sheets for the five remaining Zamperla variants and Vekoma Junior Coaster Custom. [S&S](https://www.s-s.com/coaster-pages/4d-free-spin-coaster) and [trade coverage](https://amusementtoday.com/issues/2021/202104/assets/downloads/AT-APRIL-2021i.pdf) use differing heights. A nominal 110 ft does not select one track length. |
| Individual rides | [Kappel-Grafenhausen’s brochure, p. 24](https://www.kappel-grafenhausen.de/site/Kappel-Grafenhausen-2023/get/documents_E1309109772/kappel-grafenhausen/Dateien-Kappel-Grafenhausen/pdf/Imagebroschuere_KapGraf_2015-2.pdf#page=24) lists Bumerang. [Vienna press coverage](https://www.prater-archiv.at/DownloadFile.php?PressId=1779131) describes suspended Euro Coaster operation in June 2020. | Neither establishes removal. Verify the travelling unit before connecting Vienna seasons. The [2014 Bengaluru visit](https://www.bannister.org/coasters/trips/2014/0227.htm) establishes a ride experience. The Chang Long credit has no documented origin. |
| EVP World and other homepage references | The [map](https://www.scribd.com/doc/106534885/Evp-World-Map) and [2012 guide](https://www.socialvillage.in/resources/41757-evp-world-theme-park-details-about-route-chennai) document the roster. Count shared map content once. | Merry Go-Down I/II are ambiguous. A shutdown in October 2012 does not date permanent closure. At Agartala a park confiscation report cannot establish a twin-helix coaster. See the [India](../unmatched-rides/india.md) and [France](../unmatched-rides/france.md) leads. |

## Conflicts and next checks

- **Operating day versus launch.** [Pacific Park](https://pacpark.com/the-west-coaster/) says May 25, 1996 and its [anniversary account](https://pacpark.com/pacific-park-celebrates-a-25-year-anniversary-on-the-santa-monica-pier/) gives May 26. Check pier calendars and first ticket sales. [Yeti Trek’s July 3 announcement](https://www.orilliamatters.com/local-news/santas-village-incredibly-proud-to-roll-out-new-coaster-10873452) covers an evening event. ACE News, August 2025, p. 10 distinguishes the inaugural charity ride from [July 5 public opening coverage](https://www.eap-magazin.de/Article/Santa%E2%80%99s-Village-Celebrates-the-Opening-of-%E2%80%9CYeti-Trek%E2%80%9D.html). Keep the July 3 candidate under review. The June 30 [Green Lantern release](https://www.prnewswire.com/news-releases/green-lantern-first-flight-extreme-thrill-coaster-in-new-dc-universe-debuts-at-six-flags-magic-mountain-124821944.html) alone cannot settle first public rides.
- **Historical chronology.** [Cedar Point’s fan archive](https://www.insidersofthepoint.com/rides-of-the-past.html) differs on Dip the Dips, Leap Frog Railway / High Frolics and Switchback. Check 1916–18, 1924 and 1939–40 season programs. [Park World](https://parkworld-online.com/riding-astride/) describes four Steeplechase lanes and a 1966 return versus 1967 locally. Individual lane labels are unverified. [Conneaut’s Devil’s Den retrospective](https://www.thirdstopontheright.com/devils-den/) gives 2001 for the name restoration versus 2002. Check both season maps. Inspect the [Virginia Reel postcard](https://www.loopyguy.com/legacy-postcards) for a printed location before using it. The image could not be verified and the caption links to Wikipedia.
- **Transfers.** [Riverside history](https://sites.google.com/view/six-flags-new-england-ultimate/home) and [Rocky Point research](https://amusementparksandbeyond.wordpress.com/2018/03/01/kloning-cloning-coasters-at-rocky-point-park-part-ii/) leave Wildcat identity uncertain. Seek a serial or sale record. The [Memphis archive photograph](https://digitalcommons.memphis.edu/speccoll-mss-mpressscimitar5/49/) supports Revolution in 1979. Its later sale summary skips DelGrosso’s documented storage. [CoasterGallery](https://www.coastergallery.com/2005T/SFMM.html) uses 1993 for the Mexican name of Mountain Express versus a 1997 installation in OADB. Check the first Bosque Mágico season and 2008 disposal advertisement. The [City Jet museum entry](https://rollercoastermuseum.org/collection-highlights/texas-giant-mnpgc-85k83) gives 1981–2004 versus the earlier arrival accounts. It cannot confirm Wichita storage.
- **Measurements.** Both RCDB-only metric candidates remain open, Kingdom Coaster at 40 versus 45 mph and Rocky Point Cyclone at 13.5 versus 11.4 m. Seek builder drawings distinguishing height from drop and measured from advertised speed. A [Technic preview](https://www.latimes.com/archives/la-xpm-2001-apr-01-tr-45239-story.html) gives 28 mph versus 35 in the record. Check commissioning material. [Dreamworld reporting](https://www.parkz.com.au/article/2018/03/20/565-Dreamworlds_Eureka_Mountain_Mine_Ride_a_roller_coaster_dating_back_to_the_1950s.html) supports 1989 rather than proving either 1988 candidate.
- **Remaining records.** Filter `record = only` with no new evidence at the root. The 41 comprise 33 attractions (including the Long Beach Royal Cyclone and Toboggan drafts), two organizations and six models. Prioritize historic midway maps for Long Beach and Parc Avenue, dated pier and showmen’s photographs for British seasonal coasters, and company registers for Mundial Park and Rocky Glen. For the other records, recheck explicit indirect attributions such as Taka Waka, Kalkracet, VGP’s ten-inversion coaster and Zoomarine’s Buffalo Coaster against manufacturer delivery lists. No full semantic review of every mixed citation has been completed.

Validation included `pnpm check`, `git diff --check` and a structural comparison of all changed content against the baseline. The comparison verified that removing source arrays yields identical records, every previous reference remains at its original index, the sole annotation adds a previously absent description, and the set of edited locations equals the ledger’s evidence rows.
