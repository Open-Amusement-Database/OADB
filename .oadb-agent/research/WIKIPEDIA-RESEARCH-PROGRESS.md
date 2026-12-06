# Wikipedia ride installation research — paused checkpoint

Saved 2026-11-15 at 22:45 UTC, at the user's request after their last quota reset. Resume only when the user returns after the quota reset. The research task remains incomplete. The user subsequently requested merging and pushing the completed subset now; 125 installation results are committed for this partial delivery. The completed subset was merged into main at `8026307a6c1ed28ea6d6a5756fd77af99906a15c`, including the latest remote Adventure City work. A clean export of that exact merge passed `pnpm check` (6,794 entries, zero diagnostics) and `pnpm build` (9,454 pages). This checkpoint accompanies the requested push to origin/main. The research worktree remains active with ten unfinished content/image files for next-week resumption.

## Resume here

1. Read this checkpoint, `AGENTS.md`, and `.agents/skills/oadb-research/SKILL.md`. Use the existing worktree `/Users/frederik/.codex/worktrees/wikipedia-ride-installations/oadb`, branch `codex/wikipedia-ride-installations`. Inspect `git status` before edits. Preserve all partial records and existing IDs/draft flags.
2. Read `.oadb-agent/research-archive/wikipedia-installations/checkpoint-state.json`. It contains all 163 chat IDs, latest turn snapshots and summaries, error details, source leads, worker prompt, and shared ownership. `inventory.json` is the dispatch registry. Re-poll existing chats before sending follow-ups; resume the 38 failed chats rather than creating duplicates. Prioritize shared model owners before dependent rides. A completed chat still requires source/diff review, dependency resolution, and a separate commit.
3. All 125 completed installation results are now committed, including the 10 reviewed after the pause request. Review partial edits from failed chats before resuming them. `uncommitted-files.json` records all 10 remaining content/image files present at pause with SHA-256 hashes. These files remain in the worktree, uncommitted; they are not disposable scratch files. The original checkpoint commit records documentation only; ten subsequent commits contain the additional completed results.
4. Recover the supporting agents' unfinished work described below. `flat-a-inventory.json` is an older saved version; do not assume the later in-memory enumeration was persisted. Resolve the Condor queue-297 duplicate before more dispatches.
5. Continue the combined queue by subtracting every dispatched key in `inventory.json`, not by trusting its older `pending` statuses. Preserve stable queue IDs. Research quarantined identities and additional named-model pages separately. Keep one exclusive owner for each shared model/organization and one sequential Commons importer. The next uncreated Condor keys are 279–284 and 286–296. Queue 285 already has a chat. Queue 297 is a duplicate candidate described below.
6. As each installation is reviewed, validate and commit only its exact files; force-add its ignored research notes/report where needed. The user authorized an interim merge/push of completed work. Continue committing reviewed work separately after resumption. Archive the managed worktree using the Codex app tool only after every requested installation is accounted for and all remaining supported work is validated and merged. That finish criterion has not been reached.

## Scope and current state

The user requested all Wikipedia ride models, including roller coasters, and listed current/former installations. Check major-language translations, especially manufacturer home languages and enthusiast communities. Create one Codex chat per distinct installation, research/add/enrich OADB as fully as evidence allows, commit each result, then merge and remove the worktree after all work is complete.

- 163 installation chats checked individually with `wait_threads`; no active turns remained.
- 125 latest turns completed: 125 installation results committed; none of the completed chats await their base-result commit.
- 38 latest turns failed: 37 usage-limit failures; queue-247 returned `Bad Request`. Partial files are preserved. The quota error said November 22, 2026, 8:12 PM; the tool did not identify its timezone.
- Three supporting agents stopped: two failed at quota; flat-models-A was interrupted for this checkpoint.
- Combined queue on disk: 3,406 entries, 139 quarantined leads, 116 previously excluded dispatched/reserved installations, 60 duplicate groups, 13 new-model candidates, 23 manufacturer comparison candidates, and 17 excluded installation comparators. Another 47 queue entries have since been dispatched and are in the registry. Thus 3,359 combined queue entries are not yet dispatched, before further deduplication/reconciliation. These are research leads, not verified database additions.
- All original 116 assignments are committed. Of the later 47 assignments, nine are committed and 38 failed chats retain any partial work.
- Last validation at pause: `pnpm check` passed, 115 Astro files with zero errors/warnings/hints; 6,792 data entries across 15 collections. Log: `.oadb-agent/research-archive/wikipedia-installations/checkpoint-check.log`.
- Branch head before checkpoint documentation: `4d60a3dc951f8cbde5de46218e9fda03bd8483ac`. Local main was at `1931b17c`; refreshed remote main is `f2e187ba` with Adventure City research. Both are included in the requested interim integration.

