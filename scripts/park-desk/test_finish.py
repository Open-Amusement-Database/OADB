import os
import subprocess
import tempfile
import unittest
from pathlib import Path

from finish import finish
from report import report
from progress import FULL, INITIAL, assignment, inventory, refresh, request_escalation, start_ledger, update
from runs import create, git, read, save


class Finish(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        base = Path(temp.name).resolve()
        self.root = base / "repo"
        self.root.mkdir()
        git(self.root, "init", "-q", "-b", "main")
        git(self.root, "config", "user.name", "Fixture")
        git(self.root, "config", "user.email", "fixture@localhost")
        (self.root / ".gitignore").write_text((Path(__file__).resolve().parents[2] / ".gitignore").read_text())
        self.park = self.root / "src/content/parks/alpha-with-slug.json"
        save(self.park, {"id": "alpha", "draft": False})
        save(self.park.parent / "beta.json", {"id": "beta", "draft": True})
        git(self.root, "add", ".")
        git(self.root, "commit", "-qm", "Start")
        self.base = git(self.root, "rev-parse", "HEAD")
        row = {"id": "alpha", "name": "Alpha"}
        self.run = create(self.root, "Review", [row], self.base)
        self.claim = {"id": "alpha", "base": self.base}
        self.run.state["claims"] = [self.claim]
        self.run.write()
        git(self.root, "switch", "-c", self.run.branch)
        start_ledger(self.root, self.run, row)
        self.marker, self.ledger = [self.root / path for path in self.run.paths("alpha")]
        self.initial = update(self.ledger.read_text(), "reviewed", list(INITIAL))
        self.ledger.write_text(self.initial + "See https://example.org/alpha for closure.\n")
        self.pnpm = base / "pnpm"
        self.pnpm.write_text('#!/bin/sh\ntest "$1" = check\n')
        self.pnpm.chmod(0o755)
        self.addCleanup(os.environ.__setitem__, "PATH", os.environ["PATH"])
        os.environ["PATH"] = str(base) + ":" + os.environ["PATH"]

    def complete(self):
        text = refresh(self.ledger.read_text(), inventory(self.root, "alpha"))
        self.ledger.write_text(update(text, "reviewed", list(FULL)))

    def test_one_escalation_before_finish(self):
        self.complete()
        with self.assertRaisesRegex(ValueError, "off"):
            request_escalation(self.run, "alpha", "Transfer")
        self.run.state.update(provider="Codex", model="m1", escalationModel="m2")
        self.run.write()
        with self.assertRaisesRegex(ValueError, "reason"):
            request_escalation(self.run, "alpha", "   ")
        request_escalation(self.run, "alpha", "Transfer")
        with self.assertRaisesRegex(ValueError, "Escalation requested"):
            finish(self.root)
        self.run.state["escalations"] = {"alpha": {"reason": "Transfer"}}
        self.run.write()
        with self.assertRaisesRegex(ValueError, "already"):
            request_escalation(self.run, "alpha", "Again")
        finish(self.root)
        self.assertEqual("", git(self.root, "status", "--porcelain"))

    def test_no_change_and_wrong_branch(self):
        self.complete()
        git(self.root, "switch", "main")
        with self.assertRaisesRegex(ValueError, "assigned"):
            finish(self.root)
        git(self.root, "switch", self.run.branch)
        finish(self.root)
        self.assertIn("No changes outside", self.ledger.read_text())
        self.assertEqual(self.base, git(self.root, "rev-parse", "HEAD^"))
        with self.assertRaisesRegex(ValueError, "branch moved"):
            finish(self.root)
        self.run.reconcile()
        self.assertIn("alpha", self.run.done)

    def test_worker_with_two_claims_and_new_ride(self):
        branch = "park-desk/" + self.run.spec["id"] + "/alpha"
        git(self.root, "switch", "-c", branch)
        self.claim.update(branch=branch, worktree="worker")
        self.run.state["claims"].append({"id": "beta", "base": self.base, "branch": "other"})
        self.run.write()
        self.assertEqual(self.claim, assignment(self.root)[1])
        self.complete()
        save(self.root / "src/content/attractions/ride.json",
             {"id": "ride", "name": "Ride", "parkId": "alpha", "status": "operating"})
        with self.assertRaisesRegex(ValueError, "Sync"):
            finish(self.root)
        self.complete()
        with self.assertRaisesRegex(ValueError, "outstanding"):
            finish(self.root)
        self.ledger.write_text(update(self.ledger.read_text(), "reviewed", ["ride"]))
        note = self.root / ".oadb-agent/research-notes/alpha.md"
        note.parent.mkdir(exist_ok=True)
        note.write_text("Open lead\n")
        (self.run.folder / "status.txt").write_text("Local")
        finish(self.root)
        self.assertIn("1 operating", self.ledger.read_text())
        self.assertIn("pnpm check", self.ledger.read_text())
        self.assertEqual("", git(self.root, "status", "--porcelain"))
        self.assertEqual("Open lead", git(self.root, "show", "HEAD:.oadb-agent/research-notes/alpha.md"))
        self.assertFalse(git(self.root, "ls-files", self.run.state_file))

        (self.root / "src/content/attractions/ride.json").unlink()
        details = report(self.root, "HEAD")
        self.assertIn("Ride (`ride`)", details)
        self.assertIn("research-notes/alpha.md", details)

    def test_invalid_merge_then_repair(self):
        self.complete()
        pair = [("parks/beta", "parks/alpha")]
        with self.assertRaisesRegex(ValueError, "Merge disposition"):
            finish(self.root, merges=pair)
        (self.park.parent / "beta.json").unlink()
        finish(self.root, merges=pair)
        self.assertEqual("parks/beta", read(self.marker)["merges"][0]["retired"])

    def test_keeps_ledger_edits_made_during_validation(self):
        save(self.park, {"id": "alpha", "draft": True})
        self.pnpm.write_text(f"#!/bin/sh\necho late-change >> '{self.ledger}'\n")
        with self.assertRaisesRegex(ValueError, "changed during checks"):
            finish(self.root, "historical")
        self.assertIn("late-change", self.ledger.read_text())
        self.assertFalse(self.marker.exists())

    def test_deferral_and_failed_validation(self):
        with self.assertRaisesRegex(ValueError, "draft"):
            finish(self.root, "historical")
        save(self.park, {"id": "alpha", "draft": True})
        self.pnpm.write_text("#!/bin/sh\nexit 1\n")
        with self.assertRaises(subprocess.CalledProcessError):
            finish(self.root, "historical")
        self.assertFalse(self.marker.exists())
        self.assertEqual(self.base, git(self.root, "rev-parse", "HEAD"))
        self.pnpm.write_text("#!/bin/sh\nexit 0\n")
        finish(self.root, "historical")
        self.assertEqual("historical", read(self.marker)["backlog"])

    def test_rejects_unexpected_and_staged_files(self):
        self.complete()
        other = self.root / "unexpected.py"
        other.touch()
        with self.assertRaisesRegex(ValueError, "Unexpected"):
            finish(self.root)
        git(self.root, "add", other)
        other.unlink()
        with self.assertRaisesRegex(ValueError, "Staged"):
            finish(self.root)
        self.assertFalse(self.marker.exists())
