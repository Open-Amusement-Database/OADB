# OADB Park Desk

From the OADB checkout, run:

```sh
pnpm research:desk
```

Open [Park Desk](http://127.0.0.1:4317). The server uses Python 3.9+ and Git on macOS or Linux. It binds to loopback and accepts browser actions from its own origin. Use `pnpm research:desk --port 0` to choose a free port. The research checkout needs the repository dependencies and a local Git identity for worker commits.

## Plan and run

1. Open the checkout you want to research. Enter an instruction such as “Review every existing park in Georgia, then Tennessee.” Select the provider and **Preview queue**. A free-form preview uses a planning session in a temporary directory with a copy of the park inventory, including drafts. It can use provider quota. Historical TSV previews work offline.
2. Review the ordered names, IDs and count. **Save this run** freezes the preview and creates a queue worktree from the current commit. **Start research** dispatches as many parks as **Workers**. Each park gets an ACP session, the original instruction, its starting ID, the skill path, relevant backlog paths and the saved run index. A single worker commits on the queue branch. Parallel workers commit in their own worktrees and the desk integrates their results into that branch. If workers stop early, including when provider quota runs out, each assigned park stays in the checkpoint. **Resume research** continues those parks with whatever worker count is selected then. When two parks edit the same file, research continues and a resolution pass keeps both sides.
3. **Pause after this park** lets the current assignment finish. Closing the tab leaves the server running. To switch providers, wait for the paused state, choose a provider, check its connection, and select an advertised model. Select a permission mode when the provider advertises one. Grok Build’s Ask, Agent, and Plan values are agent modes, so that control is omitted. **Resume research** starts from the first unfinished row. A new server starts idle. Select the checkout and saved run to reconcile it.
4. Use **Export handoff** on a paused run. The GUI gives the path to a ZIP in `.oadb-agent/handoffs/`. Extract it outside the receiving checkout and follow its `HANDOFF.txt`. It contains the Git tip, shared prerequisite, fetch and branch instructions. Move ownership to the receiving checkout before resuming there.

**Saved runs** shows how many queue entries have a recorded receipt, including deferred parks. Opening a run reconciles the checkpoint with Git. **Remove** hides a finished run from this checkout’s list and keeps all research files. To restore it, delete only the `.hidden` marker in `.oadb-agent/park-runs/<run-id>/`.

While a park is in flight, **Park research checklist** shows the worker’s current roster, other identified work, and the number of listed items reviewed. Above that list, the desk shows the question the worker is trying to answer, and how long ago that question was stated. The worker overwrites `status.txt` in the run folder with that one sentence whenever the question changes. A stated thought or the in-progress checklist item fills the same line when the file is older or missing. Commands and file paths stay in Research tools & capabilities. The status file stays out of the commit. Park Desk seeds identity, status and disposition before the worker begins. The open page polls every second and checks immediately when you return to the tab. The sync time shows when the browser last received the checklist. Items change when the worker saves its ledger. The total grows or shrinks as the worker reconciles the scope. A blocked item can carry its reason. The worker updates the checklist in the park’s Markdown ledger, so reopening an interrupted assignment restores the same list. Older ledgers remain valid. Queue completion still requires the verified commit and receipt.

### Background image searches

The first full-audit checklist sync starts a read-only image search alongside the park worker. Deferred parks skip it. The desk checks the park and looks for missing images on attractions, shows, events, park regions, shops, restaurants and embedded water parks. It checks for newly created files throughout the assignment. A name mentioned only in notes still needs a manual search.

The desk first looks for Commons files linked from the subject’s Wikidata item. If the subject has no item or no usable file claim, it searches Commons by name with the park name for context. All queues in this desk share one request slot. Up to five leads per subject are saved in the assigned worktree under `.oadb-agent/park-runs/<run-id>/commons/<park-id>/<collection>/<id>.json`. These local files stay out of Git and handoffs. Successful queries can be reused on resume.

Searches stop at a rate limit, after three consecutive errors, or when the assignment ends. They never hold up completion. The park worker checks missing leads directly and remains responsible for visual review, dates, placement, licensing, reuse and any authorized import. No additional AI session is opened.

### Hand difficult parks to a second Codex model

Select **Codex**, click **Check connection**, then choose a specific **Model** and a different **Escalation model**. For example, start with 6.2 Sol and select 6.3 Astra for escalation. Leave escalation **Off** to use a single model. The selection applies to each worker in this queue.

The worker can request one handoff per park when evidence is hard to reconcile, such as a disputed transfer or overlapping resort inventories. Roster size alone is insufficient. The worker saves its evidence and remaining decision in the ledger, runs `pnpm research:escalate --reason "…"` and ends its turn without committing. On older branches missing that command, the desk supplies its own Python command.

Park Desk records the request, checks the Codex quota and opens a fresh session in the same worktree. The new session receives the reason and continues from the checklist, ledger and partial edits. Only the usual verified result advances the queue. Other workers continue independently and the next park starts with the main model.

Expand **Escalation requests** in **Queue progress** for the park, reason, requested models and time. A request can appear before quota permits the handoff. On resume, an escalated park uses the selected escalation model, or the main model if you turn escalation off. Its original request stays in the history.

### Progress and completion

Run commands in the assigned worktree. The branch and the local copy of the queue checkpoint select one park. New assignments require clean worktrees. A resumed assignment keeps its edits. Keep the Markdown checklist and record research decisions under `## Findings`. When resuming an old partial ledger, retain its evidence and add the current checklist identifiers and Findings heading.

```sh
pnpm research:progress active identity
pnpm research:progress reviewed identity status disposition
pnpm research:progress sync
pnpm research:progress reviewed park roster
pnpm research:progress blocked example-ride --reason "The manufacturer's archive is offline"
pnpm research:progress reviewed images publication backlog
pnpm research:finish
```

Sync after the deferral decision and again when the roster changes. It adds current, former and relocated attraction IDs without marking them reviewed. Use `queued` to reopen an item. Explain a blocked detail in the ledger. Leave the assignment unfinished when an essential check is blocked. Record unchanged findings, exclusions, publication decisions and image review explicitly. Use record sources for applied facts and the shared Markdown notes for remaining leads.

Use `pnpm research:finish --defer historical` or `--defer waterparks` after the first three checks for a deferral. Record the source URL and remaining work and keep the park draft. For a confirmed merge, repeat `--merge parks/retired-id parks/retained-id` for each pair, using the actual collection and immutable IDs.

The finish command accepts changes under content collections, uploaded images, Markdown research notes and the unmatched-ride backlog, plus this assignment's ledger and result. It checks the assignment base and merge or deferral evidence, runs `pnpm check` for content or asset changes, appends a compact summary and verifies the staged diff. It makes one local commit. The coordinator verifies the commit before advancing. Fix any reported failure and retry in the same worktree. If the branch already advanced, reopen the run for reconciliation.

Run `pnpm --silent research:report <receipt-commit>` for the detailed Markdown inventory, transfers, record and publication changes, image credits, changed notes and added source URLs. It reads Git objects at the receipt and its parent, so later edits do not affect the results. The output describes the data at that commit. The ledger records what the worker reviewed.

Shared notes, ledgers and results travel through Git. State, status, manifests, caches, imported copies and worktree links remain local. Existing queue branches retain their original code until updated. At a paused park boundary with no claims, merge the updated main branch into the queue worktree before using commands added since that queue was created.

### Run multiple queues

Select **New run** while a queue is researching, or choose another saved run. Select its provider, worker count, permission settings and quota cutoffs, then start it. The sidebar lists the instruction, provider, progress and any outstanding permission request for each running queue. Select a queue to see its checklist, answer a request, pause it or merge its commits. Switching queues leaves the others running. All browser tabs connected to one server share the current selection.

**Workers** applies to each queue separately. Two queues with three workers each can research six parks at once. Queues using the same provider account draw from the same quota. Choose distinct scopes to avoid duplicate work. Overlapping edits in separate queues may need manual resolution when merging.

Pause all queues before changing the workspace. Stopping the server asks every active queue to pause after its current parks. You can still select a running queue and answer permission requests during shutdown.

### Merge results into main

Each saved queue has a branch `codex/park-desk/<run-id>` checked out at `.oadb-agent/queues/<run-id>/`. You can edit, commit, switch branches and pull in your original checkout while research runs. The queue stays on its own history. Keep its worktree and branch in place, including after closing the desk.

1. Check out `main` in the workspace and finish any Git operation there. Commit or unstage staged changes. The queue’s starting commit must already be in the history of `main`.
2. Click **Merge into main** during research, while paused or after completion. The desk captures the current queue commit, checks for conflicts with `git merge-tree --write-tree` and merges that commit into local `main`. It never pushes. The desk reports the commit it included. Only one merge into `main` can run at a time. Uncommitted work and parallel results still waiting for integration stay out of this merge.
3. Repeat whenever you want newer results. Conflicts appear in the run header and research continues. To resolve a conflict yourself, merge the displayed branch into `main` manually. Pause research before changing the queue worktree itself.

Older runs get a worktree on first resume. For an interrupted single worker, the desk checks that its base is still in the checkout’s history and that there are no pending changes under `src` or `.oadb-agent` beyond this assignment’s untracked ledger and result. It copies the partial ledger and result into the new worktree, preserves the originals with a `.before-queue` suffix and starts a fresh provider session in the new directory. Older parallel workers keep their existing worktrees.

### Deferred parks

Each assignment starts by checking the park’s operating status and the operator’s description of the venue. Confirmed permanent closures go into **Historical parks**. Venues marketed primarily as water parks go into **Primarily water parks**, including venues with some dry rides. Permanent closure takes precedence when both apply. Seasonal closures and a water area at a broader amusement park are insufficient on their own.

The worker saves its evidence in the park ledger and keeps the park record in draft. A verified deferral advances the active queue. Both backlogs appear under **Queue progress** in the original park order and travel with the saved run and exported handoff. Earlier completed audits retain their recorded outcome.

### Providers

| Provider | Local connection | Quota cutoff |
| --- | --- | --- |
| Codex | `codex-acp` on PATH, with an `npx` fallback using `@agentclientprotocol/codex-acp@2.14.0` and `@openai/codex@0.177.1`. Sign in with `codex login`. The quota reader needs `codex` on PATH. | Signed-in Codex seven-day account window |
| Google Antigravity | Install the CLI, sign in with `agy acp --login`, then connect with `agy acp`. | Separate weekly and five-hour cutoffs for each model group reported by `agy -p "/usage"` |
| Grok Build | The unified CLI (`grok` 2.x). Sign in with `grok`, then Park Desk opens `grok --no-auto-update agent stdio`. **Always allow** launches `grok agent --always-approve stdio` and sends `_meta.yoloMode` on session creation and resume. [Grok Build ACP documentation](https://docs.grok.com/build/cli/headless-scripting) | Included pool from `_x.ai/billing` (`creditUsagePercent`, weekly or monthly) |
| Cursor | Legacy Cursor CLI: a local `cursor-agent` or `agent` with an advertised `acp` subcommand. The merged client is Grok Build. | Unavailable |

**Check connection** creates a session and reads its advertised options. By default, the browser prompts you for ACP permissions. Enable **Always allow** to let Park Desk approve tool requests for any provider during planning, research and conflict resolution, even when the browser is closed. This includes commands and file changes. The setting is saved with the run. Park Desk chooses a one-time grant for each request when available, otherwise a persistent grant. If the provider offers no ACP allow option, the request stays in the browser for review. Provider restrictions still apply.

The capabilities panel counts recognized command patterns across workers in the current queue. Each matching tool call counts once per category, even when the provider streams updates. Categories can overlap. Providers can omit details and retries can add calls. These counts measure observed usage, not successful runs or tokens saved. Only labels and totals are saved to the local `tool-usage.json`, outside the commit and handoff.

The capabilities panel shows advertised commands, the worker’s research-tool report and observed tool calls. Research follows the checkout’s OADB skill. Tool availability depends on each CLI’s configuration and sign-in. [ACP session options](https://agentclientprotocol.com/protocol/v1/session-config-options) · [Codex adapter](https://github.com/agentclientprotocol/codex-acp) · [Antigravity ACP](https://antigravity.google/docs/cli/acp)

To use **6.3 Astra**, select **Codex**, click **Check connection**, then choose **6.3 Astra** under **Model**. If it is missing, check whether a local `codex-acp` or `CODEX_PATH` is overriding the fallback. The model list comes from the signed-in Codex session.

The Codex quota reader calls `account/rateLimits/read` over `codex app-server --stdio`. It identifies the account window with `windowDurationMins == 10080` and displays `100 - usedPercent`, the observation time and reset time. It checks at dispatch boundaries, including resume and the boundary after a verified commit. Exactly 50% passes a 50% cutoff. An unreadable enabled cutoff or a reading below the cutoff pauses dispatch. Retry reads the quota again. **Continue without cutoff** turns off that run’s Codex cutoff. A blank field also disables it.

Grok Build uses the same cutoff field for its included pool. **Check connection** opens a short ACP process and calls `_x.ai/billing`. Remaining usage is `100 - creditUsagePercent`. The reset time is the current period’s end. A legacy response without that percentage uses `used / monthlyLimit`. The period label is Weekly or Monthly when the response says so. The cutoff is checked at the same dispatch boundaries as Codex. **Continue without cutoff** clears that run’s Grok Build cutoff.

Antigravity reports remaining percentages for Gemini and for Claude/GPT. **Check connection** shows each window and its reset time when supplied. Each enabled cutoff applies to the run, so set cutoffs for the model groups you want to protect. Park Desk reads usage at connection and dispatch boundaries. A missing configured window or unreadable report pauses dispatch when a cutoff is enabled.

Leave a model group's five-hour cutoff blank or set it to zero to allow automatic resume. When Antigravity stops a worker and usage confirms that group's five-hour quota is exhausted, Park Desk shows the reset time and keeps the assignments. At the reset it checks usage and all configured cutoffs again before resuming. A positive five-hour cutoff, exhausted weekly quota or missing reset time leaves the queue paused for manual review.

Keep the server running during the wait. You can close the browser or work on another queue. Choose **Cancel auto-resume** to stay paused or switch models. Stopping the server also cancels the timer. **Resume research** continues the saved assignments.

Signing in again leaves the quota unchanged. Each new `agy acp` process [reuses your cached sign-in](https://antigravity.google/docs/cli/acp/). If Antigravity requests authentication, check `agy login --status` and sign in with `agy acp --login` if needed.

### Historical imports

**Historical US runs · November 2026** imports the national starting order, receipts and dispositions from both local research-run folders. The suggested instruction describes continuation of the audit. You can replace it with the original operator wording. The importer verifies each ledger and reachable commit, deduplicates the 17 overlapping Florida rows by stable ID, and cross-checks the remaining order against `national-remaining.tsv`. The recorded start is `ad1e7238` and the equivalent reachable start is `d088323e`.

For **Import TSV files**, enter repository-relative paths, one receipt or outcome TSV per line. The queue requires `park_id` and `name_at_start`, with optional `state` and `country`. Receipt files use `park_id` or `starting_id` and `commit`. Headerless ID/commit/optional-quota receipts are also accepted. The optional `ledger` column is relative to its TSV, defaulting to `<park_id>.md`. Outcome files can provide `retained_id`. A missing ledger or commit blocks import. When a receipt predates a rebase, the importer requires the original Git object and a unique reachable commit with the same subject and identical changed paths, modes and blob IDs. The saved import carries the verified full hashes to the next checkout.

## Portable run format, version 1

The workspace holds the manifest, checkpoint and imported ledgers under `.oadb-agent/park-runs/<run-id>/`. Workers receive copies of the manifest and checkpoint. Native ledgers and results use the same relative directory in the queue worktree and reach the workspace when you merge. All JSON is UTF-8, indented and newline terminated.

| File | Contents and ownership |
| --- | --- |
| `run.json` | Immutable manifest with `version`, `id`, creation time, original `prompt`, `startRevision` and ordered `rows` of stable IDs and starting names. Imported runs can include a recorded pre-rebase start and an `imported` receipt index. |
| `state.json` | Coordinator checkpoint, atomically replaced. Holds the queue’s original branch point (`queueBase`), provider settings, quota reading/cutoff, blocker, `workers`, in-flight `claims` (each with its parent commit, and a worktree when the park was checked out separately), and `receipts` mapping each completed starting ID to a verified full commit hash. `claim` mirrors the first in-flight assignment. |
| `ledgers/<assigned-id>.md` | Worker’s committed park report covering scope, evidence, operating status, inventories, relocations, publication, draft holds, unresolved leads, merges and checks. |
| `results/<assigned-id>.json` | Worker’s committed receipt evidence with `parkId`, `base`, `complete: true` and `merges`. Each merge gives retired and retained `collection/id` values. Deferred results add `backlog` (`historical` or `waterparks`), have an empty merge list and require a committed draft park record. |
| `imported/<starting-id>.md` | Copied historical ledger. The manifest records its digest, verified commit, recorded commit, retained ID and original ledger path. |

The worker commits its ledger and result together with any verified changes. A no-change audit makes a ledger-only content review commit. On open and resume, the coordinator reads Git’s reachable results, verifies their parent, ledger and merge records, and rebuilds receipts. A confirmed starting-park pair can share one commit and resolve two rows. New relocation destinations never extend the denominator.

If Git contains both the original and rebased copies of a completion, the checkpointed commit takes precedence only when the subjects and every changed path, mode and blob match. Different changes still require review. For a worker replayed onto an updated checkout, the claim temporarily records the exact `replayCommit` before integration so a restart can recognize the result with its original assignment base.

If a worker stops before committing, its saved claim identifies the park, the assignment base, the worktree when it has one, and, for a provider that can load sessions, the ACP session id. Resume loads that session and continues the conversation. A missing or unloadable id starts a fresh session on the same partial files. The id is local to that provider on this machine. Several interrupted parks stay claimed together, so a later run can resume them with a different worker count. A fresh worker inspects its partial work at the same Git base. A single worker pauses for inspection if the queue branch moved without a verifiable result. A worktree park keeps its own base and is merged when its result commit is ready. After a crash following the commit, reopening recovers the receipt without redispatching the park. After a rebase, Park Desk matches a previously verified native receipt to a unique reachable commit with the same subject and identical changed paths, file modes and before/after blobs. It verifies the ledger, result and dispositions before replacing the receipt hashes together in the checkpoint. The committed result retains its original assignment base. Keep the checkpoint with a rebased run for reopening or handoff. Missing evidence and replays with conflict edits require review before resume. A per-queue OS lock prevents two processes from running the same queue. A separate workspace lock serializes queue creation and merges into `main`. Separate machines transfer ownership by pausing and exporting at a park boundary.

The exported `RESUME.md` reports the stopping point, next park, Git tip and linked park ledgers. The handoff includes the manifest, checkpoint, imported ledgers, matching Markdown research notes and any Git history needed beyond the shared origin ancestor. New native ledgers and results travel in Git. When no shared origin reference exists, the bundle includes the full history reachable from the queue branch. Provider credentials, session transcripts and CLI home directories are outside the export file list.

## Acceptance checks

```sh
python3 -B -m unittest discover -s scripts/park-desk -v
```

To include the historical import, set `OADB_HISTORICAL_CHECKOUT` to a disposable OADB checkout containing both historical run folders and the original Git objects. The synthetic cases create their own repositories, launch the HTTP service, communicate over real ACP stdio with fixture peers and verify Git history on disk.

| Demonstration | Observed result |
| --- | --- |
| Historical US import through the browser | 151 / 412 (36.7%), 261 remaining, Lake Winnepesaukah in Georgia (`q6478516`) next. |
| Free-form preview with live Codex | “Review every existing park in Georgia, then Tennessee” produced 6 Georgia and 6 Tennessee rows, including 11 drafts, matching the checkout inventory. |
| Live Codex on a synthetic two-park roster | Negotiated 8 models and 4 modes, read the signed-in weekly quota, committed the first park’s ledger and result with no park-content changes, then paused. A fresh server reopened at park two. An Antigravity ACP test peer completed it once. |
| Interruption and handoff | Killed the coordinator after Git commit and before its receipt write. Two opens credited the park once. A Cursor ACP test peer advanced the next park. An independent test restored an exported bundle to a new checkout and continued there. |
| Cutoff boundaries | 50% admitted the first park. A post-commit 49% saved the receipt and paused with park two next. A failed quota read preserved two starting rows resolved by one merge commit. Explicitly disabling the cutoff resumed at the third row. |

Antigravity and legacy Cursor worker turns used test peers. A subsequent live connection with Antigravity CLI 1.5.23 opened a session and advertised eight models. The Grok Build connection test uses a fixture peer for its stdio command. The Codex worker and account-quota probe used the local signed-in installation. All research acceptance work used disposable checkouts and synthetic park content.

