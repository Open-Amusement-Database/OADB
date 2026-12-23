"""Portable park queues, historical import, and Git-backed completion."""

import csv
import fcntl
import hashlib
import json
import os
import re
import subprocess
import tempfile
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

RUNS = Path(".oadb-agent/park-runs")
HISTORY = Path(".oadb-agent/research-runs")
SKILL = ".agents/skills/oadb-research/SKILL.md"
US = HISTORY / "us-2026-11-27"
CONTINUATION = HISTORY / "fl-pa-oh-2026-11-28"


def now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def git(root, *args):
    p = subprocess.run(["git", *map(str, args)], cwd=root, capture_output=True, check=False)
    if p.returncode:
        raise ValueError(p.stderr.decode(errors="replace").strip() or f"Git failed: {args[0]}")
    return p.stdout.decode(errors="replace").strip()


def checkout(path):
    root = Path(path).expanduser().resolve(strict=True)
    if Path(git(root, "rev-parse", "--show-toplevel")) != root or not (root / SKILL).is_file():
        raise ValueError("Select the root of an OADB Git checkout with the research skill.")
    return root


def relative(root, value):
    path = Path(value)
    if path.is_absolute():
        raise ValueError("Use a repository-relative path.")
    resolved = (root / path).resolve()
    resolved.relative_to(root)
    return resolved


def stable(value):
    if not isinstance(value, str) or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", value):
        raise ValueError(f"Invalid stable ID: {value!r}")
    return value


def claims_of(state):
    claims = state.get("claims")
    if isinstance(claims, list):
        return [claim for claim in claims if isinstance(claim, dict) and claim.get("id")]
    claim = state.get("claim")
    if isinstance(claim, dict) and claim.get("id"):
        return [claim]
    return []


def store_claims(state, claims):
    claims = [claim for claim in claims if isinstance(claim, dict) and claim.get("id")]
    if claims:
        state["claims"] = claims
        state["claim"] = claims[0]
    else:
        state.pop("claims", None)
        state.pop("claim", None)


def sha(value):
    if not isinstance(value, str) or not re.fullmatch(r"[0-9a-f]{7,40}", value):
        raise ValueError("Expected a Git commit hash.")
    return value


def committed_records(root, revision, collection, key):
    # Record filenames may differ from the immutable ID.
    matches = subprocess.run(
        ["git", "grep", "-l", "-F", "-e", f'"{key}"', revision, "--", f"src/content/{collection}/*.json"],
        cwd=root, capture_output=True, text=True,
    )
    if matches.returncode not in (0, 1):
        raise ValueError(f"Cannot read {collection} at {revision}.")
    for blob in matches.stdout.splitlines():
        record = json.loads(git(root, "show", blob))
        if record.get("id") == key:
            yield record


def read(path):
    return json.loads(path.read_text())


def save(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode="w", dir=path.parent, delete=False) as f:
        json.dump(data, f, ensure_ascii=False, indent=2, allow_nan=False)
        f.write("\n")
        f.flush()
        os.fsync(f.fileno())
    os.replace(f.name, path)


@contextmanager
def exclusive(root, run_id=None):
    # Workers inherit their queue's lock. Only operations on the workspace share a lock.
    base = relative(root, RUNS if run_id is None else RUNS / stable(run_id))
    base.mkdir(parents=True, exist_ok=True)
    with (base / ".worker.lock").open("a") as f:
        try:
            fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            if run_id is None:
                raise ValueError("Another workspace operation is in progress. Try again when it finishes.")
            raise ValueError("Another Park Desk process owns this queue. Pause it before continuing.")
        yield f.fileno()


def tsv(path, receipts=False):
    with path.open(encoding="utf-8-sig", newline="") as f:
        header = f.readline().rstrip("\r\n").split("\t")
        f.seek(0)
        if receipts and "commit" not in header:
            if len(header) not in (2, 3) or not re.fullmatch(r"[0-9a-f]{7,40}", header[1]):
                raise ValueError(f"Expected park_id and commit in {path.name}.")
            return list(
                csv.DictReader(
                    f, delimiter="\t", fieldnames=["park_id", "commit", "weekly_remaining"]
                )
            )
        return list(csv.DictReader(f, delimiter="\t"))


def check_rows(rows):
    ids = [stable(r["id"]) for r in rows]
    if not ids or len(ids) != len(set(ids)):
        raise ValueError("The queue must contain distinct starting park IDs and at least one park.")
    return rows


