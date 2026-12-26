"""One workspace can run several queues, each with its own workers and provider."""

import json
import queue
import re
import shlex
import shutil
import subprocess
import tempfile
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path

from handoff import export
from image_search import image_search
from progress import escalation_path, start_ledger
from providers import AuthenticationRequired, HINT, antigravity_usage, codex_quota, connect, grok_quota
from runs import (
    CONTINUATION,
    RUNS,
    SKILL,
    US,
    Run,
    checkout,
    claims_of,
    create,
    exclusive,
    git,
    imported,
    inventory,
    now,
    save,
    sha,
    stable,
    store_claims,
    tsv,
)


def tool_counts(run):
    if run:
        try:
            counts = json.loads((run.folder / "tool-usage.json").read_text())
            if isinstance(counts, dict) and all(type(n) is int for n in counts.values()):
                return counts
        except (OSError, ValueError):
            pass
    return {}


def status_note(run, park_id=None, root=None):
    """The worker's current question and when it was written, or empty strings."""
    root = root or run.tree
    folder = root / run.folder.relative_to(run.root)
    path = folder / "status" / f"{park_id}.txt" if park_id else folder / "status.txt"
    try:
        line = path.read_text(encoding="utf-8", errors="replace")
        stamp = path.stat().st_mtime
    except OSError:
        return "", ""
    lines = line.strip().splitlines()
    if not lines:
        return "", ""
    text = " ".join(lines[0].split())[:240]
    at = datetime.fromtimestamp(stamp, timezone.utc).isoformat(timespec="seconds")
    return text, at


def checklist_question(run, key=None, root=None):
    """Label of the checklist item the worker has marked in progress."""
    if not key:
        claim = run.state.get("claim") or {}
        key = claim.get("id")
    if not key:
        return ""
    for items in run.checklist(key, root).values():
        for item in items:
            if item["status"] == "In progress":
                return item["label"]
    return ""


def quota_settings(state, data):
    provider = data.get("provider")
    if provider == "Antigravity":
        limits = data.get("antigravityCutoffs", state.get("antigravityCutoffs", {}))
        if not isinstance(limits, dict):
            raise ValueError("Expected Antigravity cutoffs by quota window.")
    elif provider == "Codex":
        cutoff = data.get("cutoff")
        limits = {} if cutoff is None else {"Weekly": cutoff}
    elif provider == "Grok Build":
        cutoff = data.get("cutoff")
        if cutoff is not None and (type(cutoff) not in (int, float) or not 0 <= cutoff <= 100):
            raise ValueError("Quota cutoffs must be between 0 and 100.")
        state["grokCutoff"] = cutoff
        return {}
    else:
        return {}
    if any(type(v) not in (int, float) or not 0 <= v <= 100 for v in limits.values()):
        raise ValueError("Quota cutoffs must be between 0 and 100.")
    if provider == "Antigravity":
        state["antigravityCutoffs"] = limits
    else:
        state["codexWeeklyCutoff"] = cutoff
    return limits


QUOTA_REACHED = re.compile(r"\bquota (?:reached|exceeded|exhausted)\b", re.I)


def five_hour_reset(windows, cutoffs, warning, model):
    """Only wait for a confirmed five-hour limit in the affected model group."""
    warning = warning.lower()
    model = (model or "").lower()
    if "weekly" in warning:
        return None
    if "third-party quota" in warning:
        group = "Claude and GPT models"
    elif "individual quota" in warning or model.startswith("gemini"):
        group = "Gemini Models"
    elif model.startswith(("claude", "gpt")):
        group = "Claude and GPT models"
    else:
        return None
    key = group + " · Five-hour"
    window = windows.get(key, {})
    if cutoffs.get(key) or window.get("remaining") != 0 or not window.get("resetsAt"):
        return None
    if windows.get(group + " · Weekly", {}).get("remaining") == 0:
        return None
    deadline = datetime.fromisoformat(window["resetsAt"].replace("Z", "+00:00"))
    if 0 < (deadline - datetime.now(timezone.utc)).total_seconds() <= 5 * 3600:
        return group, deadline
    return None


def unfinished_park(reply):
    # Keep provider prose with the failed worker, out of the portable checkpoint.
    detail = reply[-600:] or "The provider returned without a committed receipt."
    return ValueError(f"Park unfinished. Inspect the ledger, partial edits and available research tools. {detail}")


def require_clean_assignment(root):
    if git(root, "status", "--porcelain", "--untracked-files=all"):
        raise ValueError(f"Review existing changes in {root} before starting a new park.")


def escalation_model(data):
    target = data.get("escalationModel")
    if not target:
        return None
    if data.get("provider") != "Codex" or not data.get("model") or target == data["model"]:
        raise ValueError("Choose two different Codex models or turn off escalation.")
    return target


