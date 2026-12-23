import tempfile
import unittest
from pathlib import Path

from progress import inventory, refresh, start_ledger, update
from runs import create, save


class Checklist(unittest.TestCase):
    def test_inventory_and_resume(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder).resolve()
            row = {"id": "alpha", "name": "Alpha"}
            run = create(root, "Review Alpha", [row], "a" * 40)
            start_ledger(root, run, row)
            path = root / run.paths("alpha")[1]
            self.assertEqual(3, len(run.checklist("alpha")["Park research"]))
            data = root / "src/content/attractions"
            save(data / "train-123.json", {"id": "train", "parkId": "alpha", "name": "Train", "draft": True})
            save(data / "ship.json", {"id": "ship", "parkId": "beta", "name": "Ship",
                                      "history": [{"changes": [{"path": "parkId", "oldValue": "alpha"}]}]})
            save(data / "other.json", {"id": "other", "parkId": "beta", "name": "alpha"})
            text = refresh(path.read_text(), inventory(root, "alpha"))
            text = update(text, "reviewed", ["train", "identity"])
            text = update(text, "blocked", ["ship"], "Archive closed")
            with self.assertRaises(ValueError):
                update(text, "reviewed", ["other"])
            path.write_text(text)
            start_ledger(root, run, row)
            self.assertEqual(text, refresh(path.read_text(), inventory(root, "alpha")))
            groups = run.checklist("alpha")
            self.assertEqual("Reviewed", groups["Rides"][0]["status"])
            self.assertIn("Archive closed", groups["Relocations"][0]["label"])
            self.assertNotIn("Archive closed", update(text, "active", ["attractions/ship"]))
