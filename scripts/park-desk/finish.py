"""Validate and commit one Park Desk assignment in its dedicated worktree."""
import argparse
import collections
import re
import subprocess
import sys
from pathlib import Path

from desk import check_git_operation
from progress import INITIAL, TASK, assignment, escalation_path, inventory, refresh, write_text
from runs import git, relative, save

SUMMARY = "## Assignment summary"
ALLOWED = re.compile(
    r"src/content/[A-Za-z]+/[\w.-]+\.json|public/uploads/[\w.-]+\.(?:jpg|jpeg|webp|png|avif|gif)"
    r"|\.oadb-agent/(?:research-notes|reports/unmatched-rides)/[\w.-]+\.md",
    re.I,
)


def changes(root, artifacts):
    # Include deletions and staged files. Never silently commit an unrelated index.
    paths = set(git(root, "diff", "--name-only", "--no-renames", "HEAD").splitlines())
    staged = set(git(root, "diff", "--cached", "--name-only", "--no-renames").splitlines())
    if staged - paths:
        raise ValueError("Staged changes differ from the worktree. Inspect the index before finishing.")
    paths.update(git(root, "ls-files", "--others", "--exclude-standard").splitlines())
    paths -= {str(p) for p in artifacts}
    for path in sorted(paths):
        if not ALLOWED.fullmatch(path) or (root / path).is_symlink():
            raise ValueError(f"Unexpected assignment file: {path}. Review the worktree before finishing.")
    return sorted(paths)


def review(root, run, key, text, backlog):
    findings = text.partition("\n## Findings\n")[2].strip()
    if not findings:
        raise ValueError("Add the research conclusions under ## Findings.")
    if backlog and not re.search(r"https?://\S+", findings):
        raise ValueError("Include the source URL for deferral under ## Findings.")
    records = [] if backlog else list(inventory(root, key))
    if not backlog and refresh(text, records) != text:
        raise ValueError("Sync the checklist and review newly discovered records.")
    checklist = text.partition("## Research checklist\n")[2].split("\n## ", 1)[0]
    items = {m[2]: m[1].lower() for line in checklist.splitlines() if (m := TASK.match(line))}
    missing = [k for k in INITIAL if items.get(k) != "x"]
    if not backlog:
        missing.extend(item["label"] for group in run.checklist(key, root).values()
                       for item in group if item["status"] in ("Queued", "In progress"))
        missing.extend(line for line in checklist.splitlines() if line.startswith("- [!]") and " — " not in line)
    if missing:
        raise ValueError("Review outstanding tasks or document blockers: " + ", ".join(missing[:6]))
    return records


def summary(root, records, paths, payload):
    lines = [SUMMARY, "", f"Assignment base `{payload['base']}`."]
    if "backlog" in payload:
        lines.append("Deferred to " + payload["backlog"] + ".")
    else:
        status = collections.Counter(r.get("status", "unspecified") for group, r in records if group == "Rides")
        counts = ", ".join(f"{n} {s}" for s, n in sorted(status.items()))
        lines.append(f"Attractions at this park: {sum(status.values())} ({counts or 'none'}). "
                     f"Transfers to other parks: {len(records) - sum(status.values())}.")
    for pair in payload["merges"]:
        lines.append(f"Merged `{pair['retired']}` into `{pair['retained']}`.")
    counts = collections.defaultdict(collections.Counter)
    for line in git(root, "diff", "--cached", "--no-renames", "--name-status").splitlines():
        action, name = line.split("\t", 1)
        if name in paths:
            counts[str(Path(name).parent)][action] += 1
    for folder, count in sorted(counts.items()):
        lines.append(f"- `{folder}` — {count['A']} added, {count['M']} modified, {count['D']} deleted")
    if not counts:
        lines.append("No changes outside this ledger and result.")
    if any(p.startswith(("src/", "public/")) for p in paths):
        lines.append("\n`pnpm check` passed.")
    return "\n".join(lines) + "\n"


def finish(root, backlog=None, merges=()):
    check_git_operation(root)
    run, claim = assignment(root)
    key = claim["id"]
    if escalation_path(root, run, key).exists() and key not in run.state.get("escalations", {}):
        raise ValueError("Escalation requested. End this turn and leave the assignment uncommitted.")
    marker, ledger = run.paths(key)
    if any((root / p).is_symlink() or relative(root, p) != root / p for p in (ledger, marker)):
        raise ValueError("Expected regular assignment files in this worktree.")
    path = relative(root, ledger)
    original = path.read_text()
    text = original.split("\n" + SUMMARY + "\n", 1)[0].rstrip() + "\n"
    if backlog and merges:
        raise ValueError("A deferral cannot include merges.")
    payload = {"parkId": key, "complete": True, "base": claim["base"],
               "merges": [{"retired": old, "retained": new} for old, new in merges]}
    if backlog:
        payload["backlog"] = backlog
    paths = changes(root, (marker, ledger))
    records = review(root, run, key, text, backlog)
    if paths:
        git(root, "add", "-A", "--", *paths)
    tree = git(root, "write-tree")
    run.verify_disposition(key, payload, claim["base"], tree)
    if any(p.startswith(("src/", "public/")) for p in paths):
        subprocess.run(["pnpm", "check"], cwd=root, check=True)
    if (assignment(root)[1] != claim or git(root, "write-tree") != tree
            or path.read_text() != original or changes(root, (marker, ledger)) != paths):
        raise ValueError("Assignment or index changed during checks. Review and retry.")
    if paths:
        git(root, "diff", "--quiet", "--", *paths)
    write_text(path, text + "\n" + summary(root, records, paths, payload))
    save(relative(root, marker), payload)
    git(root, "add", "--", ledger, marker)
    # Git sends whitespace diagnostics to stdout. Leave them visible for repair.
    subprocess.run(["git", "diff", "--cached", "--check"], cwd=root, check=True)
    git(root, "commit", "-m", f"Review {key} for Park Desk")
    commit = git(root, "rev-parse", "HEAD")
    run.verify_result(key, commit)
    print(f"Committed {key} locally at {commit}.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--defer", choices=["historical", "waterparks"])
    parser.add_argument("--merge", nargs=2, action="append", default=[], metavar=("RETIRED", "RETAINED"))
    args = parser.parse_args()
    finish(Path.cwd(), args.defer, args.merge)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError) as exc:
        sys.exit(str(exc))