## Additional completed results included in the interim delivery

`el-loco-54` (El Loco, Adventuredome); `queue-117` (Jambore); `queue-118` (Ali Baba, Waldameer); `queue-119` (La Balsita Loca / Balsa Locabb, Xetulul); `queue-120` (Cheval de Troie); `queue-121` (London Bus); `queue-122` (Quantum); `queue-123` (Vertigum); `queue-124` (La Diligence); `queue-242` (Der lustige Papagei).

Reports use `.oadb-agent/research-archive/wikipedia-installations/<key>-report.md`; unresolved backlogs use `.oadb-agent/research-notes/wikipedia-<key>.md`. The table below records whether these files exist. Completed does not mean coordinator-owned images are finished.

## Shared dependencies and interrupted supporting work

| Owner | Scope and resume condition |
| --- | --- |
| queue-117 | HUSS Rainbow family; record committed. |
| queue-118 | A.R.M. organization and Ali Baba family; records committed. |
| queue-120 | Zierer Flying Carpet family; record committed. |
| queue-121 | Zamperla Crazy Bus family and supported variants; records committed. |
| queue-122 | Fabbri organization and Aladdin's Ride family; records committed. |
| queue-285 | HUSS Condor family/generations/variants; quota failed before completion. Other Condor chats depend on this owner. |
| `/root/enumerate_flat_models_a` | Interrupted. Disk inventory still has 1,181 rows/33 models; agent reported about 1,234 raw/~1,208 deduplicated rows in memory. Recover final enumeration first, then six Ride Centerline relationships. No visible six-ride edits were present at pause. |
| `/root/enumerate_flat_models_b` | Quota failed. Owns combined queue and final-A reconciliation; explicit alias/quarantine corrections and additional named-model enumeration remain. |
| `/root/enumerate_coaster_models` | Quota failed during sequential Commons work. Coaster and flat-a reviews are complete; image processing remains. |

Flat-A's assigned Ride Centerline follow-ups: Tranan (`free-fly-50`), Crazy Bird (`el-loco-53`), El Loco Adventuredome (`el-loco-54`), Green Lantern (`el-loco-55`), Steel Hawg (`el-loco-57`), Timber Drop (`el-loco-58`). The Mumbo Jumbo chat already created `ride-centerline` and linked its designer role. Its report visually reviewed the company PDF: https://ridecenterline.com/wp-content/uploads/2016/10/RCLRideList-2016.pdf . Track and structure are marked for all six; Steel Hawg also has trains/vehicles. Read the report and table before applying. These are engineering credits, not manufacturer credits. The portfolio includes earlier personnel projects, so avoid attributing pre-company projects to the LLC. The image agent must wait for these attraction files to be released before editing image links.

Combined queue correction not yet guaranteed saved: queue-297 “Mid America Adventure” Condor appears to be the same installation as queue-258 Six Flags St. Louis. The enumerator opened https://en.wikipedia.org/wiki/Six_Flags_St._Louis, which redirects to Mid America Adventure and lists The Condor in 1988, matching the French row. Merge provenance into queue-258 and retain an explicit queue-297 alias record; do not create another chat. The enumerator was also quarantining explicit identity warnings (Perfect Storm/Top Spin Shenzhen date conflict, Parque Las Americas Skycoaster, generic Coney Island locations, unnamed fair units); verify what reached disk before continuing.

## Images and other known limits

Commons HTTP 429 returned after several successful imports. The image agent stopped binary downloads after a bounded retry; no endpoint cycling or bypass was attempted. Continue only when service access recovers. Preserve clear `blocked`, `notFound`, `conflicting` and `notInvestigated` distinctions.

One verified Tranan image was imported but is not yet linked or committed: image ID `402801a4-5847-468f-adeb-b874f1dfb171`, image JSON under `src/content/images/`, binary under `public/uploads/`. Re-read its provenance and verify the actual image, then link after Flat A releases Tranan. Hypersonic, Do-Dodonpa and Crazy Bird originals were visually reviewed in temporary files but not imported; temporary paths are not durable evidence assets. The image agent had not saved `image-review.json` when quota failed.

Successful image follow-ups already committed include Plopsaland, Knott's, Big Easy Balloons, Inside Out Emotional Whirlwind, Shima, PortAventura balloons, Walygator USA Balloons, Enchanted Kingdom entrance, and Furius Baco. Other earlier image work may already be in the original per-chat commits; inspect image IDs and reports before importing duplicates.

Earlier automatic approval review rejected three follow-up messages (accelerator-67/76/77) with `Bad Request`; the coordinator completed those precise changes locally. The last attempt to create the next Condor chat returned a non-JSON automatic-review response and yielded no chat ID; it was not treated as created. The recent chat listing confirmed creation only through queue-278 plus the already-created queue-285. No approval bypass was attempted.

