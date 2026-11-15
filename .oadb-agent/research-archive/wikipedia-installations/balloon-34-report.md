# Balloon 34 — Samba Tower, Parc du Bocasse

Checked 2026-11-15 in `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`.

## Exact changed files

- `src/content/attractions/samba-tower-parc-du-bocasse.json` (new)
- `src/content/rideModels/zamperla-samba-tower.json` (new)
- `src/content/rideModels/zamperla-samba-tower-8.json` (new)
- `.oadb-agent/research-notes/wikipedia-balloon-34.md` (new)
- `.oadb-agent/research-archive/wikipedia-installations/balloon-34-report.md` (new)

Shared Samba Tower family and eight-gondola variant added under the follow-up ownership assignment. Existing shared models preserved. No image JSON, binary asset, schema or CMS changes. No staging or commits. Existing park `q16668916` and organization `zamperla` reused. The existing park’s draft flag is preserved. The new attraction is `draft: false`.

## Coverage and evidence

| Lane | Outcome | Evidence / limitation |
| --- | --- | --- |
| Public identity and park | applied | Official https://parcdubocasse.fr/attractions/samba-tower/ names Samba Tower. No existing park-scoped record found. |
| Current status | applied | Operating lifecycle, based on current attraction page and https://parcdubocasse.fr/le-parc/attractions/famille/; does not imply open every calendar day. |
| Area | applied in description | Current official directory says Farmer Adventure; no existing park-region record to reuse. Historical Europarcs search result says Cartoon land; no relocation inferred. |
| Opening | applied, year precision | Opened page https://guide-o-parc.com/site1/infoparc.php?lang=en&parc=117&part=ride explicitly gives 2012. Europarcs search result agrees but its page failed to open, so not an applied corroborating source. Exact date not found. |
| History and former names | notFound beyond opening | Official historical video https://www.dailymotion.com/video/xxn3ui retains Samba Tower name. Local searches and park history did not establish closure, relocation, rename or modification events. |
| Manufacturer/model | exact variant applied | https://api.zamperla.com/resource/41426 explicitly names Parc Du Bocasse on Samba Tower 8 brochure. https://www.zamperla.com/product/samba-tower8 establishes the tower product. Linked to `zamperla-samba-tower-8`, whose parent is `zamperla-samba-tower`; no custom-configuration flag. PDF text opened; visual inspection remains unverified. |
| Specifications | blocked/unverified | Catalog values kept out of local numeric fields. Conflicting discovery-only secondary figures and ambiguous official height restrictions retained in backlog. |
| Official links | applied | Official attraction and directory URLs in sources; attraction schema has no dedicated website field. |
| Commons | blocked candidate | Searched current name and park category https://commons.wikimedia.org/wiki/Category:Parc_du_Bocasse (13 files, coaster subcategory). No dedicated Samba Tower file found. Candidate overview https://commons.wikimedia.org/wiki/File:Cartoon_land_parc_du_bocasse.jpg has verified license but actual-image inspection failed. No import or asset path. |

## Research breadth

Discovery https://fr.wikipedia.org/wiki/Balloon_Race was not accepted as a product classification. Opened linked English https://en.wikipedia.org/wiki/Balloon_Race_(ride), German https://de.wikipedia.org/wiki/Samba_Balloon and Dutch https://nl.wikipedia.org/wiki/Luchtballonnencarrousel translations; their broader groupings do not replace installation evidence. French park article https://fr.wikipedia.org/wiki/Parc_du_Bocasse checked. No Italian translation was linked; Italian manufacturer query led to Zamperla’s own English product sheet. Local French searches included Ameworld, Coasters World, ParcPlaza, park history and historical video; no further supported installation history emerged. Coasters World fetch failed. Unrelated Flash Tower/Sky Tower sources were not combined with Samba Tower.

## Access/reuse decision

Primary park/manufacturer material was read for narrow attributed facts. Guide-O-Parc was manually read for this single attraction’s opening year and model, not systematically extracted; its footer says all rights reserved, and robots.txt could not be fetched. No site prose, photographs or inventory bulk was copied. Europarcs robots.txt and page failed; it remains a discovery lead. Coaster.cloud and Parkonaut search results were discovery only, with no extraction or imported technical claims. Commons licensing was checked through the File page and read-only OADB inspection connector; lack of visual subject verification prevented import. Terminal downloads failed (Commons HTTP 429), manufacturer PDF screenshot failed, and no browser surface was available.

## Shared model follow-up

The manufacturer family page https://www.zamperla.com/type/samba-tower directly groups Samba Tower 6, Samba Tower 8 and Aereomax, supporting a family parent rather than inferring one from names. Opened the six-gondola product page https://www.zamperla.com/product/samba-tower6 to confirm standardized variants. Only the eight-gondola child is needed by the two reviewed callers: Bocasse and Daffy Duck Hot Air Balloons. No six-gondola or Aereomax child was created without an in-scope consumer.

For the coordinator, model IDs are `zamperla-samba-tower` (family) and `zamperla-samba-tower-8` (standardized eight-gondola version). Daffy Duck's attraction file was read but not changed; its existing evidence reports eight four-person baskets and a Zamperla Samba Tower permit, supporting the eight-gondola model without importing current catalog measurements into its historical specifications. The coordinator should apply that link and remove Daffy Duck's stale missing-dependency sentence.

The old manufacturer brochure URL https://api.zamperla.com/resource/33315 returned 404 during follow-up. Following the official product page's brochure link resolved the current URL https://api.zamperla.com/resource/41426, whose extracted text retains the explicit Parc Du Bocasse caption. Updated Bocasse’s source URL and removed internal missing-dependency and tool-failure wording from the public source description. Removed the resolved model backlog item. Commons import remains centralized.

## Validation

`pnpm check` passed: Astro checked 115 files with 0 errors, 0 warnings and 0 hints; data validation passed for 6,663 entries across 15 collections. The content loader emitted the pre-existing empty contributors-directory warning. Reviewed the complete new-record diff for identity, park/manufacturer references, evidence, scope and absence of unverified numeric fields. Backlog and report reviewed; concurrent files left untouched.

Follow-up `pnpm check` passed: 115 Astro files, 0 errors/warnings/hints, and data validation passed for 6,676 entries across 15 collections. Reviewed both new model diffs, verified the Bocasse model reference and removed dependency wording, and ran `git diff --check` successfully. No Daffy Duck attraction edits, staging or commits.
