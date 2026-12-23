"""Reconstruct the detailed inventory and changed sources from a Park Desk receipt."""
import argparse
import collections
import io
import json
import re
import subprocess
import sys
from pathlib import Path

from progress import attraction_group
from runs import git


def blobs(root, specs):
    data = subprocess.check_output(["git", "cat-file", "--batch"], cwd=root,
                                   input="".join(f"{s}\n" for s in specs).encode())
    stream = io.BytesIO(data)
    for spec in specs:
        header = stream.readline().split()
        if len(header) != 3 or header[1] != b"blob":
            raise ValueError(f"Missing record {spec}")
        yield spec, json.loads(stream.read(int(header[2])))
        stream.read(1)


def sources(obj):
    if isinstance(obj, dict):
        for source in obj.get("sources", []):
            if isinstance(source, dict) and source.get("url"):
                yield source["url"]
        for value in obj.values():
            yield from sources(value)
    elif isinstance(obj, list):
        for item in obj:
            yield from sources(item)


def report(root, revision):
    rev = git(root, "rev-parse", "--verify", "--end-of-options", revision + "^{commit}")
    diff = git(root, "diff", "--no-renames", "--name-status", rev + "^", rev)
    changes = {line.split("\t")[1]: line[0] for line in diff.splitlines()}
    markers = [p for p in changes if re.fullmatch(r"\.oadb-agent/park-runs/[^/]+/results/[^/]+\.json", p)]
    if len(markers) != 1:
        raise ValueError("Supply the individual park receipt commit from Park Desk.")
    key = json.loads(git(root, "show", f"{rev}:{markers[0]}"))["parkId"]
    files = {p: a for p, a in changes.items() if p.startswith("src/content/") and p.endswith(".json")}
    old = {f"{rev}^:{p}" for p, a in files.items() if a != "A"}
    new = {f"{rev}:{p}" for p, a in files.items() if a != "D"}
    matches = subprocess.run(["git", "grep", "-l", "-F", "-e", f'"{key}"', rev,
                              "--", "src/content/attractions/*.json"], cwd=root, capture_output=True, text=True)
    if matches.returncode not in (0, 1):
        raise ValueError(matches.stderr)
    attractions = matches.stdout.splitlines()
    data = dict(blobs(root, sorted(old | new | set(attractions))))
    lines = [f"# Park {key} at {rev[:12]}", ""]
    groups = collections.defaultdict(list)
    for spec in attractions:
        r = data[spec]
        group = attraction_group(r, key)
        if group:
            model = r.get("rideModel") or {}
            model = model.get("rideModelId", "unknown") if isinstance(model, dict) else model
            maker = ", ".join(r.get("manufacturerIds", []))
            groups[group].append(f"- {r['name']} (`{r['id']}`) · {r.get('status', '')} · "
                                 f"{maker or 'unknown manufacturer'} · {model} · "
                                 f"{'draft' if r.get('draft') else 'published'}")
    for group, rows in groups.items():
        lines.extend([f"## {group} ({len(rows)})", "", *sorted(rows), ""])
    added = set()
    for folder, count in sorted(collections.Counter(p.split('/')[2] for p in files).items()):
        lines.extend([f"## {folder} ({count} changed)", ""])
        for path, action in files.items():
            if path.split('/')[2] != folder:
                continue
            before, after = data.get(f"{rev}^:{path}", {}), data.get(f"{rev}:{path}", {})
            r = after or before
            added.update(set(sources(after)) - set(sources(before)))
            status = " → ".join("draft" if x.get("draft") else "published" for x in (before, after) if x)
            if before and after and before.get("draft") == after.get("draft"):
                status = status.split(" → ")[0]
            lines.append(f"- {action} `{r['id']}` {r.get('name', '')} ({status})")
            if folder == "images":
                lines.append(f"  - {r.get('attributionUrl', '')} · {r.get('licenseId', '')} · "
                             f"{r.get('attribution', '')} · `{r.get('path', '')}`")
        lines.append("")
    lines.extend(["## Research files", "", *[f"- {a} `{p}`" for p, a in changes.items()
                                            if p.startswith(".oadb-agent/")], "",
                  "## Sources added to records", "", *["- " + url for url in sorted(added)]])
    return "\n".join(lines)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("commit")
    try:
        print(report(Path.cwd(), parser.parse_args().commit))
    except (ValueError, OSError, subprocess.CalledProcessError) as exc:
        sys.exit(str(exc))