Polercoaster assignments 60–63 have committed research-only outcomes where the schema requires a park ID or cannot represent an unbuilt proposal. Do not invent park records. Six unavailable coaster translations and other access limits remain documented in their inventories. Inventory coverage is not complete until remaining named-model candidates and quarantined leads are reconciled.

## Preserve main-checkout changes

The unrelated edits in `/Users/frederik/dev/oadb` predate this task: Efteling park-region records and shows. Modified: `efteling-carnaval-festivalplein`, `efteling-max-moritzplein`, `efteling-circus-anton-pieck`, `efteling-lichtpuntjes`, `efteling-ontdekkingsreizigers`, `efteling-ster-van-het-sprookjesbos`, `efteling-titatoverdisco`. Untracked park regions: `efteling-dwarrelplein`, `efteling-piranaplein`, `efteling-ruigrijkplein`, `efteling-spookslotplein-achterzijde`. Preserve these during the eventual merge.

## Detailed artifacts

All audit artifacts are in `.oadb-agent/research-archive/wikipedia-installations/`:

- `checkpoint-state.json`: complete per-chat snapshots, errors, summaries, prompts and ownership.
- `inventory.json`: authoritative dispatched-key/chat registry; commit state is separate from latest-turn state.
- `combined-queue.json`: stable queued IDs and model batches; subtract registry keys before dispatch.
- `flat-a-inventory.json`, `flat-b-inventory.json`, `coaster-inventory.json`: discovery evidence and translation coverage.
- `coaster-review.json`, `flat-a-review.json`: exact file manifests and review snapshots. Some hashes predate later fixes/images; re-read changed files instead of replaying snapshots.
- `uncommitted-files.json`: hashes of preserved partial content and image files at pause.
- `access-and-coverage.md`: access/reuse decisions.
- Per-installation reports and unresolved notes: facts, evidence, owned files, validation and blockers.

## Chat inventory

“Committed” means the installation's reviewed base result is committed; later image/dependency follow-ups can still remain. Chat IDs are the stable handles for `wait_threads` and `send_message_to_thread`. Report availability does not imply completion.

