"""Launch with pnpm research:desk. Python 3.9+ on macOS/Linux."""

import argparse
import json
import signal
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from desk import Desk

ASSETS = {"index.html": "text/html", "app.js": "text/javascript", "desk.css": "text/css"}


class Handler(BaseHTTPRequestHandler):
    def reply(self, status, body, mime="application/json"):
        if not isinstance(body, bytes):
            body = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
        )
        self.end_headers()
        self.wfile.write(body)

    def local(self):
        return self.headers.get("Host") == self.server.authority

    def do_GET(self):
        if not self.local():
            return self.reply(403, {})
        if self.path == "/api/state":
            return self.reply(200, self.server.desk.snapshot())
        asset = self.path.strip("/") or "index.html"
        if asset not in ASSETS:
            return self.reply(404, {})
        self.reply(200, (Path(__file__).parent / asset).read_bytes(), ASSETS[asset])

    def do_POST(self):
        if (
            not self.local()
            or self.headers.get("Origin") != "http://" + self.server.authority
            or self.headers.get_content_type() != "application/json"
        ):
            return self.reply(403, {"error": "Open Park Desk at its printed local URL."})
        if self.path != "/api/action":
            return self.reply(404, {})
        try:
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size <= 100000:
                raise ValueError("Invalid request size.")
            data = json.loads(self.rfile.read(size))
            self.server.desk.action(data["action"], data)
            self.reply(202, {})
        except (KeyError, TypeError, ValueError) as e:
            self.reply(400, {"error": str(e)})

    def log_message(self, *args):
        pass


def serve(root, port):
    desk = Desk(root)
    with ThreadingHTTPServer(("127.0.0.1", port), Handler) as http:
        http.desk = desk
        http.authority = "127.0.0.1:" + str(http.server_port)
        print("OADB Park Desk    http://" + http.authority, flush=True)

        def stop(*_):
            raise KeyboardInterrupt

        signal.signal(signal.SIGTERM, stop)
        try:
            http.serve_forever()
        except KeyboardInterrupt:
            desk.pause.set()
            if desk.thread and desk.thread.is_alive():
                # Keep serving any permission requests while finishing the current park.
                print("Pausing after the current operation…", flush=True)
                http.timeout = 0.5
                while desk.thread.is_alive():
                    http.handle_request()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=4317)
    parser.add_argument("--checkout", default=Path.cwd())
    args = parser.parse_args()
    try:
        serve(args.checkout, args.port)
    except (OSError, ValueError) as e:
        sys.exit(str(e))
