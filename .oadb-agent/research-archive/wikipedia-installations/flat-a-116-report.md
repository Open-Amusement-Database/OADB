# flat-a-116 — Guppies at Wyandot Lake

Checked 2026-11-15. Assigned branch: codex/wikipedia-ride-installations. All repository work used /Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb.

## Exact changed files

- src/content/attractions/guppies-wyandot-lake.json (new)
- .oadb-agent/research-notes/wikipedia-flat-a-116.md (new)
- .oadb-agent/research-archive/wikipedia-installations/flat-a-116-report.md (this report)

No staging, commits, shared records, images or schemas changed. Other worktree changes pre-existed or belong to concurrent chats.

## Applied evidence and coverage

- Identity and environment: contemporary dated report https://negative-g.com/wyandot-lake/wyandot-2004-7.htm confirms name, Wyandot Lake, Powell, Ohio and operation on May 28, 2004. Its linked https://negative-g.com/wyandot-lake/Wyandot-2004-Fish.jpg was inspected: outdoor fish-shaped vehicle. Inspection file /tmp/guppies-photo.jpg is not imported or licensed for reuse.
- Parent: reused q8074173 (existing draft Zoombezi Bay), since https://en.wikipedia.org/wiki/Zoombezi_Bay covers the former Wyandot Lake park and lists Guppies among its former rides. No duplicate predecessor park created, and existing park draft preserved. Jungle Jack's Landing q6312844 is a separate successor dry-ride section, which Guppies did not operate in. The historical Wyandot Lake name is explicit in ride prose. If the coordinator chooses to represent Wyandot Lake separately because its estate was split, it should change parkId centrally; this pass does not alter shared park identity.
- Status: defunct. Wikipedia and https://coasterpedia.net/wiki/Guppies_(Wyandot_Lake) agree on closure in 2006. Used year precision, not the single-source September 10 date. No claim of scrapping or known present location.
- Opening/history: Coasterpedia reports reopening at Wyandot Lake in 2000 after Geauga Lake; stored with explicit source attribution. Geauga Lake 1953–1999 history retained as attributed context, not a Wyandot Lake opening event. Cited newspaper and archived timeline were attempted but inaccessible: https://www.newspapers.com/article/the-plain-dealer/175906779/ and https://web.archive.org/web/20120415011826/http://timelines.home.insightbb.com/sfwoa_years.htm .
- Manufacturer/model: Wikipedia's park-specific list and Coasterpedia identify Eyerly Aircraft Company / Bulgy The Whale. Independently opened https://lagoonhistory.com/project/eyerly-aircraft/ confirms that family is Eyerly's; photographed Guppies vehicle is consistent with a fish-bodied circular kiddie ride. Classification: model family, not an exact variant or custom configuration. Shared records created by the Arnolds Park Freddie the Fish chat are now linked using eyerly-aircraft-company and eyerly-bulgy-the-whale.
- Specifications: Coasterpedia lists 16 riders/cycle, retained only in source description pending installation-specific corroboration. Dimensions, speed, cycle time and height restrictions not found from primary/local sources. No generic catalog figures copied into this installation.
- Official links: no surviving official Guppies page found via name + sixflags.com queries. Official Columbus Zoo historical context opened at https://www.columbuszoo.org/news/worlds-largest-coaster-club-honors-oldest-operating-coaster-ohio-columbus-zoo-and-aquarium confirms Wyandot Lake rebrand and Six Flags era, but not this ride; no current attraction URL invented.
- Local/enthusiast fallback: Negative-G, Lagoon History Project, Coasterpedia, Theme Park Review auction report and CoasterBuzz. https://themeparkreview.com/forum/topic/13774-photo-trwyandot-lake-auction-inspection/ and https://coasterbuzz.com/Forums/Topic/wyandot-lake-auction/2 appeared in search; direct opens returned 403. Search-only text was not used as a new factual source. FlatRides endpoint https://www.flatrides.com/rides/bulgythewhale.html failed 502 / invalid TLS certificate.
- Translation check: the opened English Bulgy the Whale and Zoombezi Bay articles show “Add languages”, with no major-language translations linked. English is both the park's local language and Eyerly's home language; English local/community evidence prioritized.

## Commons outcome

No suitable Guppies image found after searches for Guppies, Wyandot Lake and Bulgy the Whale. Direct Commons MediaSearch was inaccessible; web search returned historical Wyandot Lake photographs, mostly 1985–1990, predating the reported 2000 installation.

Opened https://commons.wikimedia.org/wiki/File:Aerial_view_of_Wyandot_Lake_Amusement_Park_-_DPLA_-_7a4eca05e6e6f353c4bc9767ce4806ea.jpg — David E. Lucas / Columbus Metropolitan Library / DPLA, circa July 1990. Rejected as Guppies evidence because it predates installation and its metadata identifies Midge-o-racer instead. No suitable File URL is recommended to the coordinator; no download/import attempted for Commons. Related library images have copyright/deletion concerns in current Commons results, providing another reason not to substitute generic park media.

## Access/reuse

Coasterpedia single-entity lookup only, no bulk extraction. https://coasterpedia.net/robots.txt opened: reference use/search allowed, training excluded, article paths allowed with 15-second delay. Article footer states Creative Commons Attribution Share Alike; attempted dedicated copyright page was inaccessible. Facts are attributed and independently corroborated where possible; no copied article prose. Wikipedia CC BY-SA; no restricted database systematically extracted. No Nominatim requests.

## Validation and review

Initial pnpm check failed because this chat's default sandbox could not write generated .astro files in the assigned worktree. Retried with approved escalation after content writes: passed, 115 files, 0 errors/warnings/hints; data validation passed, 6759 entries across 15 collections. Existing empty contributors loader warning only.

Reviewed new attraction with git diff --no-index /dev/null; identity, sources, year precision and parent reference checked. git diff --check passed. Remaining limitations are recorded in the active notes: technical figures, early provenance and post-2006 whereabouts.

## Coordinator review

Linked the supported Eyerly manufacturer and Bulgy family after both shared records became available; removed the resolved dependency backlog. Existing identity, dates, specifications and draft flags preserved. Combined validation is recorded in flat-a-review.json.
