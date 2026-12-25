"""Run with python3 -B -m unittest discover -s scripts/park-desk."""

import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import unittest
import urllib.error
import urllib.request
import zipfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

from providers import advertised_modes, permission_mode_options, seven_day
from runs import RUNS, SKILL, exclusive, git, read, save

HERE = Path(__file__).resolve().parent
PROMPT = "Review every existing park in Georgia, then Tennessee."


def launch(root, env):
    proc = subprocess.Popen(
        [sys.executable, "-B", HERE / "server.py", "--port", "0", "--checkout", root],
        env=env,
        stdout=subprocess.PIPE,
        text=True,
    )
    url = proc.stdout.readline().strip().split()[-1]
    return proc, url


class AntigravityQuota(unittest.TestCase):
    def test_only_wait_for_the_affected_group_and_a_real_reset(self):
        from desk import five_hour_reset

        group = "Claude and GPT models"
        key = group + " · Five-hour"
        reset = datetime.now(timezone.utc) + timedelta(hours=2)
        windows = {key: {"remaining": 0, "resetsAt": reset.isoformat()}}
        warning = "Third-party quota reached."
        self.assertEqual((group, reset), five_hour_reset(windows, {}, warning, None))
        self.assertIsNone(five_hour_reset(windows, {}, "Individual quota reached.", None))
        self.assertIsNone(five_hour_reset(windows, {key: 10}, warning, None))
        self.assertIsNone(five_hour_reset(windows, {}, "Weekly quota reached.", "claude"))
        windows[group + " · Weekly"] = {"remaining": 0}
        self.assertIsNone(five_hour_reset(windows, {}, warning, None))
        windows[group + " · Weekly"]["remaining"] = 80
        windows[key]["resetsAt"] = None
        self.assertIsNone(five_hour_reset(windows, {}, warning, None))


class GrokQuota(unittest.TestCase):
    def test_weekly_and_legacy_monthly(self):
        from providers import grok_window

        weekly = grok_window(
            {
                "subscriptionTier": "Super",
                "config": {
                    "creditUsagePercent": 26,
                    "currentPeriod": {
                        "type": "USAGE_PERIOD_TYPE_WEEKLY",
                        "end": "2026-12-14T19:00:00Z",
                    },
                },
            }
        )
        self.assertEqual(74, weekly["remaining"])
        self.assertEqual("Weekly", weekly["period"])
        self.assertEqual("2026-12-14T19:00:00Z", weekly["resetsAt"])
        self.assertEqual("Super", weekly["tier"])
        monthly = grok_window(
            {
                "config": {
                    "monthlyLimit": {"val": 2000},
                    "used": {"val": 500},
                    "billingPeriodEnd": "2026-12-31T00:00:00Z",
                }
            }
        )
        self.assertEqual(75, monthly["remaining"])
        self.assertEqual("Included", monthly["period"])


class PermissionModes(unittest.TestCase):
    def test_grok_agent_modes_are_not_permission_settings(self):
        options, current, config_id = advertised_modes(
            {
                "configOptions": [
                    {
                        "id": "model",
                        "category": "model",
                        "type": "select",
                        "currentValue": "grok-4.7",
                        "options": [{"value": "grok-4.7", "name": "Grok 4.7"}],
                    }
                ],
                "modes": {
                    "currentModeId": "default",
                    "availableModes": [
                        {"id": "default", "name": "Agent"},
                        {"id": "plan", "name": "Plan"},
                        {"id": "ask", "name": "Ask"},
                    ],
                },
            }
        )
        self.assertEqual("default", current)
        self.assertIsNone(config_id)
        self.assertEqual([], permission_mode_options(options))

    def test_codex_approval_presets_stay_selectable(self):
        options, current, config_id = advertised_modes(
            {
                "configOptions": [
                    {
                        "id": "mode",
                        "name": "Mode",
                        "category": "mode",
                        "type": "select",
                        "currentValue": "read-only",
                        "options": [
                            {"value": "read-only", "name": "Read-only"},
                            {"value": "workspace-write", "name": "Workspace access"},
                        ],
                    }
                ]
            }
        )
        self.assertEqual("read-only", current)
        self.assertEqual("mode", config_id)
        self.assertEqual(
            ["read-only", "workspace-write"],
            [option["id"] for option in permission_mode_options(options)],
        )


class QuestionText(unittest.TestCase):
    def test_latest_question_skips_commands(self):
        from providers import latest_question

        text = (
            "Research tools: browser and git\n"
            "Whether Alpha is still operating.\n"
            "File src/content/parks/alpha.json"
        )
        self.assertEqual("Whether Alpha is still operating.", latest_question(text))
        self.assertEqual("", latest_question("File src/content/parks/alpha.json"))