def inventory(root):
    # Use the current records (including drafts). Historical state assignments fill
    # missing address regions where the original national queue established them.
    historic = root / US / "ordered.tsv"
    regions = {r["park_id"]: r["state"] for r in tsv(historic)} if historic.exists() else {}
    rows = []
    for file in sorted((root / "src/content/parks").glob("*.json")):
        item = read(file)
        addr = item["address"]
        rows.append(
            {
                "id": item["id"],
                "name": item["name"],
                "draft": item.get("draft", False),
                "country": addr["countryCode"],
                "locality": addr.get("locality", ""),
                "region": addr.get("region") or regions.get(item["id"], ""),
                "status": item.get("status", ""),
            }
        )
    return check_rows(rows)


class CommitResolver:
    """Match rebased historical commits by exact changed blobs, modes and paths."""

    def __init__(self, root):
        self.root = root
        self.subjects = {}
        self.reachable = set()
        self.cache = {}
        for line in git(root, "log", "--format=%H%x09%s", "HEAD").splitlines():
            rev, _, title = line.partition("\t")
            self.reachable.add(rev)
            self.subjects.setdefault(title, []).append(rev)

    def change(self, rev):
        """Commit subject and exact changes, independent of the commit and parent IDs."""
        return git(
            self.root, "diff-tree", "--root", "-r", "--format=%s", "--no-renames", "--no-abbrev", rev
        )

    def resolve(self, recorded):
        if recorded not in self.cache:
            old = git(self.root, "rev-parse", "--verify", sha(recorded) + "^{commit}")
            result = old
            if old not in self.reachable:
                expected = self.change(old)
                subject = git(self.root, "show", "-s", "--format=%s", old)
                candidates = [c for c in self.subjects.get(subject, []) if self.change(c) == expected]
                if len(candidates) != 1:
                    raise ValueError(
                        f"Cannot verify a reachable equivalent of {recorded}. Open a checkout with the audit commits."
                    )
                result = candidates[0]
            self.cache[recorded] = result
        return self.cache[recorded]


def imported(root, queue, receipt_paths, start):
    rows = check_rows(
        [
            {
                "id": r["park_id"],
                "name": r["name_at_start"],
                "region": r.get("state", ""),
                "country": r.get("country", ""),
            }
            for r in tsv(relative(root, queue))
        ]
    )
    ids = {r["id"] for r in rows}
    receipts = {}
    resolver = CommitResolver(root)
    for filename in receipt_paths:
        source = relative(root, filename)
        for r in tsv(source, receipts=True):
            key = stable(r.get("park_id") or r["starting_id"])
            if key not in ids:
                raise ValueError(f"{key} is outside the starting queue.")
            commit = resolver.resolve(r["commit"])
            ledger = relative(
                root, (source.parent / r.get("ledger", f"{key}.md")).relative_to(root)
            )
            if ledger.suffix.lower() != ".md":
                raise ValueError(f"Expected a Markdown park ledger for {key}.")
            body = ledger.read_bytes()
            if not body.strip():
                raise ValueError(f"Empty ledger for {key}")
            if key in receipts and receipts[key]["commit"] != commit:
                raise ValueError(f"Conflicting receipts for {key}")
            receipts[key] = {
                "commit": commit,
                "recordedCommit": r["commit"],
                "retainedId": stable(r.get("retained_id") or key),
                "ledger": str(ledger.relative_to(root)),
                "sha256": hashlib.sha256(body).hexdigest(),
            }
    return rows, receipts, resolver.resolve(start)


def create(root, prompt, rows, start, legacy=None, original=None):
    run_id = datetime.now(timezone.utc).strftime("%Y%m%d") + "-" + uuid.uuid4().hex[:10]
    folder = relative(root, RUNS / run_id)
    folder.mkdir(parents=True)
    manifest = {
        "version": 1,
        "id": run_id,
        "created": now(),
        "prompt": prompt,
        "startRevision": start,
        "rows": check_rows(rows),
    }
    if original:
        manifest["recordedStartRevision"] = original
    if legacy:
        # Keep only the ledgers selected by the import, independent of the old folders.
        for key, receipt in legacy.items():
            path = folder / "imported" / (key + ".md")
            path.parent.mkdir(exist_ok=True)
            body = relative(root, receipt["ledger"]).read_bytes()
            if hashlib.sha256(body).hexdigest() != receipt["sha256"]:
                raise ValueError(f"Ledger changed since preview: {key}")
            path.write_bytes(body)
            receipt["sourceLedger"] = receipt["ledger"]
            receipt["ledger"] = str(path.relative_to(root))
        manifest["imported"] = legacy
    save(folder / "run.json", manifest)
    return Run(root, run_id)


