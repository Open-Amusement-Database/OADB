import tempfile
import unittest
from email.message import Message
from io import BytesIO
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError

import sources
from runs import save


class Lookups(unittest.TestCase):
    def test_fetch_retry_and_cache(self):
        response = BytesIO(b"<h1>Park &amp; gardens</h1><script>x()</script><p>Ride</p>")
        response.url = "https://example.org/a"
        response.status = 200
        response.headers = Message()
        response.headers["Content-Type"] = "text/html"
        with tempfile.TemporaryDirectory() as folder, patch.object(sources, "CACHE", Path(folder)), \
                patch("sources.build_opener") as build, patch("sources.time.sleep"):
            request = build.return_value.open
            request.side_effect = [TimeoutError(), response]
            self.assertEqual("Park & gardens\nRide", sources.fetch(response.url, cache=True)["text"])
            self.assertTrue(sources.fetch(response.url, cache=True)["cached"])
            self.assertEqual(2, request.call_count)
            request.side_effect = HTTPError(response.url, 302, "", {"Location": "/b"}, None)
            self.assertEqual("https://example.org/b", sources.fetch(response.url, True)["redirect"])
            with self.assertRaises(ValueError):
                sources.fetch("file:///example")

    @patch("sources.lookup")
    def test_mediawiki(self, lookup):
        lookup.return_value = {"source": "url", "data": {"query": {"pages": [
            {"title": "File:Ride.jpg", "imageinfo": [{"width": 10, "extmetadata": {
                "Restrictions": {"value": "review"}}}]}]}}}
        image = sources.commons("Category:Park", 5)["candidates"][0]
        self.assertEqual("review", image["Restrictions"])
        self.assertEqual("categorymembers", lookup.call_args.kwargs["generator"])
        sources.commons("Ride", 3)
        self.assertEqual(6, lookup.call_args.kwargs["gsrnamespace"])
        sources.wiki("Q123", "nl")
        self.assertEqual("Q123", lookup.call_args.kwargs["ids"])
        sources.wiki("Park", "nl")
        self.assertIn("nl.wikipedia.org", lookup.call_args.args[0])

    def test_inventory(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            save(root / "src/content/parks/other-slug.json", {"id": "p", "name": "Park", "draft": True})
            save(root / "src/content/shops/a.json", {"id": "s", "parkId": "p", "name": "Shop"})
            save(root / "src/content/events/fair.json", {"id": "fair", "parkIds": ["p"]})
            self.assertEqual(["p", "s", "fair"], [r["id"] for r in sources.local_inventory(root, "p")])