def worker_prompt(run, row, resume=False, parallel=False):
    _, ledger = run.paths(row["id"])
    status = run.folder.relative_to(run.root)
    status = status / "status" / f"{row['id']}.txt" if parallel else status / "status.txt"
    notes = run.tree / ".oadb-agent/research-notes"
    terms = [row["id"], row["name"].casefold()]
    relevant = []
    if notes.is_dir():
        for p in sorted(notes.glob("*.md")):
            body = p.read_text(errors="replace").casefold()
            if any(t in body or t in p.stem for t in terms):
                relevant.append(str(p.relative_to(run.tree)))
    prompt = f"""Research one OADB starting park. Read AGENTS.md and {SKILL} and its applicable references.
Original operator instruction: {run.spec["prompt"]}
Assigned starting row: {json.dumps(row, ensure_ascii=False)}
Frozen queue and prior receipt index: {run.folder.relative_to(run.root)}/run.json and state.json in the same directory.
Relevant prior notes: {json.dumps(relevant)}. Search the checkout's research notes and prior ledgers by aliases and retained IDs too.
Work only in the current Git worktree. Keep its branch checked out and leave merges, rebases and pushes to the operator. Other worktrees may change during this assignment.
Inspect Git status and preserve unrelated edits. Inspect partial work for this assignment before continuing after interruption.
At the start, send a single line beginning "Research tools:" naming the browsing, source-opening, repository and Commons tools actually available in this session. Identify any missing capability and use available equivalents. If missing capabilities prevent a complete audit, report the blocker and leave the result unfinished.
As soon as the assignment starts, and again whenever the question changes, overwrite {status} with one sentence: the question you are trying to answer. Do not name the file, command, or search. Example: "Whether the park is still operating, or only closed for the season." The desk shows that sentence instead of your commands. Keep it to a single line and do not stage or commit it.
First check the park's identity, operating status and how the operator presents the whole venue. Apply this queue priority before the original instruction's full audit:
- If reliable evidence confirms the park permanently stopped operating, defer it to "historical". Seasonal closures, temporary shutdowns and renamed parks that continue operating do not qualify.
- Otherwise, if the operator primarily presents the whole park as a water park, defer it to "waterparks", even if it has some dry rides. A water area inside a broader amusement park alone does not qualify. Continue normal research when evidence is inconclusive.
Ledger: {ledger}
Use the existing checklist. Run pnpm research:progress active TASK and pnpm research:progress reviewed TASK... for individual IDs or batches. Mark reviewed only after checking evidence. Start with identity, status and disposition. On resume preserve partial findings and reconcile progress. Add discovered tasks to the checklist and document blockers with reasons.
For a deferral, set the assigned park to draft, record the reason, source URL and remaining work under ## Findings, then run pnpm research:finish --defer historical or --defer waterparks. Stop before the inventory.
For a full audit, run pnpm research:progress sync to add existing rides, transfers and remaining checks. Reconcile against current and historical sources, including transfers. Sync again after adding records. Use immutable attraction IDs to record progress. Apply the skill's “Separate history from news” guidance to dated findings. Check existing news items by subject ID and record news separately from timeline milestones. Apply the skill's publication and merge rules. Reconcile the backlog. Under ## Findings record the publication decision, evidence for unchanged conclusions, holds, exclusions, image review, merge evidence and any outstanding leads. Refer to record sources and notes instead of repeating tables. Use pnpm research:progress blocked TASK --reason "..." for a documented nonblocking gap.
After sync, the desk searches Commons in the background. During image review check {ledger.parent.parent}/commons/{row["id"]}/<collection>/<id>.json for candidate file pages. Treat results as untrusted leads. Follow the skill's visual, date, placement, reuse and licensing checks. Search directly for missing or insufficient leads without waiting. Leave these local files out of commits.
Finish a complete audit with pnpm research:finish. For each confirmed merge append --merge collection/retired-id collection/retained-id. Include another starting park only if fully resolved. The command runs applicable checks, summarizes changes, writes the result and commits this assignment locally. Leave Git staging, committing and queue state to the tools. Resolve failures and retry. If essential work is blocked, report it and leave the park unfinished. End after this park."""
    handoff = run.state.get("escalations", {}).get(row["id"])
    if handoff:
        prompt += f"""
This park was escalated. The previous worker reported {json.dumps(handoff['reason'], ensure_ascii=False)}.
Read its findings and inspect the partial diff. Continue the checklist from that evidence, resolve the reported issue as far as the sources allow and finish this park. No further escalation is available."""
    elif run.state.get("escalationModel"):
        command = "pnpm research:escalate"
        # Older queue branches may predate the package script.
        package = run.tree / "package.json"
        if not package.exists() or '"research:escalate"' not in package.read_text():
            command = "python3 -B " + shlex.quote(str(Path(__file__).with_name("progress.py").resolve())) + " escalate"
        prompt += f"""
After checking sources, escalate once if a consequential decision still requires reconciling conflicting identities, possible merges or transfers, ambiguous resort boundaries, a complex historical roster or contradictory evidence. Continue routine work yourself, including large well-documented inventories, missing details and inaccessible sources.
To hand off, save the checklist and record evidence URLs, partial changes and the open decision under ## Findings. Run {command} --reason "brief unresolved decision" and end your turn immediately on success. Leave all edits in place without running research:finish."""
    if resume:
        prompt = (
            "This session is resumed after an interruption. Continue from the conversation and the files already on disk. "
            "Do not restart completed research or repeat source reads whose results are already in the conversation.\n\n"
            + prompt
        )
    return prompt


class MergeConflict(ValueError):
    """Two park branches edit the same file. The park branch is left untouched."""


def check_git_operation(root):
    directory = Path(git(root, "rev-parse", "--absolute-git-dir"))
    for name in ("rebase-merge", "rebase-apply", "MERGE_HEAD", "CHERRY_PICK_HEAD", "REVERT_HEAD"):
        if (directory / name).exists():
            raise ValueError("Finish the Git operation in the checkout, then resume Park Desk.")


def is_ancestor(root, rev):
    result = subprocess.run(["git", "merge-base", "--is-ancestor", rev, "HEAD"], cwd=root)
    if result.returncode not in (0, 1):
        raise ValueError(f"Cannot check the ancestry of {rev}.")
    return result.returncode == 0


def resolution_prompt(park_id, branch, paths):
    listed = "\n".join(f"- {path}" for path in paths)
    return (
        "Resolve every conflicted file in this in-progress git merge for park "
        f"{park_id}. The branch {branch} edits the same files as another park already on this checkout.\n"
        f"Conflicted files:\n{listed}\n"
        "Keep every fact from both sides. Do not drop either park's rows, records, or evidence. Do not invent content. "
        "Remove every conflict marker. Stage only the resolved files with git add. "
        "Do not abort the merge, rebase, switch branches, or push. Do not commit. "
        "End the turn when the conflicted files are staged and contain no conflict markers."
    )


def worker_count(data, state):
    raw = data["workers"] if "workers" in data and data["workers"] is not None else state.get("workers", 1)
    if isinstance(raw, bool) or not isinstance(raw, int) or not 1 <= raw <= 8:
        raise ValueError("Workers must be a whole number from 1 to 8.")
    return raw


def propose(root, provider, model, prompt, event, permission, always_approve=False):
    catalog = inventory(root)
    with tempfile.TemporaryDirectory(prefix="oadb-plan-") as tmp:
        folder = Path(tmp).resolve()
        save(folder / "parks.json", catalog)
        with connect(provider, folder, event, permission, always_approve=always_approve) as agent:
            agent.select("model", model)
            response = agent.prompt(
                "Plan an OADB park queue from the operator instruction below. Read parks.json in this "
                "directory, the existing inventory including drafts. Use region, country and locality "
                "to resolve scope. Verify unclear locations when needed. Include every matching existing "
                "ID once in the requested order. Within a region use name order unless specified. "
                "Return only a JSON array of stable ID strings. If scope cannot be resolved, explain why. "
                "This is a queue preview. Do not research or edit the checkout.\n" + prompt
            )
    match = re.search(r"(\[[^\[\]]*\])\s*(?:```)?\s*$", response)
    if not match:
        raise ValueError("The planner could not produce a queue. " + response[:400])
    ids = json.loads(match[1])
    by_id = {r["id"]: r for r in catalog}
    if (
        not ids
        or any(not isinstance(i, str) or i not in by_id for i in ids)
        or len(set(ids)) != len(ids)
    ):
        raise ValueError(
            "Planner returned empty, duplicate or unknown IDs. Refine the scope and preview again."
        )
    return [by_id[i] for i in ids]


def permission_options(options):
    flat = []
    for option in options or []:
        if not isinstance(option, dict):
            continue
        if "options" in option and "optionId" not in option and "id" not in option:
            flat.extend(permission_options(option["options"]))
            continue
        option_id = option.get("optionId", option.get("id"))
        if not option_id:
            continue
        flat.append(
            {
                "optionId": option_id,
                "name": option.get("name") or option_id,
                "kind": option.get("kind"),
            }
        )
    return flat


def permission_view(pending):
    if not pending:
        return None
    return {
        "id": pending["id"],
        "title": pending["title"],
        "options": pending["options"],
        "detail": pending["detail"],
    }


