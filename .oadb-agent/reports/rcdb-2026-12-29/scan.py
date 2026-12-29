"""Offline RCDB dependency inventory. Run from the repository root with Python 3."""
import argparse
import csv
import json
import re
import subprocess
import sys
import tarfile
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit

BASE = "c99512aef84dbd1d09c815c00f23c082bcccc503"
MARK = re.compile(r"rcdb|roller[\W_]*coaster[\W_]*data[\W_]*base|duane marden", re.I)
SKIP = {"sources", "history", "dateCandidates", "id", "slug", "draft", "openQuestions",
        "imageIds", "primaryImageId", "wikidataId", "tags", "socials"}


def records(revision):
    if not revision:
        for path in sorted(Path("src/content").rglob("*.json")):
            yield path, path.read_bytes()
        return
    with subprocess.Popen(["git", "archive", revision, "src/content"], stdout=subprocess.PIPE) as git:
        with tarfile.open(fileobj=git.stdout, mode="r|") as archive:
            for entry in archive:
                if entry.name.endswith(".json"):
                    yield Path(entry.name), archive.extractfile(entry).read()
        if git.wait():
            raise SystemExit("Cannot read the requested git revision")


def objects(x, path=""):
    if isinstance(x, dict):
        yield path, x
        for key, value in x.items():
            if key != "sources":
                yield from objects(value, f"{path}/{key}")
    elif isinstance(x, list):
        for index, value in enumerate(x):
            yield from objects(value, f"{path}/{index}")


def direct(source):
    host = urlsplit(source.get("url", "")).hostname or ""
    return host == "rcdb.com" or host.endswith(".rcdb.com") or (
        not host and MARK.search(source["name"]) is not None)


def mention(source):
    return any(MARK.search(v) for v in source.values() if isinstance(v, str))


def dated_leads(node, refs):
    """Other local citations mentioning this year are search leads, never evidence."""
    year = str(node.get("date", ""))[:4]
    if not year.isdigit() or len(year) != 4:
        return ""
    links = []
    for source in refs:
        url = source.get("url")
        if not url or mention(source) or source in node.get("sources", []):
            continue
        if re.search(r"wikipedia|coasterpedia|wikidata|oadb\.fyi", url, re.I):
            continue
        text = source["name"] + " " + source.get("description", "")
        text = re.sub(r"(?i)checked[ :]+\d{4}-\d\d-\d\d", "", text)
        if re.search(rf"\b{year}\b", text) and url not in links:
            links.append(url)
    return " ".join(links)


def scan(revision, details):
    counts = Counter()
    for path, raw in records(revision):
        counts["JSON files"] += 1
        doc = json.loads(raw)
        draft = doc.get("draft", False)
        counts["drafts"] += int(draft)
        if not MARK.search(raw.decode()):
            continue
        nodes = list(objects(doc))
        current = dict(objects(json.loads(path.read_bytes()))) if revision and path.exists() else {}
        refs = [s for _, node in nodes for s in node.get("sources", [])]
        only = bool(refs) and all(map(direct, refs))
        category = "only" if only else "mixed" if any(map(direct, refs)) else "text"
        counts["records", category, path.parent.name, "draft" if draft else "live"] += 1
        counts["direct citations"] += sum(map(direct, refs))
        counts["homepage citations"] += sum(s.get("url", "").rstrip("/") in
            {"https://rcdb.com", "http://rcdb.com", "https://www.rcdb.com"} for s in refs)
        root_rc = any(map(direct, doc.get("sources", [])))
        for pointer, node in nodes:
            sources = node.get("sources", [])
            new = [s for s in current.get(pointer, {}).get("sources", []) if s not in sources]
            sites = [str(i) for i, s in enumerate(sources) if direct(s)]
            notes = [f"sources/{i}" for i, s in enumerate(sources) if not direct(s) and mention(s)]
            notes += [k for k, v in node.items() if isinstance(v, str) and MARK.search(v)]
            if sites:
                flag = "only" if len(sites) == len(sources) else "mixed"
            elif notes:
                flag = "text"
            elif not sources and re.search(r"/history/\d+$", pointer) and root_rc:
                flag = "see candidates" if node.get("dateCandidates") else "no event refs"
            elif new:
                flag = "related"
            else:
                continue
            counts["scope", re.sub(r"/\d+", "/*", pointer) or "/", flag] += 1
            label = " ".join(str(node.get(k, "")) for k in
                             ("date", "title", "name", "value", "organizationId")).strip()
            fields = ",".join(k for k in node if k not in SKIP and k not in
                              ("date", "title", "name", "value", "organizationId"))
            row = [str(path.relative_to("src/content")), doc["id"], "draft" if draft else "live",
                   category, pointer or "/", flag, ",".join(sites), ",".join(notes), label, fields]
            attributed = [s.get("description") or s["name"] for s in sources if mention(s)]
            attributed += [node[k] for k in notes if k in node]
            row.append(" | ".join(dict.fromkeys(attributed)))
            row.append(dated_leads(node, refs) or "-")
            if revision:
                # This comparison assumes citation-only edits. A new reference may
                # support just one assertion or contradict part of the record.
                counts["changed scopes", flag] += bool(new)
                row.append(" | ".join(s.get("url", s["name"]) + " " + (s.get("description") or s["name"])
                                      for s in new) or "-")
            if details:
                claims = {k: v for k, v in node.items() if k not in SKIP}
                row.extend(json.dumps(v, ensure_ascii=False) for v in (claims, sources))
            yield row
    for key, n in sorted(counts.items(), key=lambda item: str(item[0])):
        print(key, n, file=sys.stderr)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--working", action="store_true", help="inventory current files without a comparison")
    mode.add_argument("--base", default=BASE, help="compare source lists against this Git revision")
    parser.add_argument("--details", action="store_true", help="include original claims and sources")
    args = parser.parse_args()
    writer = csv.writer(sys.stdout, delimiter="\t", lineterminator="\n")
    revision = None if args.working else args.base
    details = args.details
    header = ["file", "id", "publication", "record", "scope", "references",
              "RCDB indices", "text references", "subject", "other fields to inspect",
              "local attribution", "same-year leads elsewhere in file (unverified)"]
    if revision:
        header.append("new or annotated evidence (limited to stated facts)")
    if details:
        header.extend(["claims in scope", "original sources"])
    writer.writerow(header)
    writer.writerows(scan(revision, details))
