"""Single checkout, one worker, and explicit operator actions."""

import json
import re
import subprocess
import tempfile
import threading
from datetime import datetime, timezone
from pathlib import Path

from handoff import export
from providers import HINT, antigravity_usage, codex_quota, connect, grok_quota
from runs import (
    CONTINUATION,
    RUNS,
    SKILL,
    US,
    Run,
    checkout,
    create,
    exclusive,
    git,
    imported,
    inventory,
    now,
    save,
    tsv,
)


def status_note(run):
    """The worker's current question and when it was written, or empty strings."""
    path = run.folder / "status.txt"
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


def checklist_question(run):
    """Label of the checklist item the worker has marked in progress."""
    claim = run.state.get("claim") or {}
    key = claim.get("id")
    if not key:
        return ""
    for items in run.checklist(key).values():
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


def worker_prompt(run, row, base, resume=False):
    marker, ledger = run.paths(row["id"])
    status = run.folder.relative_to(run.root) / "status.txt"
    notes = run.root / ".oadb-agent/research-notes"
    terms = [row["id"], row["name"].casefold()]
    relevant = []
    if notes.is_dir():
        for p in sorted(notes.glob("*.md")):
            body = p.read_text(errors="replace").casefold()
            if any(t in body or t in p.stem for t in terms):
                relevant.append(str(p.relative_to(run.root)))
    prompt = f"""Research one OADB starting park. Read AGENTS.md and {SKILL} and its applicable references.
Original operator instruction: {run.spec["prompt"]}
Assigned starting row: {json.dumps(row, ensure_ascii=False)}
Frozen queue and prior receipt index: {run.folder.relative_to(run.root)}/run.json and state.json in the same directory.
Relevant prior notes: {json.dumps(relevant)}. Search the checkout's research notes and prior ledgers by aliases and retained IDs too.
Inspect Git status and preserve unrelated edits. Inspect partial work for this assignment before continuing after interruption.
At the start, send a single line beginning "Research tools:" naming the browsing, source-opening, repository and Commons tools actually available in this session. Identify any missing capability and use available equivalents. If missing capabilities prevent a complete audit, report the blocker and leave the result unfinished.
As soon as the assignment starts, and again whenever the question changes, overwrite {status} with one sentence: the question you are trying to answer. Do not name the file, command, or search. Example: "Whether the park is still operating, or only closed for the season." The desk shows that sentence instead of your commands. Keep it to a single line and do not stage or commit it.
First check the park's identity, operating status and how the operator presents the whole venue. Apply this queue priority before the original instruction's full audit:
- If reliable evidence confirms the park permanently stopped operating, defer it to "historical". Seasonal closures, temporary shutdowns and renamed parks that continue operating do not qualify.
- Otherwise, if the operator primarily presents the whole park as a water park, defer it to "waterparks", even if it has some dry rides. A water area inside a broader amusement park alone does not qualify. Continue normal research when evidence is inconclusive.
- For a deferral, set the assigned park record to draft: true, including if previously published. Record the reason, source URL and remaining research in its ledger. Stop before the ride inventory or publication audit. Follow the shared checks and commit steps below, adding "backlog" with the selected value to the result and leaving "merges" empty.
For a park continuing to a full audit:
Immediately create or update a "## Research checklist" section in {ledger}, before the ride roster is known. Under "### Park research" list identity, operating status, and the deferral decision first, then add other park-research checks as they become concrete. Once the initial roster is known, add "### Rides" with each named current or former attraction. Group other concrete assignments under headings such as "### Relocations". Include applicable final checks. Use one plain-text Markdown task per line: "- [ ] Item" for queued, "- [~] Item" for in progress, "- [x] Item" for reviewed with an outcome documented in the ledger, or "- [!] Item — reason" for blocked work. Mark the active item in progress when you start it. Update the ledger on disk as you start and finish each item or small batch, and add newly discovered work. On resume reconcile the existing checklist with the evidence and partial edits. Keep the checklist in the final ledger.
Verify operating status, current and former attractions, transfers and other in-scope facts. Open eligible sources, apply verified edits, publish eligible records, and document evidence, draft holds and unresolved leads. Follow the skill's publication and merge rules. Research a transfer dependency without adding it to the starting queue. Audit only this park, including a confirmed duplicate of it.
Write {ledger} as a human-readable ledger covering reviewed IDs, inventory, applied or unchanged findings, URLs, publication decisions, holds, leads, merge evidence, and check results. Reconcile the research backlog and include outstanding evidence in the ledger for handoff.
For either outcome, after applicable checks pass (pnpm check after content changes), write {marker} as JSON:
{{"parkId":"{row["id"]}","complete":true,"base":"{base}","merges":[]}}
Each confirmed merge entry has "retired" and "retained" in collection/id form. Include a second starting park in the same merge only if its entire scope is resolved. Include every merge supported by this audit.
Stage only the assignment's changes. Force-add the exact ledger and result paths in the ignored run folder, plus relevant changed research backlog files. Run git diff --cached --check. Commit locally once, with parent {base}. A no-content-change audit still commits the ledger and result. Leave the commit unpushed. End the turn after this park. The GUI owns the queue, receipts and state.json."""
    if resume:
        prompt = (
            "This session is resumed after an interruption. Continue from the conversation and the files already on disk. "
            "Do not restart completed research or repeat source reads whose results are already in the conversation.\n\n"
            + prompt
        )
    return prompt


