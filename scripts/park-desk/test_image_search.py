import tempfile
import threading
import time
import unittest
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError

from image_search import image_search
from progress import refresh, start_ledger
from runs import create, read, save


@patch("image_search.POLL_SECONDS", 0.01)
@patch("image_search.REQUEST_INTERVAL", 0.01)
class ImageSearch(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        base = Path(temp.name).resolve()
        self.row = {"id": "p", "name": "Park"}
        self.run = create(base, "Review Park", [self.row], "a" * 40)
        self.root = base / "worker"
        self.data = self.root / "src/content"
        save(self.data / "parks/slug.json", self.row)
        start_ledger(self.root, self.run, self.row)
        self.ledger = self.root / self.run.paths("p")[1]
        self.results = self.ledger.parent.parent / "commons/p"

    def sync(self):
        self.ledger.write_text(refresh(self.ledger.read_text(), []))

    def wait_for(self, name):
        path = self.results / name
        deadline = time.monotonic() + 3
        while not path.exists() and time.monotonic() < deadline:
            time.sleep(0.01)
        return read(path)

    @patch("image_search.commons", return_value={"candidates": [{"title": "File:Test.jpg"}]})
    def test_full_audit_new_records_and_resume(self, commons):
        save(self.data / "attractions/a.json", dict(id="ride", name="Train", parkId="p"))
        save(self.data / "attractions/b.json", dict(id="other", name="Train", parkId="q"))
        save(self.data / "attractions/c.json", dict(id="done", name="Car", parkId="p", imageIds=["img"]))
        save(self.data / "events/e.json", dict(id="e", name="Fair", parkIds=["q", "p"]))
        with image_search(self.root, self.run, self.row) as thread:
            time.sleep(0.05)
            commons.assert_not_called()
            self.sync()
            self.assertEqual("Park", self.wait_for("parks/p.json")["query"])
            self.assertEqual("Park Train", self.wait_for("attractions/ride.json")["query"])
            self.assertEqual("Park Fair", self.wait_for("events/e.json")["query"])
            save(self.data / "shows/s.json", dict(id="show", name="Concert", parkId="p"))
            result = self.wait_for("shows/show.json")
            self.assertEqual("File:Test.jpg", result["candidates"][0]["title"])
        thread.join(1)
        self.assertFalse((self.run.folder / "commons").exists())
        save(self.data / "shows/t.json", dict(id="new", name="Play", parkId="p"))
        with image_search(self.root, self.run, self.row):
            self.assertEqual("Park Play", self.wait_for("shows/new.json")["query"])
        self.assertEqual(5, commons.call_count)

    @patch("image_search.commons")
    @patch("image_search.lookup")
    def test_direct_commons_files_and_search_fallback(self, lookup, commons):
        self.sync()
        save(self.data / "parks/slug.json", dict(self.row, wikidataId="Q1"))
        save(self.data / "attractions/a.json", dict(id="ride", name="Train", parkId="p", wikidataId="Q2"))
        photo = {"mainsnak": {"datavalue": {"value": "Park #1.jpg"}}}
        lookup.side_effect = [
            {"source": "url", "data": {"claims": {"P18": [photo]}}},
            {"source": "url", "data": {"claims": {"P18": [dict(photo, rank="deprecated")]}}},
        ]
        commons.return_value = {"candidates": []}
        with image_search(self.root, self.run, self.row):
            page = self.wait_for("parks/p.json")["candidates"][0]["page"]
            self.assertEqual("https://commons.wikimedia.org/wiki/File:Park%20%231.jpg", page)
            self.assertEqual([], self.wait_for("attractions/ride.json")["candidates"])
        commons.assert_called_once_with("Park Train", 5)

    @patch("image_search.commons")
    def test_late_reply_after_exit(self, commons):
        self.sync()
        started, release = threading.Event(), threading.Event()

        def request(*args):
            started.set()
            release.wait(3)
            return {"candidates": []}

        commons.side_effect = request
        with image_search(self.root, self.run, self.row) as thread:
            self.assertTrue(started.wait(2))
        release.set()
        thread.join(2)
        self.assertFalse(thread.is_alive())
        self.assertFalse(self.results.exists())

    @patch("image_search.commons", side_effect=HTTPError("url", 429, "Too many requests", {}, None))
    def test_rate_limit_stops_search(self, commons):
        self.sync()
        save(self.data / "attractions/a.json", dict(id="ride", name="Train", parkId="p"))
        with image_search(self.root, self.run, self.row) as thread:
            thread.join(2)
            self.assertFalse(thread.is_alive())
        self.assertIn("429", read(self.results / "parks/p.json")["error"])
        commons.assert_called_once()