| Key | Installation | Latest turn / commit state | Report | Chat ID |
| --- | --- | --- | --- | --- |
| balloon-1 | Balloons — Storybook Land | Committed | Present | `01a1de0b-64a0-7871-85e6-47c36f5e3854` |
| balloon-2 | Balloon Race — Flambards | Committed | Present | `01a1de0c-e1c8-7f62-8a04-1db6e72825ab` |
| balloon-3 | Balloon Race — Flamingo Land | Committed | Present | `01a1de0c-eaaf-7911-a41d-1273eaaf73ac` |
| balloon-4 | Balloon Race — Idlewild and Soak Zone | Committed | Present | `01a1de0c-f455-7281-916b-1394477e15ab` |
| balloon-5 | Balloon Race — Kennywood | Committed | Present | `01a1de0c-fd34-7613-905f-b3e65eb68787` |
| balloon-6 | Balloon Race — Knott's Berry Farm | Committed | Present | `01a1de0e-501e-7243-8ab7-24b2f51e468d` |
| balloon-7 | Balloon Race — Mega Parc | Committed | Present | `01a1de0e-58c2-7fd0-a2bc-73117933a12b` |
| balloon-8 | Balloon Race — Santa's Village East Dundee | Committed | Present | `01a1de0e-62f3-7161-83f9-e97380b60289` |
| balloon-9 | Balloon Race — Six Flags New England | Committed | Present | `01a1de0e-6c1c-7981-b82a-6e75e07eb74d` |
| balloon-10 | Balloon Race — Waldameer | Committed | Present | `01a1de0f-b514-73a3-8af4-7c598d811cfa` |
| balloon-11 | Big Easy Balloons — Six Flags Great America | Committed | Present | `01a1de0f-bdf1-7621-a07b-5f80ef6132ea` |
| balloon-12 | Blowfish Balloon Race — Tokyo DisneySea | Committed | Present | `01a1de0f-c895-7271-9427-adfc4a265adb` |
| balloon-13 | Flik's Flyers / Inside Out Emotional Whirlwind — Disney California Adventure | Committed | Present | `01a1de0f-d4f0-7f50-b190-aa3f93d84b99` |
| balloon-14 | Flying Ace Balloon Race — Carowinds | Committed | Present | `01a1de0f-df62-7522-a8d6-3c84006b5e77` |
| balloon-15 | The Pirate's Flight — Geauga Lake | Committed | Present | `01a1de0f-e954-7fd3-b59c-f26ac6a52643` |
| balloon-16 | Samba Balloons — Victorian Gardens | Committed | Present | `01a1de0f-f351-7df0-b8f4-d099fda07e45` |
| balloon-17 | Samba Balloons — Flambards | Committed | Present | `01a1de11-ba39-7dd1-a2e2-4657309aa577` |
| balloon-18 | Up, Up, and Away — Enchanted Kingdom | Committed | Present | `01a1de11-c552-70d2-b31b-cf67369c04c4` |
| balloon-19 | Up, Up, and Away — Six Flags Over Georgia | Committed | Present | `01a1de11-d168-7fd0-9cd0-52966d3c9a73` |
| balloon-20 | Weather Balloons — Darien Lake | Committed | Present | `01a1de11-dc13-76c0-a13f-8a0de90ef6fb` |
| balloon-21 | Globos Amigos — Shima Spain Village | Committed | Present | `01a1de11-e79c-71c3-be66-62a627747ddb` |
| balloon-22 | Pallokarusselli — Linnanmäki | Committed | Present | `01a1de11-f2f4-7cb1-9926-e3051622cace` |
| balloon-23 | Globus — PortAventura | Committed | Present | `01a1de11-fe31-7700-9dea-e0a574676b41` |
| balloon-24 | Balloon Race — Plopsaland De Panne | Committed | Present | `01a1de13-3705-7120-abaa-8044778ca205` |
| balloon-25 | Balloon Race — Bobbejaanland | Committed | Present | `01a1de13-431e-7dd0-9586-d33873732264` |
| balloon-26 | Balloon Race — Knoebels | Committed | Present | `01a1de13-4d76-7ec1-a827-f6b4dbb74900` |
| balloon-27 | Bambalão — Terra Encantada | Committed | Present | `01a1de13-5874-7060-abe0-f48757cf399e` |
| balloon-28 | Hot Air Balloons — Six Flags Great Adventure | Committed | Present | `01a1de13-62cb-7060-bb75-d328aea9a435` |
| balloon-29 | Flug des Ikarus — Europa-Park | Committed | Present | `01a1de13-6d52-7f30-86ae-ef38c1a8f345` |
| balloon-30 | Mongolfiere — Mirabilandia | Committed | Present | `01a1de13-7c57-7482-9671-e6e290ae1c79` |
| balloon-31 | Montgolfières — Didi'Land | Committed | Present | `01a1de13-f3e0-7880-ae4d-6db1bfa183e4` |
| balloon-32 | Montgolfières — Nigloland | Committed | Present | `01a1de13-feab-7382-9305-02982fe012d4` |
| balloon-33 | Montgolfières — Walygator Parc | Committed | Present | `01a1de14-0cc0-7fa0-a584-d311c8742452` |
| balloon-34 | Samba Tower — Parc du Bocasse | Committed | Present | `01a1de14-181e-7c83-a405-b4570f111b83` |
| balloon-35 | Balloon ride (name to resolve) — Walibi Holland | Committed | Present | `01a1de14-24f8-72b2-9d43-14c8cb619424` |
| balloon-36 | Balloon ride (name to resolve) — Kidzcity | Committed | Present | `01a1de14-2f55-78c1-bb73-30beae5dd5a2` |
| booster-37 | Kieppi — Linnanmäki | Committed | Present | `01a1de16-1f50-7220-a97e-5d5b23d8ca25` |
| booster-38 | Ghost Rider / Booster — Löffelhardt / Rüdiger travelling unit | Committed | Present | `01a1de16-2b5b-76d2-9d6a-908dc36a586e` |
| booster-39 | Ecstasy / Booster — Wingender / Global Fun Carnival travelling unit | Committed | Present | `01a1de16-38d3-7783-b26f-12004fd891da` |
| sky-swat-40 | Slammer — Thorpe Park | Committed | Present | `01a1de16-5687-7c00-98de-aaa0efc4f3e8` |
| sky-swat-41 | SWAT — Six Flags AstroWorld | Committed | Present | `01a1de16-61ba-79d3-bbc4-ea6f33b0d025` |
| sky-swat-42 | Catapult — Six Flags New England | Committed | Present | `01a1de16-7085-7f52-a961-a3650e10f760` |
| topple-43 | El Volador — Bellewaerde | Committed | Present | `01a1de17-8bc3-7573-8975-3933bf845543` |
| topple-44 | Tang'Or — Walygator Parc | Committed | Present | `01a1de17-96bb-70f1-88d7-cc089a5c50bc` |
| topple-45 | Ørnen — Djurs Sommerland | Committed | Present | `01a1de17-a1d2-76c3-82ab-ebb6a4a9c8b9` |
| topple-46 | Timber Tower — Dollywood | Committed | Present | `01a1de17-ac5b-7b93-a5f0-092c08b85551` |
| topple-47 | Topple Tower — Marineland of Canada | Committed | Present | `01a1de17-ba2e-7af1-a66e-54da84cc6296` |
| topple-48 | Adventure Jungle — Mysterious Island | Committed | Present | `01a1de17-c673-74f2-b968-12c30243fc39` |
| topple-49 | Crazy Crane — Dragon Park Ha Long | Committed | Present | `01a1de17-d12f-7cd0-9484-5c4d8e6dd27d` |
| free-fly-50 | Tranan — Skara Sommarland | Committed | Present | `01a1de1b-05db-7792-a73c-39fd3527a154` |
| thrust-51 | Hypersonic XLC — Kings Dominion | Committed | Present | `01a1de1b-0eeb-7462-9630-0083a5696e69` |
| thrust-52 | Do-Dodonpa — Fuji-Q Highland | Committed | Present | `01a1de1b-19c7-7272-9a1b-2adaa5a7a6d6` |
| el-loco-53 | Crazy Bird — Happy Valley Tianjin | Committed | Present | `01a1de1b-2310-7f73-aa44-44fc6e446f74` |
| el-loco-54 | El Loco — Adventuredome | Committed | Present | `01a1de1b-2bcb-75f1-a44f-ad5964e5d41c` |
| el-loco-55 | Green Lantern Coaster — Warner Bros. Movie World | Committed | Present | `01a1de1b-3539-7911-8b05-f62cccbc2d58` |
| el-loco-56 | Mumbo Jumbo — Flamingo Land | Committed | Present | `01a1de1b-3e0a-7381-97d6-778473713287` |
| el-loco-57 | Steel Hawg — Indiana Beach | Committed | Present | `01a1de1b-487d-7230-859f-744c68e36ae8` |
| el-loco-58 | Timber Drop — Fraispertuis City | Committed | Present | `01a1de1b-5418-7191-a7c4-3e90fd2593a8` |
| el-loco-59 | Twist Coaster Robin — Yomiuriland | Committed | Present | `01a1de1b-5d7e-72b2-8a2c-abec392fd180` |
| poler-60 | Proposed Polercoaster — LakePoint Sporting Community | Committed | Present | `01a1de1b-66eb-7250-9e61-91cd5d8de311` |
| poler-61 | Skyscraper — Skyplex, Orlando | Committed | Present | `01a1de1b-76a6-7583-8f9c-53c079d424c8` |
| poler-62 | Proposed Polercoaster — Las Vegas Strip | Committed | Present | `01a1de1b-80fb-7f72-8a85-db99cbb01bb8` |
| poler-63 | Proposed Polercoaster — Atlantic City Boardwalk | Committed | Present | `01a1de1b-8fa7-71f1-a116-237f80a5ac08` |
| accelerator-64 | Desert Race — Heide Park | Committed | Present | `01a1de1f-e1f5-75f0-9ec6-c09ef3f37c58` |
| accelerator-65 | Formula Rossa — Ferrari World Abu Dhabi | Committed | Present | `01a1de1f-eb9c-7ae1-a73f-52f4e687df29` |
| accelerator-66 | Furius Baco — PortAventura Park | Committed | Present | `01a1de1f-f764-71e1-bf9d-59b09a78829f` |
| accelerator-67 | Matugani — Lost Island Theme Park | Committed | Present | `01a1de20-00cc-7833-947b-2766a35a5fd7` |
| accelerator-68 | Kingda Ka — Six Flags Great Adventure | Committed | Present | `01a1de20-0a4f-7542-9e1e-29d7d7f27af1` |
| accelerator-69 | Rita — Alton Towers | Committed | Present | `01a1de20-192a-7c53-ad4b-c79757a9a8cd` |
| accelerator-70 | ThunderVolt — Playland Vancouver | Committed | Present | `01a1de20-2310-7a72-99eb-4df5f47b0f6a` |
| accelerator-71 | Skycar — Mysterious Island | Committed | Present | `01a1de20-2d09-7ef3-a47a-3f452945c4da` |
| accelerator-72 | Speed Monster — TusenFryd | Committed | Present | `01a1de20-39e2-7061-ab71-d41390821009` |
| accelerator-73 | Stealth — Thorpe Park | Committed | Present | `01a1de20-466d-7da1-aeb1-ad1124f17642` |
| accelerator-74 | Storm Runner — Hersheypark | Committed | Present | `01a1de20-502c-7283-9fe1-4399dc7ef09c` |
| accelerator-75 | Superman Escape — Warner Bros. Movie World | Committed | Present | `01a1de20-59fd-7f43-94b4-72220d6a8088` |
| accelerator-76 | Top Thrill 2 — Cedar Point | Committed | Present | `01a1de20-633d-7ea2-9397-3574e0800176` |
| accelerator-77 | Xcelerator — Knott's Berry Farm | Committed | Present | `01a1de20-6dd8-7693-be23-297a789becc1` |
| accelerator-78 | Zaturn — Space World | Committed | Present | `01a1de20-77a6-7e81-85b3-0dd4722f9341` |
| accelerator-79 | Kanonen — Liseberg | Committed | Present | `01a1de20-8169-77e3-92c1-90199ca0c558` |
| accelerator-80 | Senzafiato — Miragica | Committed | Present | `01a1de20-91e1-7f82-8504-0abc3dbcb3be` |
| flat-a-81 | Bayern Kurve — Knoebels Amusement Resort | Committed | Present | `01a1de20-d0ed-7d20-bf79-b7a238b3e69a` |
| flat-a-82 | Bayern Kurve — Kennywood | Committed | Present | `01a1e0a3-7f6c-7700-b315-5fd18d06d3d4` |
| flat-a-83 | Berserker — California's Great America | Committed | Present | `01a1e0a3-8c34-7411-b895-0ff885038eea` |
| flat-a-84 | Bayern's Curve — Canada's Wonderland | Committed | Present | `01a1e0a3-9bc4-7b70-8408-5289a1aa6a98` |
| flat-a-85 | Bayern Kurve — Geauga Lake | Committed | Present | `01a1e0a3-aaa1-7092-849e-9e4949f40715` |
| flat-a-86 | Bayern Kurve — Six Flags New England | Committed | Present | `01a1e0a3-b8b9-7e81-82ff-dd8fd5d9c7b7` |
| flat-a-87 | Bayern Kurve — Kings Island | Committed | Present | `01a1e0a3-c61b-7a52-a722-d221f7733cc8` |
| flat-a-88 | Bayern Kurve — Fun Spot Amusement Park & Zoo | Committed | Present | `01a1e0a3-db12-7c11-b5ff-556bca34ea0c` |
| flat-a-89 | Bayern Kurve — Cedar Point | Committed | Present | `01a1e0a3-f1fd-7953-baa3-43e3a727143b` |
| flat-a-90 | Bayern Kurve — Rocky Glen Park | Committed | Present | `01a1e0a4-03e8-7870-9ed9-d26d51e3e155` |
| flat-a-91 | Bayern Kurve — Valleyfair | Committed | Present | `01a1e0a4-13ee-7a83-86dd-2f073068649b` |
| flat-a-92 | Bayern Kurve — Parque de la Ciudad | Committed | Present | `01a1e0a4-211a-7ab1-959f-c3f2434f5b18` |
| flat-a-93 | Concorde — Playcenter | Committed | Present | `01a1e0a4-2df1-7d63-bf38-1c159dcd76f2` |
| flat-a-94 | Cortina Jet — Tykkimäki | Committed | Present | `01a1e0a5-33e1-7800-9693-1ddf3450024f` |
| flat-a-95 | Flower Jet — Adventureland (New York) | Committed | Present | `01a1e0a5-433f-7a32-b42d-111f2b473649` |
| flat-a-96 | Grand Prix — Blackpool Pleasure Beach | Committed | Present | `01a1e0a5-5001-7ee0-b9c2-ac3f86452710` |
| flat-a-97 | Luv Machine — Funtown Splashtown USA | Committed | Present | `01a1e0a5-5c99-7582-8401-fc3329feab1b` |
| flat-a-98 | Mount Kilimanjaro — Kings Dominion | Committed | Present | `01a1e0a5-6aa8-7433-8306-e8e783417d57` |
| flat-a-99 | Olympic Bobs — Coney Island (Cincinnati) | Committed | Present | `01a1e0a5-7ea1-7630-a625-965d449f1bf5` |
| flat-a-100 | Pony Express — Bobbejaanland | Committed | Present | `01a1e0a5-9045-7932-aa2f-648e37a11f0e` |
| flat-a-101 | Sierra Twist — Six Flags Magic Mountain | Committed | Present | `01a1e0a5-9e81-7f10-ae57-9f02150875bc` |
| flat-a-102 | Skyline Express — Skyline Park | Committed | Present | `01a1e0a5-ade3-79e3-8996-409a2e34342d` |
| flat-a-103 | Swiss Bob (1974 unit) — Six Flags Great Adventure | Committed | Present | `01a1e0a5-bdf5-7233-9462-51ac79360088` |
| flat-a-104 | Swiss Bobsled (1980 replacement) — Six Flags Great Adventure | Committed | Present | `01a1e0a5-dc11-7f93-9f57-efda09f3e7f2` |
| flat-a-105 | The Wild Bull — Carowinds | Committed | Present | `01a1e0a5-eca9-7cc3-b078-6dbc74a4c8ba` |
| flat-a-106 | Wizard's Fury — Wonderland Sydney | Committed | Present | `01a1e0a7-e233-7ea2-adea-0cdcda1e1e02` |
| flat-a-107 | Yukon Yahoo — Six Flags Great America | Committed | Present | `01a1e0a7-f357-7bc3-8242-3b947f478af0` |
| flat-a-108 | Freddie the Fish — Arnolds Park | Committed | Present | `01a1e0a8-0397-7aa2-a9c8-a6bbc33b2aea` |
| flat-a-109 | Bulgy the Whale — Beverly Park | Committed | Present | `01a1e0a8-1827-7603-a190-177f22c84958` |
| flat-a-110 | Whales — DelGrosso's Amusement Park | Committed | Present | `01a1e0a8-2d23-7ab3-9cda-5edfb1a02ebb` |
| flat-a-111 | Bulgy the Goldfish — Gilroy Gardens | Committed | Present | `01a1e0a8-436c-70e1-838a-adee9c4c794c` |
| flat-a-112 | Dancer's Fish / Salmon Run — Holiday World & Splashin' Safari | Committed | Present | `01a1e0a8-54d9-7360-a2ec-b936e1b1a7f6` |
| flat-a-113 | Bulgy the Whale — Lagoon | Committed | Present | `01a1e0a8-66f5-7851-8d7a-8c4a08628e26` |
| flat-a-114 | Bulgy the Whale — Santa Cruz Beach Boardwalk | Committed | Present | `01a1e0a8-7723-7fb1-859f-a7bd7f3060dc` |
| flat-a-115 | Bulgy the Whale — Tinkertown | Committed | Present | `01a1e0a8-8708-7640-b947-09eb3cc64496` |
| flat-a-116 | Guppies — Wyandot Lake | Committed | Present | `01a1e0a9-0ab4-7320-9c4b-7aa3ffd56c0c` |
| queue-117 | Jambore — Cavallino Matto | Committed | Present | `01a1e0b0-02a4-7e32-bf35-2e2e1ac168ab` |
| queue-118 | Ali Baba — Waldameer Park | Committed | Present | `01a1e0b0-0d88-71f0-9cc8-3c4b80ae8fbd` |
| queue-119 | Balsa Locabb — Xetulul | Committed | Present | `01a1e0b0-17bd-7543-a407-26b1e45ac8bb` |
| queue-120 | Cheval de Troie / Le Tapis Volant — Parc Astérix | Committed | Present | `01a1e0b0-2869-7a02-9eff-72ef7eaab6c0` |
| queue-121 | London Bus — Europa-Park | Committed | Present | `01a1e0b0-32a2-7f80-97ee-7d0b21730533` |
| queue-122 | Quantum — Thorpe Park | Committed | Present | `01a1e0b0-4710-7af2-903a-5d541388dc8b` |
| queue-123 | Vertigum — Terra Mítica | Committed | Present | `01a1e0b0-5969-7c10-b8ea-e1a6e79ec387` |
| queue-124 | La diligence — Parc Bagatelle | Committed | Present | `01a1e0b0-77e3-72d3-b5b2-70b5807de45c` |
| queue-241 | Crazy Bus — Energylandia | Failed / partial work | Present | `01a1e0b1-44dd-79a0-938f-a29d3c156d82` |
| queue-242 | Der lustige Papagei — Phantasialand | Committed | Present | `01a1e0b1-5254-7d23-aa7e-229d47dcd75a` |
| queue-243 | Dream Catcher / Zwunka — Attractiepark Slagharen | Failed / partial work | Missing | `01a1e0b1-5ee5-7e21-89a6-6d020ca7c62f` |
| queue-244 | Fliegender Teppich — Tekiřdag Park | Failed / partial work | Missing | `01a1e0b1-6b59-70f2-9d98-54e09bb1c8f3` |
| queue-245 | Flygande Mattan — Gröna Lund | Failed / partial work | Present | `01a1e0b1-7636-7980-b139-903596d074c2` |
| queue-246 | Gekke Koets — Bellewaerde | Failed / partial work | Missing | `01a1e0b1-81ad-75b2-b937-f7acb98b9a7e` |
| queue-247 | Het Vliegende Tapijt — Meli Park | Failed / partial work | Missing | `01a1e0b1-941f-7983-a08f-6614869fc1a6` |
| queue-248 | Le Tapis Volante — Walibi Belgium | Failed / partial work | Present | `01a1e0b1-9f38-72b1-92bb-7ce415d69b56` |
| queue-249 | Monsunen — Tivoli Gardens | Failed / partial work | Present | `01a1e0b1-aa34-7ca2-bf5c-480dfe3e1068` |
| queue-250 | Vliegende Bus — Julianatoren | Failed / partial work | Present | `01a1e0b1-b751-7cc3-a90c-a51b407a57a5` |
| queue-285 | Fatamorgana — Tivoli Gardens | Failed / partial work | Missing | `01a1e0b2-cac1-78c3-9655-b574feb8ca13` |
| queue-251 | Condor — Pleasure Island Family Theme Park | Failed / partial work | Missing | `01a1e0b2-e23d-7002-9222-aeabd2bcba74` |
| queue-252 | Hökfärden — Liseberg | Failed / partial work | Missing | `01a1e0b2-eddc-73e2-a213-a85c72f5769b` |
| queue-253 | Condor — Bobbejaanland | Failed / partial work | Missing | `01a1e0b2-f958-7693-a79a-111f512203a1` |
| queue-254 | Condor — Phantasialand | Failed / partial work | Missing | `01a1e0b3-09ab-7140-92e8-80216adda95b` |
| queue-255 | Taifun — Tykkimäki | Failed / partial work | Missing | `01a1e0b3-1c85-7973-b57b-639ea8a12bb8` |
| queue-256 | Condor — Morey's Piers | Failed / partial work | Missing | `01a1e0b3-3523-7b70-aeed-f7e43ca2c512` |
| queue-257 | Condor — Six Flags Magic Mountain | Failed / partial work | Missing | `01a1e0b3-4996-7fb2-abc0-8578125d0e77` |
| queue-258 | Condor — Six Flags St. Louis | Failed / partial work | Missing | `01a1e0b3-562e-76b2-b5e7-44761c9f0a3a` |
| queue-259 | Ikarus — Gardaland | Failed / partial work | Missing | `01a1e0b3-6f8c-7b61-8079-68741a80f6ad` |
| queue-260 | Rotor — Parque de Atracciones de Madrid | Failed / partial work | Missing | `01a1e0b3-7baa-7f71-9cf7-54bc8800740e` |
| queue-261 | Sky Hawk — Marineland | Failed / partial work | Missing | `01a1e0b3-887b-7731-8daa-7cc58af9b0f9` |
| queue-262 | The Condor — Great Escape | Failed / partial work | Missing | `01a1e0b3-bc0f-7850-b50c-c994b878b598` |
| queue-263 | Condor — La Ronde | Failed / partial work | Missing | `01a1e0b3-d653-78f0-be94-9faeb41c99cc` |
| queue-264 | Condor — Six Flags AstroWorld | Failed / partial work | Missing | `01a1e0b3-e446-7063-a299-3da37bd790e9` |
| queue-265 | Condor — Six Flags Great America | Failed / partial work | Missing | `01a1e0b3-ef09-7d30-ab1d-c7c8f13f38c1` |
| queue-266 | Condor — Six Flags Great Adventure | Failed / partial work | Missing | `01a1e0b3-fa73-71b0-a5d3-f93272ad4582` |
| queue-267 | Bounty Tower — Holiday Park | Failed / partial work | Missing | `01a1e0b4-0562-7ae2-9fec-4a758b6c6a2c` |
| queue-268 | Ikarus — Freizeit-Land Geiselwind | Failed / partial work | Missing | `01a1e0b4-190f-7bb2-800e-08ef1cf0b870` |
| queue-269 | Condor — Dream Park | Failed / partial work | Missing | `01a1e0b4-29bc-75d1-994c-d4c47879b9fd` |
| queue-270 | Senga — Serengeti Park | Failed / partial work | Missing | `01a1e0b4-41a5-75e3-88d8-9f99624a2e55` |
| queue-271 | The Eagle — Attractiepark Slagharen | Failed / partial work | Missing | `01a1e0b4-540d-7431-9f0f-d4984a7d1c22` |
| queue-272 | Ikarus — Vidámpark | Failed / partial work | Missing | `01a1e0b4-60ed-7290-aeaf-1a261742ff76` |
| queue-273 | Drachenflug — Abenteuer Park Oberhausen | Failed / partial work | Missing | `01a1e0b4-7093-7dd2-9371-03b8c7583f68` |
| queue-274 | Lossepladsen — BonBon-Land | Failed / partial work | Missing | `01a1e0b4-b46c-7610-900b-67e5d980abf0` |
| queue-275 | Drachenflug — Belantis | Failed / partial work | Missing | `01a1e0b4-c964-7451-b735-51003ccab2a5` |
| queue-276 | Le Condor — Luna Park Fréjus | Failed / partial work | Missing | `01a1e0b4-e44a-7f23-9426-64d0ff12be1c` |
| queue-277 | Condor — Europark Idroscola | Failed / partial work | Missing | `01a1e0b4-f43b-7162-9ff2-127fb1620d04` |
| queue-278 | Sky Twister — Skyline Park | Failed / partial work | Missing | `01a1e0b5-151a-7410-8361-500545ef57c6` |