def always_approve(provider, data):
    return provider == "Grok Build" and data.get("alwaysApprove") is True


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


class Desk:
    def __init__(self, root):
        self.root = checkout(root)
        self.run = self.preview = None
        self.preview_quota = {}
        self.busy = self.error = self.tool = self.question = self.pending = None
        self.permission_seq = 0
        self.tools, self.commands, self.connection = [], [], {}
        self.pause = threading.Event()
        self.condition = threading.Condition(threading.RLock())
        self.thread = None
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
            elif kind == "tool":
                title = value["title"] if isinstance(value, dict) else value
                if title not in self.tools:
                    self.tools = (self.tools + [title])[-12:]

    def permission(self, params):
        with self.condition:
            self.permission_seq += 1
            tool = params.get("toolCall") or {}
            request = {
                "id": str(self.permission_seq),
                "title": tool.get("title") or "Tool permission",
                "options": permission_options(params.get("options")),
                "detail": tool.get("rawInput"),
            }
            self.pending = request
            self.condition.wait_for(lambda: "choice" in request, timeout=1800)
            if self.pending is request:
                self.pending = None
            choice = request.get("choice")
            if not choice:
                return {"outcome": {"outcome": "cancelled"}}
            return {"outcome": {"outcome": "selected", "optionId": choice}}

    def snapshot(self):
        with self.condition:
            run = self.run
            queue = run.rows if run else (self.preview or {}).get("rows", [])
            done = run.done if run else (self.preview or {}).get("legacy", {})
            backlogs = {key: receipt["backlog"] for key, receipt in done.items() if "backlog" in receipt}
            remaining = [r for r in queue if r["id"] not in done]
            state = dict(run.state if run else self.preview_quota)
            claim = state.get("claim", {})
            active = claim.get("id") if self.busy == "Researching" else None
            return {
                "root": str(self.root),
                "runs": sorted(
                    (p.parent.name for p in (self.root / RUNS).glob("*/run.json")), reverse=True
                ),
                "id": run.spec["id"] if run else None,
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
                "active": active,
                "checklist": run.checklist(claim["id"]) if claim else {},
                "activity": self.activity_view(run),
                "next": next((r for r in remaining if r["id"] != active), None),
                "state": state,
                "busy": self.busy,
                "error": self.error,
                "pausing": self.pause.is_set(),
                "permission": permission_view(self.pending),
                "connection": self.connection,
                "tools": self.tools,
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

    def action(self, action, data):
        with self.condition:
            if action == "permission":
                pending = self.pending
                choice = data.get("choice")
                request_id = data.get("requestId")
                option_ids = {option["optionId"] for option in pending["options"]} if pending else set()
                stale = (
                    not pending
                    or (request_id not in (None, "") and request_id != pending["id"])
                    or (choice and choice not in option_ids)
                )
                if stale:
                    raise ValueError("This permission request has expired.")
                pending["choice"] = choice
                self.condition.notify_all()
                return
            if action == "pause" and self.busy == "Researching":
                self.pause.set()
                return
            if self.busy:
                raise ValueError(f"{self.busy} is in progress.")
            labels = {
                "workspace": "Opening checkout",
                "open": "Reconciling",
                "preview": "Planning",
                "export": "Exporting handoff",
                "save": "Saving run",
                "connect": "Connecting",
                "start": "Researching",
                "new": "New run",
            }
            if action not in labels:
                raise ValueError("Unknown action.")
            self.busy, self.error = labels[action], None
            self.pause.clear()
            self.exported = None
            self.thread = threading.Thread(target=self.perform, args=(action, data), daemon=True)
            self.thread.start()

    def perform(self, action, d):
        try:
            if action == "workspace":
                self.root = checkout(d["root"])
                self.run = self.preview = None
                self.preview_quota = {}
                self.connection = {}
            elif action == "new":
                self.run = self.preview = None
                self.preview_quota = {}
            elif action == "open":
                self.run = self.preview = None
                with exclusive(self.root):
                    run = Run(self.root, d["id"])
                    run.reconcile()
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
                    )
                    if provider == "Grok Build":
                        run.state["alwaysApprove"] = always_approve(provider, d)
                    else:
                        run.state.pop("alwaysApprove", None)
                    run.state.update(settings)
                    run.reconcile()
                    self.run, self.preview = run, None
            elif action == "connect":
                self.reset_connection(d["provider"])
                with connect(
                    d["provider"],
                    self.root,
                    self.event,
                    self.permission,
                    always_approve=always_approve(d["provider"], d),
                ):
                    pass
                if self.run and d["provider"] in ("Codex", "Antigravity", "Grok Build"):
                    with exclusive(self.root):
                        self.run = Run(self.root, self.run.spec["id"])
                        self.run.reconcile()
                        if d["provider"] == "Grok Build":
                            self.run.state["alwaysApprove"] = always_approve(d["provider"], d)
                            self.run.write()
                        self.quota(self.run, d)
                elif d["provider"] in ("Antigravity", "Grok Build"):
                    self.quota(None, d)
            elif action == "export":
                if not self.run:
                    raise ValueError("Open a saved run before exporting.")
                with exclusive(self.root):
                    self.run = Run(self.root, self.run.spec["id"])
                    self.run.reconcile()
                    self.exported = export(self.run)
            elif action == "start":
                if not self.run:
                    raise ValueError("Save or open a run first.")
                with exclusive(self.root) as fd:
                    run = Run(self.root, self.run.spec["id"])
                    run.reconcile()
                    self.run = run
                    self.work(run, d, fd)
        except Exception as e:  # noqa: BLE001 — surface errors at the GUI thread boundary.
            self.error = str(e) or type(e).__name__
        finally:
            with self.condition:
                self.busy = None
                self.pending = None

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
                always_approve=always_approve(d["provider"], d),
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
        try:
            if codex:
                state["weekly"] = codex_quota(self.root)
                windows = {"Weekly": state["weekly"]}
            elif grok:
                state["grokUsage"] = grok_quota(self.root)
                period = state["grokUsage"]["period"]
                windows = {period: state["grokUsage"]}
                cutoff = state.get("grokCutoff")
                limits = {} if cutoff is None else {period: cutoff}
            else:
                state["antigravityUsage"] = antigravity_usage(self.root)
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

    def work(self, run, d, fd):
        provider = d["provider"]
        self.reset_connection(provider)
        mode = None if provider == "Grok Build" else d.get("mode")
        run.state.update(provider=provider, model=d.get("model"), mode=mode, blocker=None)
        if provider == "Grok Build":
            run.state["alwaysApprove"] = always_approve(provider, d)
        else:
            run.state.pop("alwaysApprove", None)
        run.write()
        try:
            self.quota(run, d)
            while run.remaining() and not self.pause.is_set():
                row = run.remaining()[0]
                base = git(self.root, "rev-parse", "HEAD")
                claim = run.state.get("claim")
                if claim and (claim["id"] != row["id"] or claim["base"] != base):
                    raise ValueError(
                        "Interrupted assignment differs from HEAD. Inspect the partial commit and recover its ledger and result before resuming."
                    )
                resume_id = None
                if claim and claim.get("provider") == provider and claim.get("sessionId"):
                    resume_id = claim["sessionId"]
                try:
                    with connect(
                        provider,
                        self.root,
                        self.event,
                        self.permission,
                        fd,
                        resume_id,
                        always_approve=always_approve(provider, d),
                    ) as agent:
                        agent.select("model", d.get("model"))
                        agent.select("mode", mode)
                        if self.pause.is_set():
                            break
                        run.state["claim"] = {
                            "id": row["id"],
                            "base": base,
                            "provider": provider,
                            "at": now(),
                            "sessionId": agent.sid,
                        }
                        run.write()
                        if not agent.resumed:
                            with self.condition:
                                self.tool = self.question = None
                            try:
                                (run.folder / "status.txt").unlink()
                            except OSError:
                                pass
                        reply = agent.prompt(worker_prompt(run, row, base, resume=agent.resumed))
                except Exception:
                    run.reconcile()
                    if row["id"] in run.done:
                        self.quota(run, d)
                    raise
                run.reconcile()
                if row["id"] not in run.done:
                    # Provider prose can include private tool output. Keep it in the UI only.
                    self.error = (
                        reply[-600:] or "The provider returned without a committed receipt."
                    )
                    raise ValueError(
                        "Park unfinished. Inspect the ledger, partial edits and available research tools."
                    )
                self.quota(run, d)
        except Exception as e:
            # ACP errors can contain provider-local paths or conversation fragments.
            # Only a coordinator-owned status belongs in the portable run.
            if run.state.get("claim"):
                run.state["blocker"] = (
                    f"Unfinished park {run.state['claim']['id']}. Inspect partial work and reconnect. "
                    + HINT[provider]
                )
            else:
                run.state["blocker"] = (
                    str(e) if "quota" in str(e).lower() else "Review the checkout and retry."
                )
            run.write()
            if self.error:
                raise ValueError(f"{e} {self.error}") from e
            raise
