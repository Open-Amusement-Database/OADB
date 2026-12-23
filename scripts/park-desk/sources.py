"""Small, read-only research lookups. Run each subcommand with --help."""
import argparse
import hashlib
import json
import re
import sys
import time
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

from progress import inventory
from runs import save, stable

AGENT = "OADB-Research/1.0 (https://oadb.fyi)"
CACHE = Path(".oadb-agent/source-cache")
LIMIT = 8 * 1024 * 1024


class PageText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []
        self.hidden = 0

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "template", "noscript"):
            self.hidden += 1
        if tag in ("p", "h1", "h2", "h3", "h4", "br", "li", "tr", "div", "section", "title"):
            self.parts.append("\n")

    def handle_endtag(self, tag):
        if tag in ("script", "style", "template", "noscript") and self.hidden:
            self.hidden -= 1

    def handle_data(self, text):
        if not self.hidden:
            self.parts.append(text)

    def text(self):
        return "\n".join(" ".join(line.split()) for line in " ".join(self.parts).splitlines() if line.strip())


class WebRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if urlsplit(newurl).scheme not in ("http", "https"):
            raise ValueError("Expected an HTTP(S) redirect.")
        if self.first_only:
            return None
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch(url, first_only=False, cache=False):
    if urlsplit(url).scheme not in ("http", "https"):
        raise ValueError("Expected an HTTP(S) URL.")
    file = CACHE / (hashlib.sha256(url.encode()).hexdigest() + ".json")
    if cache and not first_only and file.is_file():
        return dict(json.loads(file.read_text()), cached=True)
    handler = WebRedirect()
    handler.first_only = first_only
    opener = build_opener(handler)
    req = Request(url, headers={"User-Agent": AGENT})
    for attempt in range(3):
        try:
            with opener.open(req, timeout=20) as response:
                result = {"url": url, "finalUrl": response.url, "status": response.status}
                if first_only:
                    return result
                mime = response.headers.get_content_type()
                if not (mime.startswith("text/") or mime in ("application/json", "application/xhtml+xml")):
                    raise ValueError(f"Use a dedicated reader for {mime}.")
                raw = response.read(LIMIT + 1)
                if len(raw) > LIMIT:
                    raise ValueError("Page exceeds 8 MiB.")
                body = raw.decode(response.headers.get_content_charset() or "utf-8", errors="replace")
                if mime in ("text/html", "application/xhtml+xml"):
                    parser = PageText()
                    parser.feed(body)
                    parser.close()
                    body = parser.text()
                result.update(text=body, fetchedAt=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()))
                if cache:
                    save(file, result)
                return result
        except HTTPError as exc:
            if first_only and exc.code in (301, 302, 303, 307, 308) and exc.headers.get("Location"):
                return {"url": url, "redirect": urljoin(url, exc.headers["Location"]), "status": exc.code}
            if exc.code not in (429, 502, 503, 504) or attempt == 2 or exc.headers.get("Retry-After"):
                raise
        except (URLError, TimeoutError):
            if attempt == 2:
                raise
        time.sleep(2 ** attempt)


def lookup(url, **params):
    result = fetch(url + "?" + urlencode(params))
    data = json.loads(result["text"])
    if "error" in data:
        raise ValueError(str(data["error"]))
    return {"source": result["finalUrl"], "data": data}


def wiki(title, language):
    if re.fullmatch(r"Q[1-9][0-9]*", title):
        return lookup("https://www.wikidata.org/w/api.php", action="wbgetentities", ids=title,
                      props="labels|aliases|claims", languages=language, format="json")
    if not re.fullmatch(r"[a-z][a-z0-9-]*", language):
        raise ValueError("Use a Wikipedia language code.")
    return lookup(f"https://{language}.wikipedia.org/w/api.php", action="query", titles=title,
                  prop="revisions", rvprop="ids|timestamp|content", rvslots="main",
                  redirects=1, format="json", formatversion=2)


def commons(query, limit):
    if query.startswith("Category:"):
        args = dict(generator="categorymembers", gcmtitle=query, gcmtype="file", gcmlimit=limit)
    else:
        args = dict(generator="search", gsrsearch=query, gsrnamespace=6, gsrlimit=limit)
    result = lookup("https://commons.wikimedia.org/w/api.php", action="query", prop="imageinfo",
                    iiprop="url|mime|size|extmetadata", iiurlwidth=480,
                    iiextmetadatafilter="LicenseShortName|LicenseUrl|Restrictions|DateTimeOriginal",
                    format="json", formatversion=2, **args)
    pages = result["data"].get("query", {}).get("pages", [])
    candidates = []
    for page in pages:
        for info in page.get("imageinfo", []):
            details = {k: v.get("value") for k, v in info.get("extmetadata", {}).items()}
            candidates.append({"title": page["title"], "page": info.get("descriptionurl"),
                               "preview": info.get("thumburl"), "width": info.get("width"),
                               "height": info.get("height"), **details})
    return {"source": result["source"], "candidates": candidates, "more": "continue" in result["data"]}


RELATED = ("parkRegions", "restaurants", "shops", "events", "shows")


def linked_records(root, key, folder):
    for path in sorted((root / "src/content" / folder).glob("*.json")):
        raw = path.read_bytes()
        if key.encode() not in raw:
            continue
        r = json.loads(raw)
        if key in r.get("parkIds", []) or (r.get("id") if folder == "parks" else r.get("parkId")) == key:
            yield r


def local_inventory(root, key):
    stable(key)
    rows = []
    for group, r in inventory(root, key):
        rows.append({"group": group, **{k: r.get(k) for k in ("id", "name", "parkId", "status", "draft")}})
    for folder in ("parks", *RELATED):
        for r in linked_records(root, key, folder):
            rows.append({"group": folder, **{k: r.get(k) for k in ("id", "name", "draft")}})
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    web = commands.add_parser("fetch")
    web.add_argument("urls", nargs="+")
    web.add_argument("--redirect", action="store_true", help="Report the first redirect without following it")
    web.add_argument("--cache", action="store_true", help="Reuse local copies for this worktree until removed")
    w = commands.add_parser("wiki")
    w.add_argument("title", help="Wikipedia title or a Wikidata QID")
    w.add_argument("--language", default="en")
    images = commands.add_parser("commons")
    images.add_argument("query", help="File search or Category:Name")
    images.add_argument("--limit", type=int, default=10, choices=range(1, 51), metavar="1..50")
    commands.add_parser("inventory").add_argument("park_id")
    args = parser.parse_args()
    if args.command == "fetch":
        failed = False
        for url in args.urls:
            try:
                result = fetch(url, args.redirect, args.cache)
            except (ValueError, OSError, LookupError) as exc:
                result = {"url": url, "error": str(exc)}
                failed = True
            print(json.dumps(result, ensure_ascii=False), flush=True)
        return int(failed)
    if args.command == "wiki":
        result = wiki(args.title, args.language)
    elif args.command == "commons":
        result = commons(args.query, args.limit)
    else:
        result = local_inventory(Path.cwd(), args.park_id)
    print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (ValueError, OSError, LookupError) as exc:
        sys.exit(str(exc))
