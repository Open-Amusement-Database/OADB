"""Read-only Commons leads for a Park Desk assignment."""
import json
import logging
import re
import threading
from contextlib import contextmanager
from urllib.error import HTTPError
from urllib.parse import quote

from progress import TASK
from runs import read, save, stable
from sources import RELATED, commons, linked_records, lookup

# All queues in this desk share one Commons request slot.
_slot = threading.Lock()
POLL_SECONDS = 5
REQUEST_INTERVAL = 1
MAX_FAILURES = 3


def candidates(query, qid, stopped):
    # Prefer the subject's own Commons files over names shared by several parks.
    if re.fullmatch(r"Q[1-9][0-9]*", qid or ""):
        result = lookup("https://www.wikidata.org/w/api.php", action="wbgetclaims",
                        entity=qid, property="P18", format="json")
        files = []
        for claim in result["data"].get("claims", {}).get("P18", []):
            name = claim["mainsnak"].get("datavalue", {}).get("value")
            if name and claim.get("rank") != "deprecated":
                files.append({"title": "File:" + name,
                              "page": "https://commons.wikimedia.org/wiki/File:" + quote(name)})
        if files or stopped.wait(REQUEST_INTERVAL):
            return {"source": result["source"], "candidates": files[:5]}
    return commons(query, 5)


def subjects(root, key, stamps):
    """Scan once, then revisit collections when files are added or replaced."""
    for group in ("parks", "attractions", *RELATED):
        folder = root / "src/content" / group
        if not folder.is_dir():
            continue
        stamp = folder.stat().st_mtime_ns
        if stamps.get(group) == stamp:
            continue
        try:
            for record in linked_records(root, key, group):
                if group == "parks" or not record.get("imageIds"):
                    yield group, record
                if group == "parks":
                    for waterpark in record.get("waterparks", []):
                        if not waterpark.get("imageIds"):
                            yield "waterparks", waterpark
        except (FileNotFoundError, json.JSONDecodeError):
            # The worker may be replacing a record. Revisit this collection next poll.
            continue
        stamps[group] = stamp


@contextmanager
def image_search(root, run, row):
    key = stable(row["id"])
    ledger = root / run.paths(key)[1]
    folder = ledger.parent.parent / "commons" / key
    stopped = threading.Event()
    writing = threading.Lock()

    def search():
        # The roster task appears only after the worker opts into a full audit.
        while not stopped.is_set():
            checklist = ledger.read_text().partition("## Findings")[0]
            if any(m[2] == "roster" for line in checklist.splitlines() if (m := TASK.match(line))):
                break
            if stopped.wait(POLL_SECONDS):
                return

        stamps = {}
        failures = 0
        attempted = set()
        while not stopped.is_set():
            for group, record in subjects(root, key, stamps):
                if stopped.is_set():
                    return
                path = folder / group / (stable(record["id"]) + ".json")
                query = row["name"] if group == "parks" else f'{row["name"]} {record["name"]}'
                if (path, query) in attempted:
                    continue
                attempted.add((path, query))
                if path.is_file():
                    saved = read(path)
                    if saved.get("query") == query and "candidates" in saved:
                        continue
                with _slot:
                    if stopped.wait(REQUEST_INTERVAL):
                        return
                    try:
                        result = candidates(query, record.get("wikidataId"), stopped)
                        failures = 0
                    except (OSError, ValueError, LookupError) as exc:
                        result = {"error": str(exc)}
                        limited = isinstance(exc, HTTPError) and exc.code == 429
                        failures = MAX_FAILURES if limited else failures + 1
                with writing:
                    if stopped.is_set():
                        return
                    save(path, {"query": query, **result})
                if failures >= MAX_FAILURES:
                    return
            stopped.wait(POLL_SECONDS)

    def background():
        try:
            search()
        except Exception:
            if not stopped.is_set():
                logging.exception("Stopped optional Commons search for %s", key)

    thread = threading.Thread(target=background, name=f"commons-{key}", daemon=True)
    thread.start()
    try:
        yield thread
    finally:
        # A late network reply must never recreate a retired worktree.
        with writing:
            stopped.set()