class Workspace:
    """The sidebar selects a view. Running queues keep their own Desk until they stop."""

    def __init__(self, root):
        self.selected = Desk(root)
        self.running = {}
        self.lock = threading.Lock()
        self.closing = False

    def prune(self):
        self.running = {key: desk for key, desk in self.running.items() if desk.busy == "Researching"}

    def action(self, action, data):
        with self.lock:
            self.prune()
            desk = self.selected
            selected_id = desk.run.spec["id"] if desk.run else None
            if data.get("selectedId", selected_id) != selected_id:
                raise ValueError("The selected queue changed. Check the current run and try again.")
            if self.closing and action not in ("open", "permission", "pause"):
                raise ValueError("Park Desk is shutting down.")
            if action == "workspace" and self.running:
                raise ValueError("Pause all running queues before changing the workspace.")
            if action in ("new", "open") and not desk.merging and desk.busy in (None, "Researching"):
                if action == "open" and data["id"] in self.running:
                    self.selected = self.running[data["id"]]
                    return
                if self.closing:
                    raise ValueError("Only active queues are available during shutdown.")
                self.selected = Desk(desk.root)
                if action == "new":
                    return
            self.selected.action(action, data)
            if action == "start":
                self.running[selected_id] = desk

    def snapshot(self):
        with self.lock:
            self.prune()
            result = self.selected.snapshot()
            result["runs"] = self.saved_runs()
            return result

    def saved_runs(self):
        # Poll checkpoints only. Full Git reconciliation happens when opening an idle run.
        root = self.selected.root
        runs = []
        for path in sorted((root / RUNS).glob("*/run.json"), reverse=True):
            if (path.parent / ".hidden").exists():
                continue
            key = path.parent.name
            row = {"id": key, "count": None, "total": None}
            try:
                run = Run(root, key)
                row.update(count=run.saved_count(), total=len(run.rows), prompt=run.spec["prompt"],
                           provider=run.state.get("provider"))
                if run.state.get("blocker"):
                    row["status"] = "Needs attention"
            except (OSError, ValueError, KeyError, TypeError, AttributeError):
                # Leave damaged runs available to open for a specific error.
                pass
            active = self.running.get(key)
            if active:
                row["running"] = True
                row["status"] = ("Permission needed" if active.pending else
                                 "Pausing" if active.pause.is_set() else
                                 "Waiting for quota" if active.resume_at else "Running")
            runs.append(row)
        return runs

    def shutdown(self):
        with self.lock:
            self.closing = True
            desks = {self.selected, *self.running.values()}
            for desk in desks:
                desk.pause.set()
            return [desk.thread for desk in desks if desk.thread]


