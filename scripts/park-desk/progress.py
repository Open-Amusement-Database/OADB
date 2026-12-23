"""Edit the current worker's Markdown checklist without owning coordinator state."""
import argparse
import json
import os
import re
import sys
import tempfile
from pathlib import Path

from runs import Run, claims_of, git, relative, stable

INITIAL = {
    "identity": "Resolve park identity and duplicates",
    "status": "Verify operating status",
    "disposition": "Check for permanent closure or a primarily water park",
}
FULL = {
    "park": "Review park facts, history and related records",
    "roster": "Reconcile current and former attractions with independent sources",
    "images": "Review Commons candidates and historical placements",
    "publication": "Decide publication and document holds",
    "backlog": "Reconcile outstanding leads and research notes",
}
TASK = re.compile(r"^- \[([ xX~!])\] `([^`]+)` (.*)$")
STATES = {"queued": " ", "active": "~", "reviewed": "x", "blocked": "!"}


def assignment(root):
    branch = git(root, "branch", "--show-current")
    match = re.fullmatch(r"(?:codex/park-desk/([a-z0-9-]+)|park-desk/([a-z0-9-]+)/([a-z0-9-]+))", branch)
    if not match:
        raise ValueError("Run from the assigned queue or worker worktree.")
    run = Run(root, match[1] or match[2])
    claims = claims_of(run.state)
    if match[3]:
        claims = [c for c in claims if c.get("branch") == branch and c["id"] == match[3]]
    else:
        claims = [c for c in claims if not c.get("worktree") and not c.get("branch")]
    if len(claims) != 1 or claims[0]["id"] not in run.ids:
        raise ValueError("Expected one current assignment for this branch.")
    claim = claims[0]
    if git(root, "rev-parse", "HEAD") != claim["base"]:
        raise ValueError("The branch moved since assignment. Check the receipt before continuing.")
    return run, claim


def write_text(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile("w", dir=path.parent, encoding="utf-8", delete=False) as f:
        f.write(text)
    os.replace(f.name, path)


def escalation_path(root, run, key):
    return root / run.folder.relative_to(run.root) / f"escalate-{stable(key)}.txt"


def request_escalation(run, key, reason):
    if run.state.get("provider") != "Codex" or not run.state.get("escalationModel"):
        raise ValueError("Escalation is off for this queue.")
    path = escalation_path(run.root, run, key)
    if key in run.state.get("escalations", {}) or path.exists():
        raise ValueError("This park already has an escalation request.")
    reason = " ".join((reason or "").split())
    if not 1 <= len(reason) <= 500:
        raise ValueError("Give a reason of 1–500 characters with --reason.")
    write_text(path, reason + "\n")


def tasks(items):
    return "".join(f"- [ ] `{key}` {label}\n" for key, label in items.items())


def start_ledger(root, run, row):
    path = relative(root, run.paths(row["id"])[1])
    if not path.exists():
        write_text(path, f"# {row['name']} (`{row['id']}`)\n\n## Research checklist\n\n"
                   "### Park research\n" + tasks(INITIAL) + "\n## Findings\n")


def inventory(root, key):
    """Include draft attractions and both ends of a documented relocation."""
    for path in sorted((root / "src/content/attractions").glob("*.json")):
        data = path.read_bytes()
        if key.encode() not in data:
            continue
        record = json.loads(data)
        group = attraction_group(record, key)
        if group:
            yield group, record


def attraction_group(record, key):
    if record.get("parkId") == key:
        return "Rides"
    if any(c.get("path") == "parkId" and key in (c.get("oldValue"), c.get("newValue"))
           for event in record.get("history", []) for c in event.get("changes", [])):
        return "Relocations"
    return None


def refresh(text, records):
    section = re.search(r"(?ms)^## Research checklist\s*\n.*?(?=^##? |\Z)", text)
    if not section:
        raise ValueError("Restore the Research checklist heading before syncing.")
    body = section[0].rstrip()
    known = {m[2] for line in body.splitlines() if (m := TASK.match(line))}
    groups = {"Park research": dict(FULL), "Rides": {}, "Relocations": {}}
    for group, record in records:
        groups[group]["attractions/" + record["id"]] = " ".join(record["name"].split())
    for name, items in groups.items():
        new = tasks({k: v for k, v in items.items() if k not in known})
        if not new:
            continue
        heading = "### " + name
        if heading not in body.splitlines():
            body += "\n\n" + heading
        pos = body.index(heading) + len(heading)
        body = body[:pos] + "\n" + new.rstrip() + body[pos:]
    return text[:section.start()] + body + "\n\n" + text[section.end():]


def update(text, action, keys, reason=None):
    if action == "blocked" and not (reason or "").strip():
        raise ValueError("Give a reason with --reason.")
    pending = set(keys)
    lines = text.splitlines()
    inside = False
    for i, line in enumerate(lines):
        if line.startswith(("# ", "## ")):
            inside = line == "## Research checklist"
        match = TASK.match(line)
        if not inside or not match:
            continue
        key = match[2]
        short = key.removeprefix("attractions/")
        if key not in pending and (short not in pending or short in INITIAL or short in FULL):
            continue
        pending.difference_update((key, short))
        label = match[3].partition(" — blocked: ")[0]
        if action == "blocked":
            label += " — blocked: " + " ".join(reason.split())
        lines[i] = f"- [{STATES[action]}] `{key}` {label}"
    if pending:
        raise ValueError("Unknown task IDs. Sync or check " + ", ".join(sorted(pending)))
    return "\n".join(lines) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["sync", "escalate", *STATES])
    parser.add_argument("ids", nargs="*")
    parser.add_argument("--reason")
    args = parser.parse_args()
    root = Path.cwd()
    run, claim = assignment(root)
    if args.action == "escalate":
        if args.ids:
            parser.error("escalate takes no task IDs")
        request_escalation(run, claim["id"], args.reason)
        print("Escalation requested. End this turn now and leave the assignment uncommitted.")
        return
    path = relative(root, run.paths(claim["id"])[1])
    text = path.read_text()
    if args.action == "sync":
        if args.ids:
            parser.error("sync takes no task IDs")
        text = refresh(text, inventory(root, claim["id"]))
    elif args.ids:
        text = update(text, args.action, args.ids, args.reason)
    else:
        parser.error("Supply task IDs.")
    write_text(path, text)
    print(path.relative_to(root))


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError) as exc:
        sys.exit(str(exc))
