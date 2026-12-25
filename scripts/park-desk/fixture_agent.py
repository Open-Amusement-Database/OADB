"""Disposable acceptance-test ACP peer. Invoked only from test_desk.py's private PATH."""

import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

cli = Path(sys.argv[0]).name
control = Path(os.environ["OADB_DESK_TEST_CONTROL"])

if cli == "agy" and sys.argv[1:] == ["-p", "/usage"]:
    reports = control / "antigravity-usage"
    if reports.exists():
        values = json.loads(reports.read_text())
        print(values[0])
        reports.write_text(json.dumps(values[1:] or values))
    else:
        print("Gemini Models\tWeekly Limit Remaining\t100%\t1970-01-01T00:00:00Z")
    sys.exit()


def emit(data):
    print(json.dumps({"jsonrpc": "2.0", **data}), flush=True)


if cli == "grok":
    grok_args = [arg for arg in sys.argv[1:] if arg != "--no-auto-update"]
    if grok_args not in (["agent", "stdio"], ["agent", "--always-approve", "stdio"]):
        sys.exit("Expected grok agent stdio")
    with (control / "grok-argv").open("a") as log:
        log.write(" ".join(grok_args) + "\n")
if "--help" in sys.argv:
    print("Commands:\n  acp    Agent Client Protocol")
    sys.exit()