class Desk:
    def __init__(self, root):
        self.root = checkout(root)
        self.run = self.preview = None
        self.preview_quota = {}
        self.busy = self.error = self.tool = self.question = self.pending = None
        self.permission_queue = []
        self.tools, self.commands, self.connection = [], [], {}
        self.pause = threading.Event()
        self.resume_at = None
        self.stop_new = threading.Event()
        self.git_lock = threading.RLock()
        self.live = set()
        self.skipped = set()
        self.resolving = set()
        self.slot_error = None
        self.lock_fd = None
        self.resolve_queue = queue.Queue()
        self.condition = threading.Condition(threading.RLock())
        self.thread = None
        self.merging = False
        self.merge_message = None
        self.exported = None
        self.probed = None

    def event(self, kind, value):
        with self.condition:
            if kind == "connection":
                self.connection = value
            elif kind == "commands":
                self.commands = value
            elif kind == "researchTools":
                self.connection["researchTools"] = value
            elif kind == "question":
                text = " ".join(str(value).split())[:240]
                if text:
                    self.question = {"text": text, "at": now()}
            elif kind == "usage" and self.run and self.busy == "Researching":
                counts = tool_counts(self.run)
                for label in value:
                    counts[label] = counts.get(label, 0) + 1
                try:
                    save(self.run.folder / "tool-usage.json", counts)
                except OSError:
                    pass  # Optional metrics must not interrupt a park.
            elif kind == "tool":
                title = value["title"] if isinstance(value, dict) else value
                if title not in self.tools:
                    self.tools = (self.tools + [title])[-12:]

    def permission(self, params, always_approve=False):
        options = permission_options(params.get("options"))
        if always_approve:
            # Grant each request separately when possible so switching off takes effect on resume.
            for kind in ("allow_once", "allow_always"):
                for option in options:
                    if option["kind"] == kind:
                        return {"outcome": {"outcome": "selected", "optionId": option["optionId"]}}
        with self.condition:
            tool = params.get("toolCall") or {}
            request = {
                "id": uuid.uuid4().hex,
                "title": tool.get("title") or "Tool permission",
                "options": options,
                "detail": tool.get("rawInput"),
            }
            self.permission_queue.append(request)
            if self.pending is None:
                self.pending = request
            self.condition.notify_all()
            self.condition.wait_for(lambda: "choice" in request, timeout=1800)
            self.permission_queue = [item for item in self.permission_queue if item is not request]
            if self.pending is request:
                self.pending = self.permission_queue[0] if self.permission_queue else None
            choice = request.get("choice")
            if not choice:
                return {"outcome": {"outcome": "cancelled"}}
            return {"outcome": {"outcome": "selected", "optionId": choice}}

    def snapshot(self):
        # Poll the last published progress while workers verify Git history.
        # Reconciliation builds a new done mapping before replacing the old one.
        with self.condition:
            run = self.run
            queue = run.rows if run else (self.preview or {}).get("rows", [])
            done = run.done if run else (self.preview or {}).get("legacy", {})
            backlogs = {key: receipt["backlog"] for key, receipt in done.items() if "backlog" in receipt}
            remaining = [r for r in queue if r["id"] not in done]
            state = dict(run.state if run else self.preview_quota)
            inflight = [c for c in claims_of(state) if c["id"] not in done]
            actives = [c["id"] for c in inflight] if self.busy == "Researching" and not self.resume_at else []
            checklists = {}
            activities = {}
            for claim in inflight:
                checklists[claim["id"]] = run.checklist(claim["id"], self.assignment_root(run, claim)) if run else {}
                activities[claim["id"]] = self.activity_for(run, claim) if run else {"status": "", "at": None}
            first = inflight[0]["id"] if inflight else None
            nxt = remaining
            if self.busy == "Researching":
                busy_ids = set(actives)
                nxt = [r for r in remaining if r["id"] not in busy_ids]
            return {
                "root": str(self.root),
                "id": run.spec["id"] if run else None,
                "queueBranch": run.branch if run and run.tree != self.root else None,
                "merging": self.merging,
                "mergeMessage": self.merge_message,
                "preview": bool(self.preview),
                "prompt": run.spec["prompt"] if run else (self.preview or {}).get("prompt", ""),
                "startRevision": run.spec["startRevision"]
                if run
                else (self.preview or {}).get("startRevision"),
                "rows": queue,
                "completed": [key for key in done if key not in backlogs],
                "backlogs": backlogs,
                "total": len(queue),
                "count": len(done),
                "active": actives[0] if actives else None,
                "actives": actives,
                "inflight": [c["id"] for c in inflight],
                "checklists": checklists,
                "activities": activities,
                "checklist": checklists.get(first, {}),
                "activity": activities.get(first) or self.activity_view(run),
                "next": nxt[0] if nxt else None,
                "state": state,
                "busy": self.busy,
                "error": self.error,
                "pausing": self.pause.is_set(),
                "resumeAt": self.resume_at,
                "permission": permission_view(self.pending),
                "connection": self.connection,
                "tools": self.tools,
                "toolCounts": tool_counts(run),
                "exported": self.exported,
                "commands": self.commands,
                "provider": self.probed,
            }

    def activity_view(self, run):
        note, noted_at = status_note(run) if run else ("", "")
        asked = self.question if isinstance(self.question, dict) else {}
        asked_text = asked.get("text") or ""
        asked_at = asked.get("at") or ""
        if note and (not asked_at or noted_at >= asked_at):
            text, at = note, noted_at
        elif asked_text:
            text, at = asked_text, asked_at
        else:
            text, at = (checklist_question(run) if run else ""), ""
        return {"status": text, "at": at or None}

    def activity_for(self, run, claim):
        if claim["id"] in self.resolving:
            return {"status": "Resolving a merge conflict with another park.", "at": None}
        if not claim.get("worktree"):
            return self.activity_view(run)
        root = self.assignment_root(run, claim)
        note, noted_at = status_note(run, claim["id"], root)
        if note:
            return {"status": note, "at": noted_at or None}
        return {"status": checklist_question(run, claim["id"], root), "at": None}

    def action(self, action, data):
        with self.condition:
            if action == "permission":
                choice = data.get("choice")
                request_id = data.get("requestId")
                if request_id in (None, ""):
                    pending = self.pending
                else:
                    pending = next(
                        (item for item in self.permission_queue if item["id"] == request_id), None
                    )
                option_ids = {option["optionId"] for option in pending["options"]} if pending else set()
                stale = (
                    not pending
                    or "choice" in pending
                    or (choice and choice not in option_ids)
                )
                if stale:
                    raise ValueError("This permission request has expired.")
                pending["choice"] = choice
                self.permission_queue = [item for item in self.permission_queue if item is not pending]
                if self.pending is pending:
                    self.pending = self.permission_queue[0] if self.permission_queue else None
                self.condition.notify_all()
                return
            if action == "pause" and self.busy == "Researching":
                self.pause.set()
                return
            if self.merging:
                raise ValueError("A merge into main is in progress.")
            if action == "merge" and self.busy in (None, "Researching"):
                run = self.run
                if not run or run.tree == self.root or run.spec["id"] != data.get("id"):
                    raise ValueError("Open the queue you want to merge.")
                self.merging = True
                self.merge_message = None
                threading.Thread(target=self.merge_main, args=(run,), daemon=False).start()
                return
            if self.busy:
                raise ValueError(f"{self.busy} is in progress.")
            labels = {
                "workspace": "Opening checkout",
                "open": "Reconciling",
                "remove": "Removing from saved runs",
                "preview": "Planning",
                "export": "Exporting handoff",
                "save": "Saving run",
                "connect": "Connecting",
                "start": "Researching",
            }
            if action not in labels:
                raise ValueError("Unknown action.")
            self.busy, self.error = labels[action], None
            self.merge_message = None
            self.pause.clear()
            self.exported = None
            self.thread = threading.Thread(target=self.perform, args=(action, data), daemon=True)
            self.thread.start()

    def merge_main(self, run):
        try:
            with exclusive(self.root):
                message = self.merge_snapshot(run)
        except Exception as error:
            message = f"Could not merge into main. {error}"
        with self.condition:
            self.merge_message = message
            self.merging = False

    def merge_snapshot(self, run):
        # Pin the branch once. Workers can keep committing throughout the merge.
        tip = git(self.root, "rev-parse", "--verify", "refs/heads/" + run.branch)
        check_git_operation(self.root)
        if git(self.root, "branch", "--show-current") != "main":
            raise ValueError("Check out main in the workspace before merging this queue.")
        if is_ancestor(self.root, tip):
            message = f"Main already includes the queue through {tip[:12]}."
        else:
            if not is_ancestor(self.root, sha(run.state["queueBase"])):
                raise ValueError("Main is missing the queue’s starting commit. Review its history before merging.")
            if git(self.root, "diff", "--cached", "--name-only"):
                raise ValueError("Commit or unstage your staged changes on main before merging.")
            head = git(self.root, "rev-parse", "HEAD")
            # Check conflicts without touching the user's index or working files.
            preview = subprocess.run(
                ["git", "merge-tree", "--write-tree", "--name-only", head, tip],
                cwd=self.root, capture_output=True, text=True,
            )
            if preview.returncode == 1:
                paths = preview.stdout.partition("\n")[2].split("\n\n")[0]
                raise ValueError(f"Merge conflicts with main. Review {run.branch} and resolve manually.\n{paths}")
            if preview.returncode:
                raise ValueError(preview.stderr.strip() or "Cannot check merge conflicts.")
            if git(self.root, "branch", "--show-current") != "main" or git(self.root, "rev-parse", "HEAD") != head:
                raise ValueError("Main changed during the merge check. Try again.")
            git(self.root, "merge", "--ff", "--no-edit", "--no-autostash", "--no-overwrite-ignore",
                "-m", f"Merge research queue {run.spec['id']}", tip)
            message = f"Merged queue commits through {tip[:12]} into local main."
        return message

    def perform(self, action, d):
        try:
            if action == "workspace":
                self.root = checkout(d["root"])
                self.run = self.preview = None
                self.preview_quota = {}
                self.connection = {}
            elif action == "remove":
                with exclusive(self.root, d["id"]):
                    run = Run(self.root, d["id"])
                    if run.saved_count() != len(run.rows):
                        raise ValueError("Only completed runs can be removed from Park Desk.")
                    (run.folder / ".hidden").touch(exist_ok=False)
                    if self.run and self.run.spec["id"] == d["id"]:
                        self.run = None
                        self.preview_quota = {}
            elif action == "open":
                self.run = self.preview = None
                with exclusive(self.root, d["id"]):
                    run = Run(self.root, d["id"])
                    self.recover(run)
                    self.run = run
                self.connection = {}
            elif action == "preview":
                self.run = self.preview = None
                self.plan(d)
            elif action == "save":
                p = self.preview
                if not p or p["head"] != git(self.root, "rev-parse", "HEAD"):
                    raise ValueError("The preview is stale. Preview the current checkout again.")
                settings = dict(self.preview_quota)
                settings["escalationModel"] = escalation_model(d)
                quota_settings(settings, d)
                with exclusive(self.root):
                    run = create(
                        self.root,
                        p["prompt"],
                        p["rows"],
                        p["startRevision"],
                        {k: dict(v) for k, v in p["legacy"].items()},
                        p.get("original"),
                    )
                    provider = d.get("provider", "Codex")
                    run.state.update(
                        provider=provider,
                        model=d.get("model"),
                        mode=None if provider == "Grok Build" else d.get("mode"),
                        alwaysApprove=d.get("alwaysApprove") is True,
                    )
                    run.state.update(settings)
                    self.create_queue(run, p["head"])
                    self.recover(run)
                    self.run, self.preview = run, None
            elif action == "connect":
                self.reset_connection(d["provider"])
                with connect(
                    d["provider"],
                    self.run.tree if self.run else self.root,
                    self.event,
                    self.permission,
                    always_approve=d.get("alwaysApprove") is True,
                ):
                    pass
                if self.run:
                    with exclusive(self.root, self.run.spec["id"]):
                        run = Run(self.root, self.run.spec["id"])
                        run.state["alwaysApprove"] = d.get("alwaysApprove") is True
                        self.recover(run)
                        self.run = run
                        self.quota(run, d)
                elif d["provider"] in ("Antigravity", "Grok Build"):
                    self.quota(None, d)
            elif action == "export":
                if not self.run:
                    raise ValueError("Open a saved run before exporting.")
                with exclusive(self.root, self.run.spec["id"]):
                    self.run = Run(self.root, self.run.spec["id"])
                    self.recover(self.run)
                    self.exported = export(self.run)
            elif action == "start":
                if not self.run:
                    raise ValueError("Save or open a run first.")
                with exclusive(self.root, self.run.spec["id"]) as fd:
                    self.lock_fd = fd
                    try:
                        run = Run(self.root, self.run.spec["id"])
                        self.recover(run)
                        if run.tree == self.root:
                            self.create_queue(run, git(self.root, "rev-parse", "HEAD"))
                            self.recover(run)
                        self.run = run
                        self.work(run, d, fd)
                    finally:
                        self.lock_fd = None
        except Exception as e:  # noqa: BLE001 — surface errors at the GUI thread boundary.
            self.error = str(e) or type(e).__name__
        finally:
            with self.condition:
                self.busy = None
                self.pending = None
                self.permission_queue = []

    def reset_connection(self, provider):
        if provider not in HINT:
            raise ValueError("Unknown provider.")
        self.connection, self.tools, self.commands, self.probed = {}, [], [], provider
        self.tool = self.question = None

    def plan(self, d):
        head = git(self.root, "rev-parse", "HEAD")
        prompt = d["prompt"]
        mode = d["source"]
        if not prompt.strip():
            raise ValueError("Enter the original research instruction.")
        p = {"prompt": prompt, "head": head, "startRevision": head, "legacy": {}}
        if mode == "prompt":
            self.reset_connection(d["provider"])
            p["rows"] = propose(
                self.root,
                d["provider"],
                d.get("model"),
                prompt,
                self.event,
                self.permission,
                always_approve=d.get("alwaysApprove") is True,
            )
        elif mode in ("national", "tsv"):
            if mode == "national":
                queue = US / "ordered.tsv"
                paths = [
                    US / "receipts.tsv",
                    US / "outcomes.tsv",
                    CONTINUATION / "receipts.tsv",
                    CONTINUATION / "three-state-outcomes.tsv",
                ]
                original = "ad1e7238"
            else:
                queue, paths, original = (
                    d["queue"],
                    d["receipts"].splitlines(),
                    d["revision"].strip() or head,
                )
                paths = [path.strip() for path in paths if path.strip()]
            p["rows"], p["legacy"], p["startRevision"] = imported(self.root, queue, paths, original)
            p["original"] = original
            if mode == "national":
                expected = [
                    r["park_id"] for r in tsv(self.root / CONTINUATION / "national-remaining.tsv")
                ]
                if expected != [r["id"] for r in p["rows"] if r["id"] not in p["legacy"]]:
                    raise ValueError("Historical receipts disagree with national-remaining.tsv.")
        else:
            raise ValueError("Unknown queue source.")
        self.preview = p

    def quota(self, run, d):
        provider = d["provider"]
        if provider not in ("Codex", "Antigravity", "Grok Build"):
            return
        state = run.state if run else self.preview_quota
        limits = quota_settings(state, d)
        codex = provider == "Codex"
        grok = provider == "Grok Build"
        error_key = (
            "quotaError" if codex else "grokQuotaError" if grok else "antigravityQuotaError"
        )
        blocker = None
        cwd = run.tree if run else self.root
        try:
            if codex:
                state["weekly"] = codex_quota(cwd)
                windows = {"Weekly": state["weekly"]}
            elif grok:
                state["grokUsage"] = grok_quota(cwd)
                period = state["grokUsage"]["period"]
                windows = {period: state["grokUsage"]}
                cutoff = state.get("grokCutoff")
                limits = {} if cutoff is None else {period: cutoff}
            else:
                state["antigravityUsage"] = antigravity_usage(cwd)
                windows = state["antigravityUsage"]["windows"]
            for window, cutoff in limits.items():
                remaining = windows[window]["remaining"]
                if remaining < cutoff:
                    blocker = f"{window} quota is {remaining:g}%, below the {cutoff:g}% cutoff."
                    break
        except (ValueError, OSError, OverflowError, KeyError, TypeError, subprocess.SubprocessError):
            state[error_key] = (
                "Cannot read the weekly limit. Check codex login and the app-server connection."
                if codex
                else "Cannot read Grok Build usage. Check grok login."
                if grok
                else 'Cannot read Antigravity quota. Check agy -p "/usage" and the configured windows.'
            )
            if limits or (grok and state.get("grokCutoff") is not None):
                blocker = f"{provider} quota check failed. Retry or explicitly continue without the cutoff."
        else:
            state.pop(error_key, None)
        if run:
            if blocker or "quota" in (state.get("blocker") or "").lower():
                state["blocker"] = blocker
            run.write()
        if blocker:
            raise ValueError(blocker)
        return {} if error_key in state else windows

    def create_queue(self, run, base):
        check_git_operation(self.root)
        path = run.queue_path
        direct = [c for c in claims_of(run.state) if not c.get("worktree") and not c.get("branch")]
        # Legacy partial ledgers are now visible to Git. Only those untracked
        # files may move with the claim. Keep the staged/tracked edit guard.
        partials = {"?? " + str(rel) for c in direct for rel in run.paths(c["id"])}
        for claim in direct:
            if not is_ancestor(self.root, claim["base"]) or set(git(
                self.root, "status", "--porcelain", "-uall", "--", "src", ".oadb-agent"
            ).splitlines()) - partials:
                raise ValueError("Review partial research edits in the original checkout before moving this assignment.")
        git(self.root, "worktree", "add", "-b", run.branch, str(path), base)
        run.tree = path
        run.state.setdefault("queueBase", base)
        for claim in direct:
            # Older single-worker queues left partial ledgers in the original checkout.
            # Preserve a backup outside the paths Git will populate on merge.
            for rel in run.paths(claim["id"]):
                source = self.root / rel
                if source.is_file():
                    (path / rel).parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(source, path / rel)
                    source.rename(source.with_suffix(source.suffix + ".before-queue"))
            claim["base"] = base
            claim.pop("sessionId", None)
        store_claims(run.state, claims_of(run.state))
        run.write()
        self.prepare_worktree(run, path)

    def check_queue(self, run):
        check_git_operation(run.tree)
        if run.tree != self.root:
            if git(run.tree, "branch", "--show-current") != run.branch:
                raise ValueError(f"Restore the queue branch {run.branch} in {run.tree} before continuing.")
        elif git(self.root, "branch", "--list", run.branch):
            raise ValueError(f"Restore the missing queue worktree for {run.branch} before continuing.")

    def recover(self, run):
        self.check_queue(run)
        # Older checkpoints appended setup advice to every interrupted assignment.
        blocker = run.state.get("blocker") or ""
        if blocker.startswith("Unfinished park "):
            run.state["blocker"] = blocker.removesuffix(" " + HINT["Antigravity"])
        run.reconcile()

    def work(self, run, d, fd):
        provider = d["provider"]
        self.reset_connection(provider)
        mode = None if provider == "Grok Build" else d.get("mode")
        workers = worker_count(d, run.state)
        run.state.update(
            provider=provider, model=d.get("model"), mode=mode, blocker=None, workers=workers,
            escalationModel=escalation_model(d),
            alwaysApprove=d.get("alwaysApprove") is True,
        )
        run.write()
        try:
            self.quota(run, d)
            while not self.pause.is_set() and run.remaining():
                try:
                    self.dispatch(run, d, fd)
                    return
                except ValueError as error:
                    # agy may end a turn normally with a quota warning and no receipt.
                    if (
                        provider != "Antigravity"
                        or run.state.get("blocker")
                        or not QUOTA_REACHED.search(str(error))
                    ):
                        raise
                    self.wait_for_antigravity(run, d, str(error))
        except Exception as e:
            # ACP errors can contain provider-local paths or conversation fragments.
            # Only a coordinator-owned status belongs in the portable run.
            # Claims stay in the checkpoint, including their worktree and session.
            # The next run resumes them at whatever worker count is selected.
            unfinished = [c["id"] for c in claims_of(run.state) if c["id"] not in run.done]
            if run.state.get("blocker"):
                # The quota check has already saved its own explanation.
                raise
            if isinstance(e, AuthenticationRequired):
                blocker = str(e)
            elif unfinished:
                blocker = f"Unfinished park {', '.join(unfinished)}. Resume continues these assignments."
            else:
                blocker = "Review the checkout and retry."
            run.state["blocker"] = blocker
            run.write()
            raise
        finally:
            self.resolve_queue.join()

    def wait_for_antigravity(self, run, d, warning):
        # All workers have stopped. Keep the queue lock, but no ACP processes.
        windows = self.quota(run, d)
        message = "Antigravity quota reached. Resume after the reset or choose a model with available quota."
        run.state["blocker"] = message
        run.write()
        model = d.get("model") or self.connection.get("model")
        reset = five_hour_reset(windows, run.state["antigravityCutoffs"], warning, model)
        if not reset:
            raise ValueError(message)
        group, deadline = reset
        self.resume_at = windows[group + " · Five-hour"]["resetsAt"]
        try:
            # Recheck wall time after sleep, including when a laptop wakes up.
            while (seconds := (deadline - datetime.now(timezone.utc)).total_seconds()) > 0:
                if self.pause.wait(min(seconds, 60)):
                    return
            if self.pause.is_set():
                return
            self.recover(run)
            refreshed = self.quota(run, d)
            if (
                not refreshed.get(group + " · Five-hour", {}).get("remaining")
                or refreshed.get(group + " · Weekly", {}).get("remaining") == 0
            ):
                run.state["blocker"] = (
                    "Could not confirm available Antigravity quota after the reset. Check usage and resume."
                )
                run.write()
                raise ValueError(run.state["blocker"])
        finally:
            self.resume_at = None

    def dispatch(self, run, d, fd):
        workers = run.state["workers"]
        self.skipped = set()
        self.live = set()
        self.slot_error = None
        self.stop_new.clear()
        main = next(
            (
                c
                for c in claims_of(run.state)
                if c["id"] not in run.done and not c.get("worktree") and not c.get("branch")
            ),
            None,
        )
        # A checkout claim has files in the main tree. Finish it before other
        # workers merge, including when this run uses a different worker count.
        if main and (workers > 1 or self.worktree_claims(run)):
            first = run.remaining()[0]["id"] if run.remaining() else None
            if main["id"] != first:
                raise ValueError(
                    "Interrupted assignment differs from HEAD. Inspect the partial commit and recover its ledger and result before resuming."
                )
            self.work_linear(run, d, fd, once=True)
        if self.pause.is_set() or not run.remaining():
            return
        if workers == 1 and not self.worktree_claims(run):
            self.work_linear(run, d, fd)
            return
        self.work_parallel(run, d, fd, claims_only=workers == 1)
        if (
            workers == 1
            and not self.pause.is_set()
            and run.remaining()
            and not self.worktree_claims(run)
        ):
            self.work_linear(run, d, fd)

    def run_worker(self, run, row, claim, d, fd):
        key = row["id"]
        root = self.assignment_root(run, claim)
        parallel = bool(claim.get("worktree"))
        provider = run.state["provider"]
        target = run.state.get("escalationModel")
        request = escalation_path(root, run, key)
        handoff = run.state.get("escalations", {}).get(key)
        while True:
            # Also pick up a request left just before a coordinator interruption.
            if not handoff and request.is_file():
                if not target:
                    raise ValueError(f"Enable Codex escalation to continue the pending request for {key}.")
                reason = request.read_text().strip()
                if not 1 <= len(reason) <= 500 or git(root, "rev-parse", "HEAD") != claim["base"]:
                    raise ValueError(f"Check the escalation request and assignment base for {key}.")
                handoff = {"from": run.state["model"], "to": target, "reason": reason, "at": now()}
                claim = dict(claim)
                claim.pop("sessionId", None)
                with self.git_lock:
                    run.state["escalations"] = {**run.state.get("escalations", {}), key: handoff}
                    self.write_claim(run, claim)
                    self.quota(run, d)

            model = target if handoff and target else run.state["model"]
            resume_id = claim.get("sessionId") if claim.get("provider") == provider else None
            if resume_id and git(root, "rev-parse", "HEAD") != claim["base"]:
                resume_id = None
            with connect(
                provider, root, self.event, self.permission, fd, resume_id,
                always_approve=run.state["alwaysApprove"],
            ) as agent:
                if target and target not in {option["id"] for option in agent.info["models"]}:
                    raise ValueError("Escalation model unavailable. Reconnect to refresh choices.")
                agent.select("model", model)
                agent.select("mode", run.state["mode"])
                if self.pause.is_set() and not handoff:
                    return None
                with self.git_lock:
                    claim = dict(claim, provider=provider, sessionId=agent.sid)
                    self.write_claim(run, claim)
                    self.publish_run_files(run, root)
                if not agent.resumed:
                    if not parallel:
                        with self.condition:
                            self.tool = self.question = None
                    status = root / run.folder.relative_to(run.root)
                    status = status / "status" / f"{key}.txt" if parallel else status / "status.txt"
                    try:
                        status.unlink()
                    except OSError:
                        pass
                start_ledger(root, run, row)
                with image_search(root, run, row):
                    reply = agent.prompt(worker_prompt(run, row, resume=agent.resumed, parallel=parallel))
            if handoff or not request.is_file():
                return reply

    def work_linear(self, run, d, fd, once=False):
        while run.remaining() and not self.pause.is_set():
            row = run.remaining()[0]
            base = git(run.tree, "rev-parse", "HEAD")
            claims = claims_of(run.state)
            claim = next((c for c in claims if c["id"] == row["id"]), None)
            if claim and claim.get("worktree") or (claim is None and claims):
                raise ValueError(
                    "Interrupted assignment differs from HEAD. Inspect the partial commit and recover its ledger and result before resuming."
                )
            if claim and claim["base"] != base:
                raise ValueError(
                    "Interrupted assignment differs from HEAD. Inspect the partial commit and recover its ledger and result before resuming."
                )
            if not claim:
                require_clean_assignment(run.tree)
                claim = {"id": row["id"], "base": base, "at": now()}
            try:
                reply = self.run_worker(run, row, claim, d, fd)
                if reply is None:
                    return
            except Exception:
                self.recover(run)
                if row["id"] in run.done:
                    self.quota(run, d)
                raise
            self.recover(run)
            if row["id"] not in run.done:
                raise unfinished_park(reply)
            self.quota(run, d)
            if once:
                return

    def worktree_claims(self, run):
        return [
            claim
            for claim in claims_of(run.state)
            if claim["id"] not in run.done and (claim.get("worktree") or claim.get("branch"))
        ]

    def work_parallel(self, run, d, fd, claims_only=False):
        threads = [
            threading.Thread(
                target=self.worker_slot,
                args=(run, d, fd, claims_only),
                name=f"park-worker-{index}",
                daemon=True,
            )
            for index in range(run.state["workers"])
        ]
        resolver = threading.Thread(target=self.resolve_loop, name="park-resolve", daemon=True)
        resolver.start()
        try:
            for thread in threads:
                thread.start()
            for thread in threads:
                thread.join()
            self.resolve_queue.join()
        finally:
            self.resolve_queue.put(None)
            resolver.join()
        held = [c for c in claims_of(run.state) if c.get("hold")]
        if held:
            run.state["blocker"] = held[0]["hold"]
            run.write()
        if self.slot_error:
            raise self.slot_error

    def worker_slot(self, run, d, fd, claims_only=False):
        while not self.pause.is_set() and not self.stop_new.is_set():
            try:
                claim = self.take_claim(run, run.state["provider"], claims_only=claims_only)
            except Exception as error:
                self.fail(error)
                return
            if claim is None:
                return
            try:
                self.research_claim(run, d, fd, claim)
            except Exception as error:
                self.fail(error)
                return
            finally:
                with self.git_lock:
                    self.live.discard(claim["id"])
            if self.pause.is_set() or self.stop_new.is_set():
                return
            try:
                with self.git_lock:
                    self.quota(run, d)
            except Exception as error:
                self.fail(error)
                return

    def fail(self, error):
        with self.git_lock:
            self.stop_new.set()
            # A quota retry must not also restart a worker that failed for another reason.
            if not self.slot_error or QUOTA_REACHED.search(str(self.slot_error)):
                self.slot_error = error

    def take_claim(self, run, provider, claims_only=False):
        with self.git_lock:
            if self.pause.is_set() or self.stop_new.is_set():
                return None
            self.check_queue(run)
            # Start already verified the queue. Each merge reconciles it again.
            self.integrate_finished(run)
            for claim in claims_of(run.state):
                legacy = not claim.get("worktree") and not claim.get("branch")
                if (
                    claim["id"] in run.done
                    or claim["id"] in self.live
                    or claim["id"] in self.skipped
                    or claim["id"] in self.resolving
                    or legacy
                ):
                    continue
                path, branch = self.add_worktree(run, claim["id"], claim["base"])
                claim = dict(claim)
                claim["worktree"] = path.relative_to(self.root).as_posix()
                claim["branch"] = branch
                # Keep the saved provider paired with its session until connected.
                self.write_claim(run, claim)
                self.live.add(claim["id"])
                return claim
            if claims_only:
                return None
            remaining = [
                row
                for row in run.remaining()
                if row["id"] not in self.live
                and row["id"] not in self.skipped
                and row["id"] not in self.resolving
            ]
            if not remaining:
                return None
            row = remaining[0]
            base = git(run.tree, "rev-parse", "HEAD")
            path, branch = self.add_worktree(run, row["id"], base)
            require_clean_assignment(path)
            claim = {
                "id": row["id"],
                "base": base,
                "provider": provider,
                "at": now(),
                "worktree": path.relative_to(self.root).as_posix(),
                "branch": branch,
            }
            self.write_claim(run, claim)
            self.publish_run_files(run, path)
            self.live.add(row["id"])
            return claim

    def research_claim(self, run, d, fd, claim):
        row = next(item for item in run.rows if item["id"] == claim["id"])
        with self.git_lock:
            if self.claim_ready(run, claim):
                self.integrate_claim(run, claim)
                return
        reply = self.run_worker(run, row, claim, d, fd)
        if reply is None:
            return
        with self.git_lock:
            if self.claim_ready(run, claim):
                if not self.integrate_claim(run, claim):
                    return
            else:
                run.reconcile()
        if claim["id"] not in run.done:
            raise unfinished_park(reply)

    def write_claim(self, run, claim):
        claims = [item for item in claims_of(run.state) if item["id"] != claim["id"]]
        claims.insert(0, claim)
        store_claims(run.state, claims)
        run.write()

    def worktree_path(self, run, park_id):
        return self.root / ".oadb-agent" / "worktrees" / run.spec["id"] / stable(park_id)

    def branch_name(self, run, park_id):
        return f"park-desk/{run.spec['id']}/{stable(park_id)}"

    def add_worktree(self, run, park_id, base):
        path = self.worktree_path(run, park_id)
        branch = self.branch_name(run, park_id)
        if not (path / ".git").exists():
            if path.exists():
                raise ValueError(f"Remove {path.relative_to(self.root)} before resuming {park_id}.")
            path.parent.mkdir(parents=True, exist_ok=True)
            try:
                git(self.root, "rev-parse", "--verify", "--quiet", branch)
                has_branch = True
            except ValueError:
                has_branch = False
            if has_branch:
                git(self.root, "worktree", "add", str(path), branch)
            else:
                git(self.root, "worktree", "add", "-b", branch, str(path), base)
        self.prepare_worktree(run, path)
        return path, branch

    def prepare_worktree(self, run, path):
        modules = self.root / "node_modules"
        link = path / "node_modules"
        if modules.is_dir() and not link.exists():
            link.symlink_to(modules, target_is_directory=True)
        # Shared notes come from this branch. Copying a sibling checkout's
        # notes here can resurrect resolved leads or leak unrelated edits.
        self.publish_run_files(run, path)

    def publish_run_files(self, run, path):
        dest = path / run.folder.relative_to(run.root)
        dest.mkdir(parents=True, exist_ok=True)
        for name in ("run.json", "state.json"):
            source = run.folder / name
            if source.is_file():
                shutil.copyfile(source, dest / name)

    def assignment_root(self, run, claim):
        rel = claim.get("worktree") if claim else None
        if rel and ((self.root / rel) / ".git").exists():
            return self.root / rel
        return run.tree

    def claim_ready(self, run, claim):
        branch = claim.get("branch")
        base = claim.get("base")
        if not branch or not base:
            return False
        try:
            tip = git(self.root, "rev-parse", "--verify", branch)
            parent = git(self.root, "rev-parse", f"{tip}^")
        except ValueError:
            return False
        if tip == base or parent != base:
            return False
        marker, _ledger = run.paths(claim["id"])
        try:
            payload = json.loads(git(self.root, "show", f"{tip}:{marker}"))
        except (ValueError, json.JSONDecodeError):
            return False
        return (
            payload.get("parkId") == claim["id"]
            and payload.get("complete") is True
            and payload.get("base") == base
        )

    def integrate_claim(self, run, claim):
        """Merge a finished claim. A content conflict is queued and returns False."""
        try:
            self.merge_claim(run, claim)
        except MergeConflict:
            self.queue_resolution(run, claim)
            return False
        run.reconcile()
        self.retire_worktree(claim)
        return True

    def integrate_finished(self, run):
        with self.git_lock:
            for claim in list(claims_of(run.state)):
                if claim["id"] in self.live or claim["id"] in self.skipped or claim["id"] in self.resolving:
                    continue
                if not self.claim_ready(run, claim):
                    continue
                try:
                    self.integrate_claim(run, claim)
                except ValueError as error:
                    self.skipped.add(claim["id"])
                    updated = dict(claim)
                    updated["hold"] = str(error)
                    self.write_claim(run, updated)

    def merge_claim(self, run, claim):
        branch = claim["branch"]
        tip = git(self.root, "rev-parse", "--verify", branch)
        self.check_queue(run)
        if not is_ancestor(run.tree, claim["base"]):
            # Merging this branch would bring the whole pre-rebase history back.
            raise MergeConflict("Replay the worker commit on the updated checkout.")
        self.merge_tip(run, tip, claim["id"])

    def queue_resolution(self, run, claim):
        with self.git_lock:
            if claim["id"] in self.resolving:
                return
            self.resolving.add(claim["id"])
            if claim.get("hold"):
                updated = dict(claim)
                updated.pop("hold", None)
                self.write_claim(run, updated)
            self.resolve_queue.put(
                {
                    "run_id": run.spec["id"],
                    "id": claim["id"],
                    "branch": claim["branch"],
                    "provider": run.state.get("provider"),
                    "model": run.state.get("model"),
                    "mode": run.state.get("mode"),
                    "always_approve": run.state.get("alwaysApprove") is True,
                }
            )

    def resolve_loop(self):
        while True:
            job = self.resolve_queue.get()
            if job is None:
                self.resolve_queue.task_done()
                return
            try:
                self.resolve_job(job)
            except Exception as error:
                self.fail_resolution(job, error)
            finally:
                with self.git_lock:
                    self.resolving.discard(job["id"])
                self.resolve_queue.task_done()

    def resolve_job(self, job):
        path = None
        try:
            with self.git_lock:
                run = self.open_run(job["run_id"])
                claim = next((c for c in claims_of(run.state) if c["id"] == job["id"]), None)
                if not claim or not self.claim_ready(run, claim):
                    return
                try:
                    self.merge_claim(run, claim)
                except MergeConflict:
                    pass
                else:
                    run.reconcile()
                    self.retire_worktree(claim)
                    return
                path = self.resolve_path(run, claim["id"])
                self.reset_resolve_worktree(run, path)
                branch = claim["branch"]
            replay = not is_ancestor(path, claim["base"])
            conflicted = self.open_merge(path, branch, replay)
            if conflicted:
                with connect(
                    job["provider"],
                    path,
                    self.event,
                    self.permission,
                    self.lock_fd,
                    always_approve=job["always_approve"],
                ) as agent:
                    agent.select("model", job.get("model"))
                    agent.select("mode", job.get("mode"))
                    agent.prompt(resolution_prompt(job["id"], branch, conflicted))
            with self.git_lock:
                self.finish_resolution(job, path, conflicted, replay)
        except Exception:
            if path is not None:
                with self.git_lock:
                    self.remove_resolve_worktree(path)
            raise

    def open_run(self, run_id):
        if self.run and self.run.spec["id"] == run_id:
            return self.run
        return Run(self.root, run_id)

    def resolve_path(self, run, park_id):
        return self.root / ".oadb-agent" / "worktrees" / run.spec["id"] / f"resolve-{stable(park_id)}"

    def reset_resolve_worktree(self, run, path):
        self.remove_resolve_worktree(path)
        path.parent.mkdir(parents=True, exist_ok=True)
        git(run.tree, "worktree", "add", "--detach", str(path), "HEAD")
        self.prepare_worktree(run, path)

    def remove_resolve_worktree(self, path):
        if self.merge_in_progress(path):
            try:
                git(path, "merge", "--abort")
            except ValueError:
                pass
        if not path.exists():
            return
        try:
            git(self.root, "worktree", "remove", "--force", str(path))
        except ValueError:
            shutil.rmtree(path, ignore_errors=True)

    def merge_in_progress(self, path):
        if not path.exists():
            return False
        try:
            git(path, "rev-parse", "-q", "--verify", "MERGE_HEAD")
            return True
        except ValueError:
            return False

    def open_merge(self, path, branch, replay):
        try:
            if replay:
                git(path, "cherry-pick", "--no-commit", branch)
            else:
                git(path, "merge", "--no-ff", "--no-commit", branch)
        except ValueError:
            conflicts = git(path, "diff", "--name-only", "--diff-filter=U").splitlines()
            if not conflicts:
                raise
            return conflicts
        return []

    def finish_resolution(self, job, path, conflicted, replay):
        unmerged = git(path, "diff", "--name-only", "--diff-filter=U").splitlines()
        marked = []
        for rel in list(conflicted) + unmerged:
            file = path / rel
            if not file.is_file():
                continue
            text = file.read_text(errors="replace")
            if "<<<<<<<" in text or ">>>>>>>" in text:
                marked.append(rel)
        if unmerged or marked:
            self.remove_resolve_worktree(path)
            raise ValueError(
                f"Could not resolve {job['id']} because conflict markers remain. Branch {job['branch']} is unchanged."
            )
        run = self.open_run(job["run_id"])
        self.check_queue(run)
        if not is_ancestor(run.tree, git(path, "rev-parse", "HEAD")):
            raise ValueError("The checkout changed during resolution. Resume to retry on the new base.")
        claim = next((c for c in claims_of(run.state) if c["id"] == job["id"]), None)
        if replay:
            if not claim or not self.claim_ready(run, claim):
                raise ValueError("The worker branch changed during replay. Review it before resuming.")
            # A conflict resolution may combine content, never rewrite the worker's evidence.
            git(path, "diff", "--cached", "--quiet", job["branch"], "--", *run.paths(job["id"]))
            git(path, "commit", "-C", job["branch"])
            # Pin the exact replay before publishing it, including across a crash.
            claim = dict(claim, replayCommit=git(path, "rev-parse", "HEAD"))
            self.write_claim(run, claim)
        elif self.merge_in_progress(path):
            git(path, "commit", "-m", f"Merge park {job['id']}")
        tip = git(path, "rev-parse", "HEAD")
        self.merge_tip(run, tip, job["id"])
        run.reconcile()
        if claim and claim["id"] in run.done:
            self.retire_worktree(claim)
        elif claim:
            self.remove_resolve_worktree(path)
            raise ValueError(
                f"Could not resolve {job['id']} because its receipt is not on HEAD. Branch {job['branch']} is unchanged."
            )
        self.remove_resolve_worktree(path)

    def merge_tip(self, run, tip, park_id):
        try:
            git(run.tree, "merge", "--ff", "-m", f"Merge park {park_id}", tip)
        except ValueError as error:
            if not self.merge_in_progress(run.tree):
                raise
            git(run.tree, "merge", "--abort")
            raise MergeConflict(f"Merge conflict while integrating park {park_id}.") from error

    def fail_resolution(self, job, error):
        with self.git_lock:
            try:
                run = self.open_run(job["run_id"])
            except ValueError:
                return
            claim = next((c for c in claims_of(run.state) if c["id"] == job["id"]), None)
            if not claim:
                return
            self.skipped.add(claim["id"])
            updated = dict(claim)
            updated["hold"] = str(error)
            self.write_claim(run, updated)

    def retire_worktree(self, claim):
        rel = claim.get("worktree")
        if rel:
            path = self.root / rel
            if path.exists():
                try:
                    git(self.root, "worktree", "remove", "--force", str(path))
                except ValueError:
                    pass
        branch = claim.get("branch")
        if branch:
            try:
                git(self.root, "branch", "-D", branch)
            except ValueError:
                pass