class Acceptance(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        folder = Path(self.temp.name).resolve()
        self.root, self.ctl = folder / "repo", folder / "fixture"
        self.root.mkdir()
        self.ctl.mkdir()
        git(self.root, "init", "-q", "-b", "main")
        git(self.root, "config", "user.name", "Desk fixture")
        git(self.root, "config", "user.email", "desk@localhost")
        (self.root / SKILL).parent.mkdir(parents=True)
        (self.root / SKILL).write_text("Inspect the synthetic fixture inventory.\n")
        shutil.copyfile(HERE.parents[1] / ".gitignore", self.root / ".gitignore")
        for i, region in (("alpha", "Georgia"), ("beta", "Tennessee"), ("gamma", "Tennessee")):
            save(
                self.root / f"src/content/parks/{i}.json",
                {
                    "name": i.title(),
                    "id": i,
                    "draft": i == "alpha",
                    "status": "operating",
                    "address": {"region": region, "countryCode": "US", "locality": region},
                },
            )
        git(self.root, "add", ".")
        git(self.root, "commit", "-qm", "Starting fixture inventory")
        for cli in ("codex-acp", "agy", "grok", "cursor-agent", "codex"):
            path = self.ctl / cli
            path.write_text("#!" + sys.executable + "\n" + (HERE / "fixture_agent.py").read_text())
            path.chmod(0o755)
        self.env = dict(
            os.environ,
            PATH=str(self.ctl) + os.pathsep + os.environ["PATH"],
            OADB_DESK_TEST_CONTROL=str(self.ctl),
            OADB_DESK_TEST_PROGRESS=str(HERE / "progress.py"),
        )
        self.readings([50, 49])
        self.proc = None
        self.addCleanup(self.stop)
        self.open_server()
        self.action("preview", source="prompt", provider="Codex", prompt=PROMPT)
        self.assertEqual(["alpha", "beta", "gamma"], [r["id"] for r in self.wait()["rows"]])
        self.assertTrue(self.wait()["rows"][0]["draft"])
        self.action("save")
        self.run_id = self.wait()["id"]
        self.tree = self.root / ".oadb-agent/queues" / self.run_id

    def test_grok_build_connection(self):
        self.action("connect", provider="Grok Build")
        state = self.wait()
        self.assertEqual("grok", state["connection"]["agent"])
        self.assertEqual([], state["connection"]["modes"])
        self.assertEqual(80, state["state"]["grokUsage"]["remaining"])
        self.assertEqual("Weekly", state["state"]["grokUsage"]["period"])
        self.assertNotIn("--always-approve", (self.ctl / "grok-argv").read_text())
        self.assertIsNone(json.loads((self.ctl / "grok-session-meta").read_text())["yoloMode"])
        self.action("connect", provider="Grok Build", alwaysApprove=True)
        state = self.wait()
        self.assertTrue(state["state"]["alwaysApprove"])
        self.assertIn("agent --always-approve stdio", (self.ctl / "grok-argv").read_text())
        meta = json.loads((self.ctl / "grok-session-meta").read_text())
        self.assertEqual("session/new", meta["method"])
        self.assertIs(True, meta["yoloMode"])

    def test_grok_included_cutoff(self):
        (self.ctl / "billing").write_text(
            json.dumps(
                [
                    {
                        "config": {
                            "creditUsagePercent": 91,
                            "currentPeriod": {
                                "type": "USAGE_PERIOD_TYPE_WEEKLY",
                                "end": "2026-12-14T00:00:00Z",
                            },
                        }
                    }
                ]
            )
        )
        self.start(provider="Grok Build", cutoff=20, mode="plan")
        state = self.wait(error=True)
        self.assertIn("9%", state["error"])
        self.assertIsNone(state["state"]["mode"])
        self.assertFalse((self.ctl / "set-mode").exists())
        self.assertEqual(0, state["count"])
        self.assertFalse((self.ctl / "assignments").exists())

    def readings(self, values):
        (self.ctl / "quota").write_text(json.dumps(values))

    def open_server(self):
        self.proc, self.url = launch(self.root, self.env)

    def stop(self):
        if self.proc:
            self.proc.kill()
            self.proc.wait(timeout=5)
            self.proc.stdout.close()
            self.proc = None

    def state(self):
        with urllib.request.urlopen(self.url + "/api/state", timeout=3) as r:
            return json.load(r)

    def action(self, name, **args):
        request = urllib.request.Request(
            self.url + "/api/action",
            data=json.dumps(dict(action=name, **args)).encode(),
            headers={"Content-Type": "application/json", "Origin": self.url},
        )
        with urllib.request.urlopen(request, timeout=3) as r:
            self.assertEqual(202, r.status)

    def wait(self, condition=lambda s: not s["busy"], error=False):
        end = time.monotonic() + 20
        while time.monotonic() < end:
            s = self.state()
            if condition(s):
                if s["error"] and not error:
                    self.fail(s["error"])
                return s
            time.sleep(0.04)
        self.fail(str(self.state()))

    def start(self, provider="Codex", cutoff=50, mode=None):
        args = {"provider": provider, "cutoff": cutoff, "model": "m2"}
        if mode is not None:
            args["mode"] = mode
        self.action("start", **args)

    def post(self, name, **args):
        request = urllib.request.Request(
            self.url + "/api/action",
            data=json.dumps(dict(action=name, **args)).encode(),
            headers={"Content-Type": "application/json", "Origin": self.url},
        )
        try:
            with urllib.request.urlopen(request, timeout=5) as response:
                return response.status, {}
        except urllib.error.HTTPError as error:
            return error.code, json.load(error)

    def merge_main(self):
        self.action("merge", id=self.run_id)
        return self.wait(lambda s: not s["merging"], error=True)["mergeMessage"]

    def test_separate_queues_survive_workspace_branch_changes(self):
        base = git(self.root, "rev-parse", "HEAD")
        first = self.state()["queueBranch"]
        self.start()
        self.assertEqual(1, self.wait(error=True)["count"])
        self.assertEqual(base, git(self.root, "rev-parse", "HEAD"))
        self.action("preview", source="prompt", provider="Codex", prompt=PROMPT)
        self.wait()
        self.action("save")
        other = self.wait()
        self.assertNotEqual(first, other["queueBranch"])
        self.assertEqual(base, git(self.root, "rev-parse", other["queueBranch"]))
        git(self.root, "switch", "-c", "independent")
        git(self.root, "commit", "--allow-empty", "-m", "Unrelated branch")
        self.stop()
        self.open_server()
        self.action("open", id=self.run_id)
        self.assertEqual(1, self.wait()["count"])
        self.start(cutoff=None)
        self.assertEqual(3, self.wait()["count"])
        self.assertEqual("independent", git(self.root, "branch", "--show-current"))
        self.assertEqual(base, git(self.root, "rev-parse", other["queueBranch"]))
        self.assertEqual(base, git(self.root, "rev-parse", first + "~3"))

    def start_two_queues(self):
        (self.ctl / "permission").touch()
        self.start("Antigravity")
        first = self.wait(lambda s: s["permission"])
        self.action("new", selectedId=self.run_id)
        self.assertIsNone(self.wait()["id"])
        self.action("preview", source="prompt", provider="Codex", prompt="Second audit")
        self.wait()
        self.action("save", provider="Codex")
        other = self.wait()["id"]
        self.assertNotEqual(self.run_id, other)
        self.action("start", selectedId=other, provider="Codex", cutoff=None)
        second = self.wait(lambda s: s["permission"])
        self.assertNotEqual(first["permission"]["id"], second["permission"]["id"])
        return first, second

    def test_concurrent_queue_controls_and_permissions(self):
        first, second = self.start_two_queues()
        self.assertEqual(
            {self.run_id: ("Antigravity", "Permission needed"), second["id"]: ("Codex", "Permission needed")},
            {r["id"]: (r["provider"], r["status"]) for r in second["runs"] if r.get("running")},
        )
        self.assertEqual(400, self.post("workspace", root=str(self.root))[0])
        self.assertEqual(400, self.post("pause", selectedId=self.run_id)[0])
        self.assertEqual(400, self.post("permission", requestId=first["permission"]["id"], choice="once")[0])
        self.assertFalse(self.state()["pausing"])
        self.action("open", id=self.run_id)
        selected = self.state()
        self.assertEqual(first["permission"], selected["permission"])
        self.assertEqual("Antigravity", selected["provider"])
        self.action("pause", selectedId=self.run_id)
        self.action("permission", choice="once", requestId=first["permission"]["id"])
        self.assertEqual(1, self.wait()["count"])
        self.action("open", id=second["id"])
        active = self.state()
        self.assertFalse(active["pausing"])
        self.assertEqual(second["permission"], active["permission"])
        self.assertEqual("Codex", active["provider"])
        (self.ctl / "permission").unlink()
        self.action("permission", choice="once", requestId=second["permission"]["id"])
        finished = self.wait()
        self.assertEqual(3, finished["count"])
        self.assertFalse(any(row.get("running") for row in finished["runs"]))
        self.action("open", id=self.run_id)
        self.assertEqual(1, self.wait()["count"])
        with exclusive(self.root):
            self.assertIn("workspace operation", self.merge_main())
        self.assertIn("Merged queue", self.merge_main())

    def test_shutdown_drains_all_queues(self):
        first, second = self.start_two_queues()
        self.proc.terminate()
        self.wait(lambda s: s["pausing"])
        self.assertEqual(400, self.post("start", provider="Codex")[0])
        self.action("permission", requestId=second["permission"]["id"], choice="once")
        self.action("open", id=self.run_id)
        self.assertTrue(self.state()["pausing"])
        self.action("permission", requestId=first["permission"]["id"], choice="once")
        self.assertEqual(0, self.proc.wait(timeout=15))
        for run in (first, second):
            state = read(self.root / RUNS / run["id"] / "state.json")
            self.assertEqual(["alpha"], list(state["receipts"]))

    def test_merge_snapshot_while_research_continues(self):
        (self.ctl / "permission").touch()
        self.start(cutoff=None)
        self.wait(lambda s: s["permission"])
        git(self.root, "commit", "--allow-empty", "-m", "Unrelated main work")
        main = git(self.root, "rev-parse", "HEAD")
        self.action("permission", choice="once")
        busy = self.wait(lambda s: s["permission"] and s["count"] == 1)
        self.assertEqual(main, git(self.root, "rev-parse", "HEAD"))
        first = busy["state"]["receipts"]["alpha"]
        self.assertEqual(first, git(self.tree, "rev-parse", "HEAD"))
        partial = self.tree / "uncommitted"
        partial.write_text("still researching")
        self.assertIn(first[:12], self.merge_main())
        self.assertEqual("Researching", self.state()["busy"])
        self.assertEqual(main, git(self.root, "rev-parse", "HEAD^1"))
        self.assertEqual(first, git(self.root, "rev-parse", "HEAD^2"))
        self.assertFalse((self.root / "uncommitted").exists())
        self.assertEqual("still researching", partial.read_text())
        self.assertIn("already includes", self.merge_main())
        partial.unlink()  # Finish the temporary work before the next clean assignment.
        (self.ctl / "permission").unlink()
        self.action("permission", choice="once")
        self.assertEqual(3, self.wait()["count"])
        tip = git(self.tree, "rev-parse", "HEAD")
        self.assertIn(tip[:12], self.merge_main())
        self.assertEqual(tip, git(self.root, "rev-parse", "HEAD^2"))
        self.assertEqual(first, git(self.tree, "rev-parse", "HEAD~2"))

    def test_merge_refuses_wrong_branch_staged_changes_and_conflicts(self):
        (self.ctl / "share").touch()
        self.start()
        self.assertEqual(1, self.wait(error=True)["count"])
        git(self.root, "switch", "-c", "unrelated")
        self.assertIn("Check out main", self.merge_main())
        git(self.root, "switch", "main")
        note = self.root / "src/shared-note.md"
        note.write_text("independent edit")
        git(self.root, "add", note)
        self.assertIn("staged changes", self.merge_main())
        git(self.root, "commit", "-m", "Independent edit")
        main = git(self.root, "rev-parse", "HEAD")
        self.assertIn("src/shared-note.md", self.merge_main())
        self.assertEqual(main, git(self.root, "rev-parse", "HEAD"))
        self.assertEqual("independent edit", note.read_text())
        self.assertEqual("", git(self.root, "status", "--porcelain"))
        self.assertFalse((self.root / ".git/MERGE_HEAD").exists())
        self.start(cutoff=None)
        self.assertEqual(3, self.wait()["count"])

    def test_preexisting_edits_stay_out_of_new_assignments(self):
        path = self.tree / "src/content/parks/alpha.json"
        path.write_text("pending edit")
        self.start()
        self.assertIn("Review existing changes", self.wait(error=True)["error"])
        self.assertEqual("pending edit", path.read_text())
        self.assertFalse((self.ctl / "assignments").exists())

    def test_local_usage_counts_across_workers(self):
        (self.ctl / "usage").touch()
        self.readings([100])
        self.action("start", provider="Codex", cutoff=None, workers=2, model="m2")
        self.assertEqual({"research:fetch": 3}, self.wait()["toolCounts"])
        counts = self.root / RUNS / self.run_id / "tool-usage.json"
        self.assertEqual({"research:fetch": 3}, read(counts))
        self.assertFalse(git(self.root, "ls-files", counts))
        self.action("export")
        with zipfile.ZipFile(self.root / self.wait()["exported"]) as archive:
            self.assertFalse(any("tool-usage" in name for name in archive.namelist()))

    def test_queue_git_visibility(self):
        folder = RUNS / self.run_id
        for rel in ("research-notes/new.md", "research-notes/cache.json"):
            path = self.tree / ".oadb-agent" / rel
            path.parent.mkdir(exist_ok=True)
            path.touch()
        for rel in ("ledgers/alpha.md", "results/alpha.json", "ledgers/alpha.md.before-queue",
                    "status/alpha.txt", "status.txt", "imported/alpha.md", ".worker.lock"):
            path = self.tree / folder / rel
            path.parent.mkdir(exist_ok=True)
            path.touch()
        (self.tree / "node_modules").symlink_to(self.root / "node_modules")
        self.assertEqual(set(git(self.tree, "ls-files", "-o", "--exclude-standard").splitlines()), {
            ".oadb-agent/research-notes/new.md", str(folder / "ledgers/alpha.md"),
            str(folder / "results/alpha.json"),
        })

    def test_legacy_partial_assignment_moves_to_queue_after_main_advances(self):
        from runs import create

        base = git(self.root, "rev-parse", "HEAD")
        old = create(self.root, PROMPT, self.state()["rows"], base)
        old.state["claim"] = {"id": "alpha", "base": base, "sessionId": "old", "provider": "Codex"}
        old.write()
        ledger = old.paths("alpha")[1]
        (self.root / ledger).parent.mkdir(parents=True)
        (self.root / ledger).write_text("prior research")
        git(self.root, "commit", "--allow-empty", "-m", "Pull newer main")
        head = git(self.root, "rev-parse", "HEAD")
        self.run_id = old.spec["id"]
        self.action("open", id=self.run_id)
        self.assertIsNone(self.wait()["queueBranch"])
        (self.ctl / "permission").touch()
        self.start(cutoff=None)
        state = self.wait(lambda s: s["permission"])
        self.assertEqual(head, state["state"]["claim"]["base"])
        tree = self.root / ".oadb-agent/queues" / self.run_id
        self.assertEqual("prior research", (tree / ledger).read_text())
        self.assertEqual("prior research", (self.root / ledger).with_suffix(".md.before-queue").read_text())
        self.assertFalse((self.ctl / "loaded").exists())
        self.action("pause")
        self.action("permission", choice="once")
        self.assertEqual(1, self.wait()["count"])
        self.assertEqual(head, git(self.root, "rev-parse", "HEAD"))
        self.assertIn("Merged queue", self.merge_main())
        self.assertEqual(git(tree, "rev-parse", "HEAD"), git(self.root, "rev-parse", "HEAD"))

    def test_cutoff_and_handoff(self):
        self.start()
        s = self.wait(error=True)
        self.assertIn("49%", s["error"])
        self.assertEqual(
            (1, "beta", 49), (s["count"], s["next"]["id"], s["state"]["weekly"]["remaining"])
        )
        self.assertEqual("codex-acp alpha\n", (self.ctl / "assignments").read_text())
        save(self.root / "src/content/parks/destination.json", {"id": "destination"})
        self.action("export")
        archive = self.root / self.wait()["exported"]
        extracted = self.root.parent / "extracted"
        with zipfile.ZipFile(archive) as z:
            self.assertEqual(
                {"run.json", "state.json", "research.bundle", "HANDOFF.txt", "RESUME.md"},
                {Path(f).name for f in z.namelist()},
            )
            z.extractall(extracted)
        self.stop()
        self.root = self.root.parent / "receiving"
        self.root.mkdir()
        git(self.root, "init", "-q", "-b", "main")
        git(self.root, "fetch", extracted / "research.bundle", "HEAD")
        git(self.root, "checkout", "-qb", "review", "FETCH_HEAD")
        for setting, val in (("user.name", "Fixture"), ("user.email", "fixture@localhost")):
            git(self.root, "config", setting, val)
        shutil.copytree(extracted / ".oadb-agent", self.root / ".oadb-agent", dirs_exist_ok=True)
        self.open_server()
        self.action("open", id=self.run_id)
        self.assertEqual("beta", self.wait()["next"]["id"])
        (self.ctl / "permission").touch()
        self.start("Antigravity")
        self.wait(lambda s: s["permission"])
        self.action("pause")
        self.action("permission", choice="once")
        s = self.wait()
        self.assertEqual((2, 3, "gamma"), (s["count"], s["total"], s["next"]["id"]))
        self.assertEqual(
            ["codex-acp alpha", "agy beta"], (self.ctl / "assignments").read_text().splitlines()
        )

    def test_crash_and_lock(self):
        (self.ctl / "crash").touch()
        self.start()
        self.wait(lambda s: (self.ctl / "committed").exists())
        proc, url = launch(self.root, self.env)
        first_url = self.url
        try:
            self.url = url
            self.action("open", id=self.run_id)
            self.assertIn("owns this queue", self.wait(error=True)["error"])
        finally:
            proc.kill()
            proc.wait()
            proc.stdout.close()
            self.url = first_url
        folder = self.root / RUNS / self.run_id
        self.assertEqual({}, read(folder / "state.json")["receipts"])
        self.stop()
        (self.ctl / "crash").unlink()
        self.open_server()
        self.action("open", id=self.run_id)
        self.assertEqual(["alpha"], self.wait()["completed"])
        self.action("open", id=self.run_id)
        self.assertEqual(["alpha"], self.wait()["completed"])
        (self.ctl / "permission").touch()
        self.start("Cursor")
        self.wait(lambda s: s["permission"])
        self.action("pause")
        self.action("permission", choice="once")
        s = self.wait()
        self.assertEqual("gamma", s["next"]["id"])
        self.assertEqual(
            ["codex-acp alpha", "cursor-agent beta"],
            (self.ctl / "assignments").read_text().splitlines(),
        )

    def test_failed_quota_and_merge(self):
        self.readings([49])
        self.start()
        self.assertEqual(0, self.wait(error=True)["count"])
        self.assertFalse((self.ctl / "assignments").exists())
        (self.ctl / "merge").touch()
        self.readings([50, "error"])
        self.start()
        s = self.wait(error=True)
        self.assertIn("Retry", s["error"])
        self.assertEqual((2, "gamma"), (s["count"], s["next"]["id"]))
        receipts = s["state"]["receipts"]
        self.assertEqual(receipts["alpha"], receipts["beta"])
        self.start(cutoff=None)
        self.assertEqual(3, self.wait()["count"])
        self.assertEqual(
            ["codex-acp alpha", "codex-acp gamma"],
            (self.ctl / "assignments").read_text().splitlines(),
        )
        # Stale state can never credit a commit missing from this checkout's HEAD.
        git(self.tree, "reset", "--hard", "HEAD^")
        self.action("open", id=self.run_id)
        self.assertIn("missing", self.wait(error=True)["error"])

    def test_rebase_native_receipt(self):
        self.start()
        before = self.wait(error=True)
        original = before["state"]["receipts"]["alpha"]
        branch = git(self.tree, "branch", "--show-current")
        base = git(self.tree, "rev-parse", original + "^")
        git(self.tree, "switch", "-c", "upstream", base)
        git(self.tree, "commit", "--allow-empty", "-m", "Independent upstream work")
        git(self.tree, "switch", branch)
        git(self.tree, "rebase", "--onto", "upstream", base)
        replay = git(self.tree, "rev-parse", "HEAD")
        self.assertNotEqual(original, replay)
        for _ in range(2):
            self.action("open", id=self.run_id)
            state = self.wait()
            self.assertEqual({"alpha": replay}, state["state"]["receipts"])
            self.assertEqual("beta", state["next"]["id"])

        # An amended replay with the same evidence but different research changes
        # requires review. Preserve the last verified checkpoint on failure.
        (self.tree / "extra.txt").write_text("Different research content")
        git(self.tree, "add", "extra.txt")
        git(self.tree, "commit", "--amend", "--no-edit")
        checkpoint = self.root / RUNS / self.run_id / "state.json"
        prior = checkpoint.read_bytes()
        self.action("open", id=self.run_id)
        self.assertIn("Cannot verify", self.wait(error=True)["error"])
        self.assertEqual(prior, checkpoint.read_bytes())

    def test_resume_leaves_an_in_progress_rebase_alone(self):
        git(self.tree, "switch", "-c", "upstream")
        (self.tree / "note").write_text("upstream")
        git(self.tree, "add", "note")
        git(self.tree, "commit", "-m", "Upstream work")
        git(self.tree, "switch", "-c", "local", "HEAD^")
        (self.tree / "note").write_text("local")
        git(self.tree, "add", "note")
        git(self.tree, "commit", "-m", "Local work")
        with self.assertRaises(ValueError):
            git(self.tree, "rebase", "upstream")
        checkpoint = self.root / RUNS / self.run_id / "state.json"
        prior = checkpoint.read_bytes()
        self.start()
        self.assertIn("Finish the Git operation", self.wait(error=True)["error"])
        self.assertEqual("note", git(self.tree, "diff", "--name-only", "--diff-filter=U"))
        self.assertEqual(prior, checkpoint.read_bytes())
        self.assertFalse((self.ctl / "assignments").exists())

    def test_interrupted_workers_replay_only_their_own_commits_after_rebase(self):
        self.start()
        original = self.wait(error=True)["state"]["receipts"]["alpha"]
        self.readings([100])
        (self.ctl / "overlap").touch()
        (self.ctl / "fail").touch()
        self.action("start", provider="Codex", workers=2, model="m2")
        failed = self.wait(error=True)
        self.assertEqual({"beta", "gamma"}, {c["id"] for c in failed["state"]["claims"]})

        branch = git(self.tree, "branch", "--show-current")
        git(self.tree, "switch", "-c", "upstream", original + "^")
        note = self.tree / "src/shared-note.md"
        note.write_text("upstream\n")
        git(self.tree, "add", note)
        git(self.tree, "commit", "-m", "Upstream work")
        git(self.tree, "switch", branch)
        git(self.tree, "rebase", "--onto", "upstream", original + "^")
        rebased = git(self.tree, "rev-parse", "HEAD")
        (self.ctl / "fail").unlink()
        (self.ctl / "share").touch()
        self.action("start", provider="Codex", workers=2, model="m2")
        done = self.wait()
        self.assertEqual(3, done["count"], done["state"].get("blocker"))
        self.assertEqual(rebased, done["state"]["receipts"]["alpha"])
        self.assertNotIn(original, git(self.tree, "rev-list", "HEAD").splitlines())
        self.assertEqual({"upstream", "beta"}, set(note.read_text().splitlines()))
        self.assertFalse(done["state"].get("claims"))
        # Simulate interruption after publishing the replay but before saving its receipt.
        checkpoint = self.root / RUNS / self.run_id / "state.json"
        interrupted = read(checkpoint)
        claim = next(c for c in failed["state"]["claims"] if c["id"] == "beta")
        claim["replayCommit"] = interrupted["receipts"].pop("beta")
        interrupted["claims"] = [claim]
        save(checkpoint, interrupted)
        self.action("open", id=self.run_id)
        recovered = self.wait()["state"]
        self.assertEqual(done["state"]["receipts"], recovered["receipts"])
        self.assertFalse(recovered.get("claims"))

    def test_worker_merge_brings_back_pre_rebase_history(self):
        self.start()
        original = self.wait(error=True)["state"]["receipts"]["alpha"]
        branch = git(self.tree, "branch", "--show-current")
        git(self.tree, "switch", "-c", "upstream", original + "^")
        git(self.tree, "commit", "--allow-empty", "-m", "Upstream work")
        git(self.tree, "cherry-pick", original)
        replay = git(self.tree, "rev-parse", "HEAD")
        git(self.tree, "switch", "-C", branch, replay)
        self.action("open", id=self.run_id)
        self.assertEqual({"alpha": replay}, self.wait()["state"]["receipts"])

        # A worker started before the rebase finishes another park on the old branch.
        git(self.tree, "switch", "-c", "worker", original)
        folder = RUNS / self.run_id
        marker, ledger = folder / "results/beta.json", folder / "ledgers/beta.md"
        save(self.tree / marker, {"parkId": "beta", "base": original, "complete": True, "merges": []})
        (self.tree / ledger).write_text("Reviewed Beta")
        git(self.tree, "add", "-f", marker, ledger)
        git(self.tree, "commit", "-m", "Review Beta")
        beta = git(self.tree, "rev-parse", "HEAD")
        git(self.tree, "switch", branch)
        git(self.tree, "merge", "--no-edit", "worker")
        for _ in range(2):
            self.action("open", id=self.run_id)
            state = self.wait()
            self.assertEqual({"alpha": replay, "beta": beta}, state["state"]["receipts"])
            self.assertEqual("gamma", state["next"]["id"])

        # Matching result files alone cannot excuse different content changes.
        git(self.tree, "switch", "-c", "divergent", original)
        (self.tree / "extra.txt").write_text("Different research content")
        git(self.tree, "add", "extra.txt")
        git(self.tree, "commit", "--amend", "--no-edit")
        git(self.tree, "switch", branch)
        git(self.tree, "merge", "--no-edit", "divergent")
        checkpoint = self.root / folder / "state.json"
        prior = checkpoint.read_bytes()
        self.action("open", id=self.run_id)
        self.assertIn("Multiple completion records for alpha", self.wait(error=True)["error"])
        self.assertEqual(prior, checkpoint.read_bytes())

    def test_saved_progress_and_removal(self):
        def check_count(count, state):
            self.assertEqual([(self.run_id, count, 3)], [
                (row["id"], row["count"], row["total"]) for row in state["runs"]
            ])

        check_count(0, self.state())
        (self.ctl / "alpha.backlog").write_text("historical")
        self.start()
        check_count(1, self.wait(error=True))
        self.action("remove", id=self.run_id)
        self.assertIn("Only completed", self.wait(error=True)["error"])
        self.start(cutoff=None)
        check_count(3, self.wait())
        self.action("new")
        check_count(3, self.wait())
        self.action("open", id=self.run_id)
        self.wait()
        folder = self.root / RUNS / self.run_id
        files = {f: f.read_bytes() for f in folder.rglob("*") if f.is_file()}
        self.action("remove", id=self.run_id)
        state = self.wait()
        self.assertIsNone(state["id"])
        self.assertEqual([], state["runs"])
        self.assertEqual(files, {f: f.read_bytes() for f in files})
        self.stop()
        self.open_server()
        self.assertEqual([], self.state()["runs"])

    def test_always_allow_across_workers_and_providers(self):
        request = self.ctl / "permission"
        request.touch()
        self.action("start", provider="Codex", cutoff=50, alwaysApprove=True)
        paused = self.wait(error=True)
        self.assertEqual(1, paused["count"])
        self.assertIn("49%", paused["error"])
        self.action("open", id=self.run_id)
        self.assertIs(True, self.wait()["state"]["alwaysApprove"])
        request.write_text("always")
        self.action("start", provider="Antigravity", workers=2, alwaysApprove=True)
        self.assertEqual(3, self.wait()["count"])

    def test_always_allow_without_an_allow_choice_keeps_manual_prompt(self):
        (self.ctl / "permission").write_text("deny")
        self.action("start", provider="Cursor", alwaysApprove=True)
        pending = self.wait(lambda s: s["permission"])["permission"]
        self.assertEqual(["deny"], [o["optionId"] for o in pending["options"]])
        self.action("pause")
        self.action("permission", choice="deny", requestId=pending["id"])
        self.wait()

    def test_stale_permission_click_keeps_the_request(self):
        (self.ctl / "permission").touch()
        self.start("Antigravity")
        pending = self.wait(lambda s: s["permission"])["permission"]
        self.assertEqual("once", pending["options"][0]["optionId"])
        for choice, request_id in (("once", "stale"), ("nope", pending["id"])):
            code, body = self.post("permission", choice=choice, requestId=request_id)
            self.assertEqual(400, code)
            self.assertIn("expired", body["error"])
            self.assertEqual(pending["id"], self.state()["permission"]["id"])
        self.action("pause")
        self.action("permission", choice="once", requestId=pending["id"])
        self.assertEqual(1, self.wait()["count"])
        self.assertIsNone(self.state()["permission"])

    def test_live_park_checklist(self):
        (self.ctl / "permission").touch()
        self.start("Antigravity")
        first = self.wait(lambda s: s["permission"])
        self.assertEqual(3, len(first["checklist"]["Park research"]))
        self.assertEqual("Whether Alpha is still operating.", first["activity"]["status"])
        self.assertNotIn("Read fixture", first["activity"]["status"])
        self.assertNotIn("tool", first["activity"])
        self.assertTrue(first["activity"]["at"])
        prompt = (self.ctl / "last-prompt").read_text()
        self.assertIn("status.txt", prompt)
        self.assertIn("pnpm research:progress sync", prompt)
        self.assertIn("pnpm research:finish", prompt)
        self.assertNotIn("git add", prompt)
        status = self.tree / RUNS / self.run_id / "status.txt"
        status.write_text("Checking whether Alpha is still operating, reading the homepage.\nignored second line\n")
        self.assertEqual(
            "Checking whether Alpha is still operating, reading the homepage.",
            self.state()["activity"]["status"],
        )
        ledger = self.tree / RUNS / self.run_id / "ledgers/alpha.md"
        ledger.parent.mkdir(parents=True, exist_ok=True)
        ledger.write_text(
            "# Alpha\n## Research checklist\n### Rides\n"
            "- [x] Carousel\n- [~] Train\n### Other work\n- [!] Find the buyer — archive closed\n"
            "## Sources\n- [x] Unrelated ledger text\n"
        )
        progress = self.state()
        self.assertEqual(0, progress["count"])
        self.assertEqual(["Reviewed", "In progress"], [i["status"] for i in progress["checklist"]["Rides"]])
        self.assertEqual("Blocked", progress["checklist"]["Other work"][0]["status"])
        ledger.write_text(ledger.read_text().replace("- [~] Train", "- [x] Train\n- [ ] Former coaster"))
        self.assertEqual(
            {"label": "Former coaster", "status": "Queued"}, self.state()["checklist"]["Rides"][2]
        )
        self.action("pause")
        self.action("permission", choice="once")
        finished = self.wait()
        self.assertEqual((1, {}), (finished["count"], finished["checklist"]))

    def test_escalation_continues_one_park_and_resets_after_quota_pause(self):
        (self.ctl / "alpha.escalate").touch()
        settings = dict(provider="Codex", cutoff=50, model="m1", escalationModel="m2")
        self.action("start", **settings)
        paused = self.wait(error=True)
        self.assertIn("49%", paused["error"])
        self.assertEqual(0, paused["count"])
        self.assertNotIn("sessionId", paused["state"]["claim"])
        self.assertEqual("m2", paused["state"]["escalationModel"])
        self.assertEqual("alpha m1", (self.ctl / "models").read_text().strip())
        self.stop()
        self.open_server()
        self.action("open", id=self.run_id)
        request = self.wait()["state"]["escalations"]["alpha"]
        self.assertEqual(("m1", "m2"), (request["from"], request["to"]))
        self.assertIn("transfer", request["reason"])
        self.readings([80])
        self.action("start", **settings)
        done = self.wait()
        self.assertEqual(3, done["count"])
        self.assertEqual({"alpha": request}, done["state"]["escalations"])
        self.assertFalse((self.ctl / "loaded").exists())
        self.assertEqual(["alpha m1", "alpha m2", "beta m1", "gamma m1"],
                         (self.ctl / "models").read_text().splitlines())

    def test_escalation_isolated_between_workers(self):
        (self.ctl / "alpha.escalate").touch()
        (self.ctl / "overlap").touch()
        self.action("start", provider="Codex", model="m1", escalationModel="m2", workers=2)
        done = self.wait()
        self.assertEqual(3, done["count"])
        self.assertEqual(["alpha"], list(done["state"]["escalations"]))
        self.assertCountEqual(["alpha m1", "alpha m2", "beta m1", "gamma m1"],
                              (self.ctl / "models").read_text().splitlines())
        self.assertFalse((self.ctl / "loaded").exists())
        self.assertEqual("Partial evidence", git(self.tree, "show", "HEAD:.oadb-agent/research-notes/alpha.md"))

    def test_escalation_uses_distinct_advertised_codex_models(self):
        for provider, model, target in (("Codex", "", "m2"), ("Codex", "m1", "m1"),
                                        ("Antigravity", "m1", "m2"), ("Codex", "m1", "missing")):
            self.action("start", provider=provider, model=model, escalationModel=target)
            self.assertIn("model", self.wait(error=True)["error"])
        self.assertFalse((self.ctl / "assignments").exists())

    def test_resume_loads_saved_session(self):
        path = self.root / RUNS / self.run_id / "state.json"
        state = json.loads(path.read_text())
        state["claim"] = {
            "id": "alpha",
            "base": git(self.root, "rev-parse", "HEAD"),
            "provider": "Codex",
            "at": "2026-12-08T00:00:00+00:00",
            "sessionId": "prior-session",
        }
        path.write_text(json.dumps(state))
        self.start()
        resumed = self.wait(error=True)
        self.assertIn("49%", resumed["error"])
        self.assertEqual("prior-session", (self.ctl / "loaded").read_text())
        self.assertIn("alpha", resumed["state"]["receipts"])
        self.assertIn("This session is resumed", (self.ctl / "last-prompt").read_text())

    def test_worktree_resume_with_another_provider_starts_a_new_session(self):
        (self.ctl / "fail").touch()
        self.action("start", provider="Codex", cutoff=None, workers=2, model="m2")
        failed = self.wait(error=True)
        self.assertTrue(failed["state"]["claims"][0]["sessionId"])
        (self.ctl / "fail").unlink()
        self.action("start", provider="Antigravity", workers=1, model="m2")
        self.assertEqual(3, self.wait()["count"])
        self.assertFalse((self.ctl / "loaded").exists())

    def test_window_identity(self):
        with self.assertRaises(ValueError):
            seven_day({"rateLimits": {"primary": {"windowDurationMins": 300, "usedPercent": 50}}})
        with self.assertRaises(ValueError):
            seven_day(
                {"rateLimits": {"secondary": {"windowDurationMins": 10080, "usedPercent": 101}}}
            )

    def exhaust_five_hour_quota(self, seconds, after_reset=100, **settings):
        reset = (datetime.now(timezone.utc) + timedelta(seconds=seconds)).isoformat()
        report = (
            f"Gemini Models\tFive Hour Limit Remaining\t0%\t{reset}\n"
            "Gemini Models\tWeekly Limit Remaining\t50%\t\n"
            "Claude and GPT models\tWeekly Limit Remaining\t100%\t\n"
            "Claude and GPT models\tFive Hour Limit Remaining\t100%\t"
        )
        reports = [report.replace("\t0%", "\t5%"), report, report.replace("\t0%", f"\t{after_reset}%")]
        (self.ctl / "antigravity-usage").write_text(json.dumps(reports))
        (self.ctl / "quota-reached").touch()
        self.action("start", provider="Antigravity", **settings)
        return reset

    def test_antigravity_wait_resumes_saved_session(self):
        reset = self.exhaust_five_hour_quota(4)
        waiting = self.wait(lambda s: s["resumeAt"])
        self.assertEqual(reset, waiting["resumeAt"])
        self.assertEqual("Waiting for quota", waiting["runs"][0]["status"])
        self.assertEqual([], waiting["actives"])
        self.assertEqual(["alpha"], waiting["inflight"])
        (self.ctl / "quota-reached").unlink()
        done = self.wait()
        self.assertGreaterEqual(datetime.now(timezone.utc), datetime.fromisoformat(reset))
        self.assertIsNone(done["resumeAt"])
        self.assertFalse(done["state"].get("blocker"))
        self.assertEqual(3, done["count"])
        self.assertEqual("fresh-fixture", (self.ctl / "loaded").read_text())
        self.assertEqual(["agy alpha", "agy alpha", "agy beta", "agy gamma"],
                         (self.ctl / "assignments").read_text().splitlines())

    def test_antigravity_no_retry_without_fresh_quota(self):
        self.exhaust_five_hour_quota(4, after_reset=0, antigravityCutoffs={"Gemini Models · Five-hour": 0})
        failed = self.wait(error=True)
        self.assertIn("Could not confirm", failed["error"])
        self.assertFalse((self.ctl / "loaded").exists())

    def test_antigravity_parallel_workers_wait_together(self):
        (self.ctl / "overlap").touch()
        self.exhaust_five_hour_quota(6, workers=2)
        waiting = self.wait(lambda s: s["resumeAt"])
        self.assertEqual({"alpha", "beta"}, set(waiting["inflight"]))
        (self.ctl / "quota-reached").unlink()
        self.assertEqual(3, self.wait()["count"])
        self.assertCountEqual(
            ["agy alpha", "agy beta", "agy alpha", "agy beta", "agy gamma"],
            (self.ctl / "assignments").read_text().splitlines(),
        )

    def test_antigravity_positive_cutoff_pauses_instead_of_waiting(self):
        self.exhaust_five_hour_quota(3600, antigravityCutoffs={"Gemini Models · Five-hour": 1})
        failed = self.wait(error=True)
        self.assertIn("below the 1% cutoff", failed["error"])
        self.assertIsNone(failed["resumeAt"])

    def test_antigravity_cancel_wait_survives_reopen(self):
        reset = self.exhaust_five_hour_quota(3600)
        self.wait(lambda s: s["resumeAt"])
        self.action("pause")
        paused = self.wait()
        self.assertIsNone(paused["resumeAt"])
        self.assertEqual(["alpha"], paused["inflight"])
        self.action("open", id=self.run_id)
        state = self.wait()["state"]
        self.assertIn("Antigravity quota reached", state["blocker"])
        self.assertNotIn("login", state["blocker"])
        self.assertNotIn("Private output", json.dumps(state))
        windows = state["antigravityUsage"]["windows"]
        self.assertEqual({"remaining": 0, "resetsAt": reset}, windows["Gemini Models · Five-hour"])
        self.assertIsNone(windows["Claude and GPT models · Five-hour"]["resetsAt"])
        self.assertFalse((self.ctl / "loaded").exists())

    def test_antigravity_stale_reset_stays_paused(self):
        self.exhaust_five_hour_quota(-60)
        failed = self.wait(error=True)
        self.assertIn("Antigravity quota reached", failed["error"])
        self.assertEqual(["alpha"], failed["inflight"])

    def test_antigravity_login_hint_requires_auth_error(self):
        (self.ctl / "fail").touch()
        self.start("Antigravity")
        failed = self.wait(error=True)
        self.assertNotIn("agy acp --login", failed["error"])
        self.assertNotIn("login", failed["state"]["blocker"])
        (self.ctl / "auth-required").touch()
        self.start("Antigravity")
        failed = self.wait(error=True)
        self.assertIn("agy acp --login", failed["error"])
        self.assertIn("agy acp --login", failed["state"]["blocker"])

    def test_antigravity_window_cutoffs(self):
        week = "Gemini Models\tWeekly Limit Remaining\t1%\t1970-01-01T00:00:00Z"
        five = "Claude and GPT models\tFive Hour Limit Remaining\t50%\t2026-12-05T10:00:00Z"
        reports = self.ctl / "antigravity-usage"
        reports.write_text(json.dumps([week + "\n" + five, week + "\n" + five.replace("50%", "49%"), week]))
        key = "Claude and GPT models · Five-hour"
        self.action("start", provider="Antigravity", antigravityCutoffs={key: 50})
        s = self.wait(error=True)
        self.assertEqual((1, "beta"), (s["count"], s["next"]["id"]))
        self.assertIn("49%", s["error"])
        windows = s["state"]["antigravityUsage"]["windows"]
        self.assertIsNone(windows["Gemini Models · Weekly"]["resetsAt"])
        self.assertEqual("2026-12-05T10:00:00Z", windows[key]["resetsAt"])
        self.action("start", provider="Antigravity")
        s = self.wait(error=True)
        self.assertEqual(1, s["count"])
        self.assertIn("quota check failed", s["error"])
        self.assertIn("antigravityQuotaError", s["state"])
        self.action("start", provider="Antigravity", antigravityCutoffs={})
        self.assertEqual(3, self.wait()["count"])

    def test_deferred_backlogs_survive_resume(self):
        (self.ctl / "alpha.backlog").write_text("historical")
        (self.ctl / "beta.backlog").write_text("waterparks")
        self.start()
        first = self.wait(error=True)
        self.assertEqual(([], {"alpha": "historical"}, "beta"), (
            first["completed"], first["backlogs"], first["next"]["id"]
        ))
        self.stop()
        self.open_server()
        self.action("open", id=self.run_id)
        self.assertEqual(first["backlogs"], self.wait()["backlogs"])
        self.start("Antigravity")
        finished = self.wait()
        self.assertEqual((3, ["gamma"], {"alpha": "historical", "beta": "waterparks"}, None), (
            finished["count"], finished["completed"], finished["backlogs"], finished["next"]
        ))
        self.assertTrue(read(self.tree / "src/content/parks/beta.json")["draft"])
        self.action("export")
        with zipfile.ZipFile(self.root / self.wait()["exported"]) as z:
            report = z.read(str(RUNS / self.run_id / "RESUME.md")).decode()
            self.assertIn("## Historical parks\n\n- [Alpha]", report)
            self.assertIn("## Primarily water parks\n\n- [Beta]", report)

    def test_two_workers_merge_from_their_own_bases(self):
        (self.ctl / "overlap").touch()
        self.readings([100])
        self.action("start", provider="Codex", cutoff=None, workers=2, model="m2")
        done = self.wait()
        self.assertEqual(3, done["count"])
        self.assertEqual(2, done["state"]["workers"])
        self.assertFalse(done["state"].get("claims"))
        folder = f".oadb-agent/park-runs/{self.run_id}/results"
        parents = set()
        for key, commit in done["state"]["receipts"].items():
            payload = json.loads(git(self.root, "show", f"{commit}:{folder}/{key}.json"))
            parent = git(self.root, "rev-parse", f"{commit}^")
            self.assertEqual(payload["base"], parent)
            if key in ("alpha", "beta"):
                parents.add(parent)
        self.assertEqual(1, len(parents))
        self.assertIn("Merge park", git(self.tree, "log", "--format=%s"))
        self.assertNotEqual(git(self.root, "rev-parse", "HEAD"), git(self.tree, "rev-parse", "HEAD"))
        self.assertIn("Merged queue", self.merge_main())
        self.assertEqual(git(self.root, "rev-parse", "HEAD"), git(self.tree, "rev-parse", "HEAD"))
        self.assertEqual("", git(self.root, "branch", "--list", "park-desk/*"))

    def test_conflicting_workers_keep_both_edits(self):
        (self.ctl / "overlap").touch()
        (self.ctl / "share").touch()
        self.readings([100])
        self.action("start", provider="Codex", cutoff=None, workers=2, model="m2")
        done = self.wait()
        note = (self.tree / "src/shared-note.md").read_text()
        self.assertIn("alpha", note)
        self.assertIn("beta", note)
        self.assertNotIn("<<<<<<<", note)
        self.assertEqual(3, done["count"])
        self.assertFalse(done["state"].get("claims"))
        self.assertFalse(done["error"])

    def test_failed_workers_resume_with_a_different_count(self):
        (self.ctl / "overlap").touch()
        (self.ctl / "fail").touch()
        self.readings([100])
        self.action("start", provider="Codex", cutoff=None, workers=2, model="m2")
        failed = self.wait(error=True)
        claims = failed["state"]["claims"]
        self.assertEqual({"alpha", "beta"}, {claim["id"] for claim in claims})
        for claim in claims:
            self.assertTrue(claim["worktree"])
            self.assertTrue(claim["branch"])
            self.assertEqual(40, len(claim["base"]))
            self.assertTrue(claim["sessionId"])
            self.assertNotIn("hold", claim)
        self.assertFalse(failed["state"].get("receipts"))
        disk = json.loads((self.root / RUNS / self.run_id / "state.json").read_text())
        self.assertEqual({"alpha", "beta"}, {claim["id"] for claim in disk["claims"]})
        self.stop()
        (self.ctl / "fail").unlink()
        (self.ctl / "overlap").unlink()
        self.open_server()
        self.action("open", id=self.run_id)
        reopened = self.wait()
        self.assertEqual({"alpha", "beta"}, {claim["id"] for claim in reopened["state"]["claims"]})
        self.action("start", provider="Codex", cutoff=None, workers=1, model="m2")
        done = self.wait()
        self.assertEqual(3, done["count"])
        self.assertEqual(1, done["state"]["workers"])
        self.assertFalse(done["state"].get("claims"))
        lines = (self.ctl / "assignments").read_text().splitlines()
        self.assertEqual(2, lines.count("codex-acp alpha"))
        self.assertEqual(2, lines.count("codex-acp beta"))
        self.assertEqual(["codex-acp gamma"], lines[-1:])
        self.assertEqual("fresh-fixture", (self.ctl / "loaded").read_text())

    def test_deferred_park_must_be_draft(self):
        (self.ctl / "beta.backlog").write_text("waterparks")
        (self.ctl / "omit-draft").touch()
        self.start("Antigravity")
        s = self.wait(error=True)
        self.assertIn("must be a draft", s["error"])
        self.assertEqual((1, {}), (s["count"], s["backlogs"]))


@unittest.skipUnless(
    os.environ.get("OADB_HISTORICAL_CHECKOUT"), "Needs the two local historical TSV runs"
)
class Historical(unittest.TestCase):
    def test_import(self):
        from desk import Desk

        root = Path(os.environ["OADB_HISTORICAL_CHECKOUT"])
        desk = Desk(root)
        desk.plan({"source": "national", "prompt": "Continue the original national park audit."})
        s = desk.snapshot()
        self.assertEqual(
            (151, 412, 261, "q6478516"),
            (s["count"], s["total"], s["total"] - s["count"], s["next"]["id"]),
        )
        self.assertEqual("Lake Winnepesaukah", s["next"]["name"])
        self.assertEqual("36.7%", f"{100 * s['count'] / s['total']:.1f}%")


if __name__ == "__main__":
    unittest.main()