class Run:
    def __init__(self, root, run_id):
        self.root = root
        self.folder = relative(root, RUNS / stable(run_id))
        # Portable metadata stays in the checkout. Research and its Git history live in the queue.
        self.queue_path = relative(root, Path(".oadb-agent/queues") / run_id)
        self.tree = self.queue_path if (self.queue_path / ".git").is_file() else root
        self.spec = read(self.folder / "run.json")
        if self.spec["version"] != 1 or self.spec["id"] != run_id:
            raise ValueError("Unsupported run format or mismatched run directory.")
        self.rows = check_rows(self.spec["rows"])
        self.ids = {r["id"] for r in self.rows}
        self.state_file = self.folder / "state.json"
        self.state = read(self.state_file) if self.state_file.exists() else {}
        self.done = {}

    @property
    def branch(self):
        return "codex/park-desk/" + self.spec["id"]

    def saved_count(self):
        return len(self.ids.intersection(self.state.get("receipts", {})))

    def write(self):
        save(self.state_file, self.state)

    def paths(self, key):
        base = self.folder.relative_to(self.root)
        return base / "results" / (stable(key) + ".json"), base / "ledgers" / (key + ".md")

    def checklist(self, key, root=None):
        """Read the current assignment’s optional checklist from its working ledger."""
        _, ledger = self.paths(key)
        groups = {}
        try:
            path = (root or self.tree) / ledger
            if not path.is_file():
                return groups
            section = False
            group = "Research items"
            statuses = {" ": "Queued", "~": "In progress", "x": "Reviewed", "!": "Blocked"}
            with path.open(encoding="utf-8", errors="replace") as f:
                for line in f:
                    line = line.strip()
                    if line.startswith(("# ", "## ")):
                        if section:
                            break
                        section = line.casefold() == "## research checklist"
                    elif section and line.startswith("### "):
                        group = line[4:].strip()
                    elif section:
                        item = re.fullmatch(r"[-*] \[([ ~xX!])\]\s+(.+)", line)
                        if item:
                            groups.setdefault(group, []).append(
                                {"label": item[2], "status": statuses[item[1].lower()]}
                            )
        except (OSError, ValueError):
            # A worker can replace the file while a browser poll is reading it.
            return {}
        return groups

    def remaining(self):
        return [r for r in self.rows if r["id"] not in self.done]

    def verify_result(self, key, commit, *, checkpointed=False):
        marker, ledger = self.paths(key)
        payload = json.loads(git(self.tree, "show", f"{commit}:{marker}"))
        if payload["parkId"] != key or payload.get("complete") is not True:
            raise ValueError(f"Incomplete committed result for {key}")
        base = sha(payload["base"])
        parent = git(self.tree, "rev-parse", f"{commit}^")
        # A verified checkpoint binds the entire result commit. Replaying it can
        # change its parent while the immutable marker keeps the assignment base.
        if base != parent and not checkpointed:
            raise ValueError(
                f"The result for {key} must be in one commit directly after its assignment base."
            )
        ledger_text = git(self.tree, "show", f"{commit}:{ledger}")
        if not ledger_text:
            raise ValueError(f"Missing committed ledger for {key}")
        for path in (marker, ledger):
            blob = git(self.tree, "rev-parse", f"{commit}:{path}")
            if (
                git(self.tree, "rev-parse", "--verify", f"HEAD:{path}") != blob
                or git(self.tree, "hash-object", "--", path) != blob
            ):
                raise ValueError(f"Restore the committed {path} before continuing.")
        changed = git(
            self.tree, "diff-tree", "-r", "--name-only", "--no-commit-id", commit
        ).splitlines()
        if str(ledger) not in changed or str(marker) not in changed:
            raise ValueError(f"Commit the ledger and result together for {key}.")
        resolved, receipt = self.verify_disposition(key, payload, parent, commit)
        receipt.update(commit=commit, ledger=str(ledger), result=str(marker))
        return resolved, receipt

    def verify_disposition(self, key, payload, parent, commit):
        """Check the staged tree before commit and the committed tree on recovery."""
        merges = payload["merges"]
        if not isinstance(merges, list):
            raise TypeError("Expected a list of confirmed merges.")
        receipt = {"merges": merges}
        if "backlog" in payload:
            backlog = payload["backlog"]
            if backlog not in ("historical", "waterparks") or merges:
                raise ValueError(f"Invalid backlog disposition for {key}.")
            park = next(committed_records(self.tree, commit, "parks", key), {})
            if park.get("draft") is not True:
                raise ValueError(f"Deferred park {key} must be a draft in its result commit.")
            receipt["backlog"] = backlog
        resolved = {key}
        for pair in merges:
            retired, retained = pair["retired"], pair["retained"]
            for ref in (retired, retained):
                collection, entity = ref.split("/")
                stable(entity)
                if not re.fullmatch(r"[a-zA-Z]+", collection):
                    raise ValueError("Invalid merge collection.")
            # File stems can differ from immutable IDs. Verify actual record IDs.
            for ref, rev, expected in (
                (retired, parent, True),
                (retired, commit, False),
                (retained, commit, True),
            ):
                collection, entity = ref.split("/")
                present = any(committed_records(self.tree, rev, collection, entity))
                if present != expected:
                    raise ValueError(f"Merge disposition does not match the commit: {ref}")
            if retired.startswith("parks/") and retained.startswith("parks/"):
                pair_ids = {retired.split("/")[1], retained.split("/")[1]}
                if key in pair_ids:
                    resolved.update(pair_ids & self.ids)
        return resolved, receipt

    def reconcile(self):
        resolver = CommitResolver(self.tree)
        reachable = resolver.reachable
        recorded = self.state.get("receipts", {})
        claims = claims_of(self.state)
        replays = {c["id"]: c["replayCommit"] for c in claims if c.get("replayCommit")}
        if sha(self.spec["startRevision"]) not in reachable:
            raise ValueError(
                "Starting revision is missing from HEAD. Restore the run branch or fetch its bundle."
            )
        done = {}
        for key, receipt in self.spec.get("imported", {}).items():
            content = relative(self.root, receipt["ledger"]).read_bytes()
            if (
                key not in self.ids
                or receipt["commit"] not in reachable
                or not content.strip()
                or hashlib.sha256(content).hexdigest() != receipt["sha256"]
            ):
                raise ValueError(f"Restore the imported ledger and reachable commit for {key}.")
            done[key] = receipt
        results = self.folder.relative_to(self.root) / "results"
        log = git(
            self.tree,
            "log",
            "--full-history",
            "--reverse",
            "--format=commit:%H",
            "--name-only",
            "--diff-filter=A",
            "HEAD",
            "--",
            results,
        )
        for line in log.splitlines():
            if line.startswith("commit:"):
                rev = line[7:]
            elif line:
                key = stable(Path(line).stem)
                if key not in self.ids or Path(line) != self.paths(key)[0]:
                    raise ValueError(f"Unexpected result path {line}")
                # A worker based on pre-rebase history can bring both copies into HEAD.
                # Verify the checkpointed commit below, regardless of Git's traversal order.
                saved = recorded.get(key)
                if saved in reachable and rev != saved:
                    if resolver.change(rev) != resolver.change(saved):
                        raise ValueError(f"Multiple completion records for {key}")
                    continue
                keys, receipt = self.verify_result(
                    key, rev, checkpointed=key in recorded or replays.get(key) == rev
                )
                if key in done:
                    raise ValueError(f"Multiple completion records for {key}")
                for k in keys:
                    done.setdefault(k, receipt)
        for key, rev in recorded.items():
            current = done.get(key, {}).get("commit")
            if not current or (current != rev and resolver.resolve(rev) != current):
                raise ValueError(
                    f"The recorded commit for {key} is missing. Restore the run branch or bundle."
                )
        kept = []
        finished_claim = False
        for claim in claims:
            if claim["id"] in done:
                commit = done[claim["id"]]["commit"]
                if commit != claim.get("replayCommit") and git(self.tree, "rev-parse", commit + "^") != claim["base"]:
                    raise ValueError("Recovered receipt does not match the in-flight assignment.")
                finished_claim = True
                continue
            kept.append(claim)
        store_claims(self.state, kept)
        if finished_claim and not kept:
            self.state.pop("blocker", None)
        self.done = done
        self.state["receipts"] = {k: v["commit"] for k, v in done.items()}
        self.write()
