"""Export one paused run with its Git history and portable research notes."""

import os
import tempfile
import zipfile
from pathlib import Path

from runs import claims_of, git, relative


def resume_report(run, head):
    pending = run.remaining()
    next_park = (
        f"Next park is {pending[0]['name']} (`{pending[0]['id']}`)."
        if pending
        else "Active queue finished."
    )
    lines = [
        "# Park research handoff",
        "",
        run.spec["prompt"],
        "",
        f"{len(run.done)} of {len(run.rows)} starting records processed. {len(pending)} remain. {next_park}",
        "",
        f"Started at `{run.spec['startRevision']}`. Current tip is `{head}`.",
    ]
    if run.state.get("weekly"):
        reading = run.state["weekly"]
        lines += [
            "",
            f"Last Codex seven-day reading was {reading['remaining']}% remaining at {reading['at']}.",
        ]
    if run.state.get("blocker"):
        lines += ["", run.state["blocker"]]
    for category, heading in ((None, "Completed parks"), ("historical", "Historical parks"), ("waterparks", "Primarily water parks")):
        lines += ["", "## " + heading, ""]
        for row in run.rows:
            key = row["id"]
            receipt = run.done.get(key)
            if not receipt or receipt.get("backlog") != category:
                continue
            ledger = (run.root / receipt["ledger"]).relative_to(run.folder)
            lines.append(f"- [{row['name']}]({ledger}) · `{key}` · `{receipt['commit'][:12]}`")
    return "\n".join(lines) + "\n"


def interrupted_claim(run, claim, head):
    root = run.tree
    rel = claim.get("worktree")
    tree = run.root / rel if rel else root
    if not rel and (claim.get("base") != head or git(root, "status", "--porcelain")):
        return True
    branch = claim.get("branch")
    if branch:
        try:
            tip = git(root, "rev-parse", "--verify", branch)
        except ValueError:
            tip = claim.get("base")
        if tip != claim.get("base"):
            return True
    return any((tree / path).exists() for path in run.paths(claim["id"]))


def export(run):
    root = run.root
    head = git(run.tree, "rev-parse", "HEAD")
    for claim in claims_of(run.state):
        if interrupted_claim(run, claim, head):
            raise ValueError(
                "The interrupted park has partial work. Finish or reconcile it before exporting."
            )
    base = None
    # A fresh clone of origin already has this ancestry. With no shared origin
    # reference, include the entire HEAD history, including an unpushed start.
    for ref in ("refs/remotes/origin/HEAD", "refs/remotes/origin/main"):
        try:
            base = git(run.tree, "merge-base", head, ref)
            break
        except ValueError:
            pass
    target = relative(root, ".oadb-agent/handoffs")
    target.mkdir(parents=True, exist_ok=True)
    archive = target / (run.spec["id"] + "-" + head[:12] + ".zip")
    with tempfile.TemporaryDirectory(dir=target) as tmp:
        staging = Path(tmp)
        with zipfile.ZipFile(staging / "export.zip", "w", allowZip64=True) as z:
            report = run.folder.relative_to(root) / "RESUME.md"
            z.writestr(str(report), resume_report(run, head))
            files = [run.folder / "run.json", run.state_file]
            files += [relative(root, r["ledger"]) for r in run.spec.get("imported", {}).values()]
            # Completed native ledgers and results travel in Git. Preserve existing
            # Markdown backlogs that reference queued IDs or names, including ignored notes.
            terms = [s.casefold() for r in run.rows for s in (r["id"], r["name"])]
            for path in (run.tree / ".oadb-agent/research-notes").glob("*.md"):
                if path.is_symlink():
                    continue
                body = relative(root, path.relative_to(root)).read_text().casefold()
                if any(t in body or t in path.stem.casefold() for t in terms):
                    z.write(path, str(path.relative_to(run.tree)), compress_type=zipfile.ZIP_DEFLATED)
            for path in files:
                z.write(path, str(path.relative_to(root)), compress_type=zipfile.ZIP_DEFLATED)
            if base != head:
                args = ["bundle", "create", staging / "research.bundle", "HEAD"]
                if base:
                    args.append("^" + base)
                git(run.tree, *args)
                z.write(staging / "research.bundle", "research.bundle")
            z.writestr(
                "HANDOFF.txt",
                f"OADB Park Desk v1\nRun: {run.spec['id']}\nHEAD: {head}\n"
                f"Shared Git prerequisite: {base or 'none'}\n"
                "Extract this archive outside the destination checkout. Use a clean OADB checkout.\n"
                "If research.bundle exists, run git fetch /path/to/research.bundle HEAD there.\n"
                f"Create a local branch at the supplied tip: git switch -c park-desk-{run.spec['id']} {head}\n"
                "Copy the extracted .oadb-agent directory into that checkout, preserving its relative paths.\n"
                "Launch Park Desk, open the checkout, select the saved run and check its next park.\n"
                "Install checkout dependencies for pnpm check. Connect a locally signed-in provider, then resume.\n",
            )
        os.replace(staging / "export.zip", archive)
    return str(archive.relative_to(root))