for line in sys.stdin:
    m = json.loads(line)
    method = m.get("method")
    if "id" not in m or not method:
        continue
    if method == "initialize":
        result = {"protocolVersion": 1, "agentInfo": {"name": cli}, "agentCapabilities": {}}
    elif method == "account/rateLimits/read":
        file = control / "quota"
        readings = json.loads(file.read_text())
        reading = readings[0]
        file.write_text(json.dumps(readings[1:] or readings))
        if reading == "error":
            emit({"id": m["id"], "error": {"code": -1, "message": "Quota temporarily unavailable"}})
            continue
        result = {
            "rateLimitsByLimitId": {
                "codex": {
                    "secondary": {"windowDurationMins": 300, "usedPercent": 1},
                    "primary": {
                        "windowDurationMins": 10080,
                        "usedPercent": 100 - reading,
                        "resetsAt": 1800000000,
                    },
                }
            }
        }
    elif method == "_x.ai/billing":
        file = control / "billing"
        if file.exists():
            readings = json.loads(file.read_text())
            result = readings[0]
            file.write_text(json.dumps(readings[1:] or readings))
        else:
            result = {
                "subscriptionTier": "Super",
                "config": {
                    "creditUsagePercent": 20,
                    "currentPeriod": {
                        "type": "USAGE_PERIOD_TYPE_WEEKLY",
                        "end": "2026-12-14T00:00:00Z",
                    },
                },
            }
        if result == "error":
            emit({"id": m["id"], "error": {"code": -1, "message": "Billing temporarily unavailable"}})
            continue
    elif method in ("session/new", "session/load"):
        if (control / "auth-required").exists():
            emit({"id": m["id"], "error": {"code": -32000, "message": "Authentication required"}})
            continue
        root = Path(m["params"]["cwd"])
        model = "m1"
        if cli == "grok":
            (control / "grok-session-meta").write_text(
                json.dumps(
                    {
                        "method": method,
                        "yoloMode": (m["params"].get("_meta") or {}).get("yoloMode"),
                    }
                )
            )
        result = {
            "configOptions": [
                {
                    "id": "engine",
                    "category": "model",
                    "name": "Model",
                    "type": "select",
                    "currentValue": "m1",
                    "options": [
                        {"value": "m1", "name": "First"},
                        {"value": "m2", "name": "Second"},
                    ],
                }
            ],
        }
        if method == "session/load":
            session_id = m["params"]["sessionId"]
            (control / "loaded").write_text(session_id)
        else:
            session_id = "fresh-fixture"
            result["sessionId"] = session_id
        if cli == "grok":
            result["modes"] = {
                "currentModeId": "default",
                "availableModes": [
                    {"id": "default", "name": "Agent"},
                    {"id": "plan", "name": "Plan"},
                    {"id": "ask", "name": "Ask"},
                ],
            }
    elif method == "session/set_mode":
        (control / "set-mode").write_text(m["params"].get("modeId", ""))
        result = {}
    elif method == "session/set_config_option":
        assert m["params"]["sessionId"] == session_id
        assert m["params"]["value"] == "m2"
        model = m["params"]["value"]
        result = {}
    elif method == "session/prompt":
        assert m["params"]["sessionId"] == session_id
        message = m["params"]["prompt"][0]["text"]
        if "Resolve every conflicted file" in message:
            for path in root.rglob("*"):
                if not path.is_file() or ".git" in path.parts:
                    continue
                text = path.read_text(errors="replace")
                if "<<<<<<<" not in text:
                    continue
                kept = [
                    line
                    for line in text.splitlines(keepends=True)
                    if not line.startswith(("<<<<<<<", "=======", ">>>>>>>"))
                ]
                path.write_text("".join(kept))
                subprocess.run(["git", "add", "--", path], cwd=root, check=True)
            result = {"stopReason": "end_turn"}
        elif (root / "parks.json").exists():
            parks = json.loads((root / "parks.json").read_text())
            ids = [
                p["id"]
                for region in ["Georgia", "Tennessee"]
                for p in parks
                if p["region"] == region
            ]
            emit(
                {
                    "method": "session/update",
                    "params": {
                        "update": {
                            "sessionUpdate": "agent_message_chunk",
                            "content": {"type": "text", "text": json.dumps(ids)},
                        }
                    },
                }
            )
        else:
            row = json.loads(re.search(r"Assigned starting row: (.*)", message)[1])
            key = row["id"]
            ledger = root / re.search(r"Ledger: (\S+/ledgers/\S+\.md)", message)[1]
            marker = ledger.parent.parent / "results" / (key + ".json")
            base = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip()
            result_doc = {"parkId": key, "complete": True, "base": base, "merges": []}
            disposition = control / (key + ".backlog")
            if disposition.exists():
                result_doc["backlog"] = disposition.read_text()
                if not (control / "omit-draft").exists():
                    park = root / f"src/content/parks/{key}.json"
                    record = json.loads(park.read_text())
                    record["draft"] = True
                    park.write_text(json.dumps(record))
                    subprocess.run(["git", "add", park], cwd=root, check=True)
            with (control / "assignments").open("a") as log:
                print(cli, key, file=log)
            (control / "last-prompt").write_text(message)
            with (control / "models").open("a") as log:
                print(key, model, file=log)
            if (control / (key + ".escalate")).exists():
                note = root / ".oadb-agent/research-notes" / (key + ".md")
                reason = "Two sources disagree about a transfer"
                if model == "m1":
                    assert "To hand off" in message
                    note.parent.mkdir(parents=True, exist_ok=True)
                    note.write_text("Partial evidence")
                    with ledger.open("a") as f:
                        f.write("Transfer evidence gathered.\n")
                    subprocess.run(
                        [sys.executable, "-B", os.environ["OADB_DESK_TEST_PROGRESS"],
                         "escalate", "--reason", reason],
                        cwd=root, stdout=subprocess.DEVNULL, check=True,
                    )
                    emit({"id": m["id"], "result": {"stopReason": "end_turn"}})
                    continue
                assert reason in message and "To hand off" not in message
                assert "Transfer evidence gathered" in ledger.read_text()
                assert note.read_text() == "Partial evidence"
                subprocess.run(["git", "add", "--", note], cwd=root, check=True)
            if (control / "overlap").exists():
                deadline = time.time() + 5
                while time.time() < deadline:
                    logged = (control / "assignments").read_text().splitlines()
                    if len(logged) >= 2:
                        break
                    time.sleep(0.02)
            if (control / "fail").exists():
                sys.exit(0)
            if (control / "quota-reached").exists():
                emit({"method": "session/update", "params": {"update": {
                    "sessionUpdate": "agent_message_chunk",
                    "content": {"type": "text", "text": "Private output\n⚠ Individual quota reached. Resets in 3h0m53s."},
                }}})
                emit({"id": m["id"], "result": {"stopReason": "end_turn"}})
                continue
            emit(
                {
                    "method": "session/update",
                    "params": {
                        "update": {
                            "sessionUpdate": "agent_thought_chunk",
                            "content": {
                                "type": "text",
                                "text": "Whether Alpha is still operating.\n",
                            },
                        }
                    },
                }
            )
            emit(
                {
                    "method": "session/update",
                    "params": {
                        "update": {
                            "sessionUpdate": "tool_call",
                            "title": "Read fixture evidence",
                            "toolCallId": "fixture-1",
                            "kind": "read",
                            "rawInput": {"url": "https://example.test/alpha"},
                        }
                    },
                }
            )
            if (control / "usage").exists():
                for kind in ("tool_call", "tool_call_update"):
                    emit({"method": "session/update", "params": {"update": {
                        "sessionUpdate": kind, "toolCallId": "fixture-2", "kind": "execute",
                        "title": "Research", "rawInput": {"command": "pnpm research:fetch https://private.test"},
                    }}})
            if (control / "permission").exists():
                expected = (control / "permission").read_text() or "once"
                options = [{"optionId": "deny", "kind": "reject_once"}]
                if expected == "once":
                    options.insert(0, {"optionId": "once", "name": "Allow once", "kind": "allow_once"})
                elif expected == "always":
                    options.append({"options": [{"optionId": "yes", "kind": "allow_always"}]})
                    expected = "yes"
                emit(
                    {
                        "id": 998,
                        "method": "session/request_permission",
                        "params": {
                            "toolCall": {"title": "Read fixture", "toolCallId": "fixture-1"},
                            "options": options,
                        },
                    }
                )
                assert json.loads(sys.stdin.readline())["result"]["outcome"]["optionId"] == expected
            if (control / "merge").exists() and key == "alpha":
                result_doc["merges"] = [{"retired": "parks/beta", "retained": "parks/alpha"}]
                subprocess.run(
                    ["git", "rm", "src/content/parks/beta.json"],
                    cwd=root,
                    stdout=subprocess.DEVNULL,
                    check=True,
                )
            marker.parent.mkdir(parents=True, exist_ok=True)
            ledger.parent.mkdir(parents=True, exist_ok=True)
            if (control / "share").exists() and key in ("alpha", "beta"):
                note = root / "src/shared-note.md"
                note.parent.mkdir(parents=True, exist_ok=True)
                previous = note.read_text() if note.exists() else ""
                note.write_text(previous + key + "\n")
                subprocess.run(["git", "add", "--", note], cwd=root, check=True)
            ledger.write_text(
                f"# {key}\n\nFixture inventory and operating status reviewed; no content changes required.\n"
            )
            marker.write_text(json.dumps(result_doc))
            subprocess.run(["git", "add", "--", marker, ledger], cwd=root, check=True)
            subprocess.run(["git", "commit", "-qm", f"Review {key}"], cwd=root, check=True)
            if (control / "crash").exists():
                (control / "committed").touch()
                sys.stdin.read()  # Real coordinator death closes this pipe and releases the checkout lock.
                sys.exit()
        result = {"stopReason": "end_turn"}
    else:
        result = {}
    emit({"id": m["id"], "result": result})
