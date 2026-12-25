"""ACP v1 over stdio and signed-in provider quota readers."""

import json
import math
import os
import queue
import re
import shutil
import signal
import subprocess
import threading
import time
from contextlib import contextmanager
from datetime import datetime, timezone
from functools import partial

from runs import now

HINT = {
    "Codex": "Install @agentclientprotocol/codex-acp or enable npx, then run codex login.",
    "Antigravity": "Install the Antigravity CLI with agy acp support, then run agy acp --login.",
    "Grok Build": "Install the unified Grok Build CLI (grok 2.x) and run grok to sign in.",
    "Cursor": "Use a Cursor Agent CLI release with ACP support and run agent login.",
}


def command(provider, always_approve=False):
    if provider == "Codex":
        if shutil.which("codex-acp"):
            return ["codex-acp"]
        adapter = "@agentclientprotocol/codex-acp@2.14.0"
        if os.environ.get("CODEX_PATH"):
            return ["npx", "--yes", adapter]
        # The adapter bundles Codex 0.176.x, whose catalog can omit GPT-6.3 Astra.
        # Resolve the newer CLI on the PATH that npx creates for these packages.
        return [
            "npx", "--yes", f"--package={adapter}", "--package=@openai/codex@0.177.1",
            "env", "CODEX_PATH=codex", "codex-acp",
        ]
    if provider == "Antigravity":
        return ["agy", "acp"]
    if provider == "Grok Build":
        args = ["grok", "--no-auto-update", "agent"]
        if always_approve:
            args.append("--always-approve")
        args.append("stdio")
        return args
    if provider == "Cursor":
        seen = set()
        for name in ("cursor-agent", "agent"):
            cli = shutil.which(name)
            if not cli or os.path.realpath(cli) in seen:
                continue
            seen.add(os.path.realpath(cli))
            # Old Cursor releases treat unknown positional words as chat prompts.
            help_text = subprocess.run(
                [cli, "--help"], capture_output=True, text=True, timeout=10, check=False
            ).stdout
            if any(line.split()[:1] == ["acp"] for line in help_text.splitlines()):
                return [cli, "acp"]
        raise ValueError("No installed Cursor CLI reports an acp subcommand.")
    raise ValueError("Select a supported provider.")


class AuthenticationRequired(ValueError):
    """ACP requires a sign-in before the client can use the session."""


class RPC:
    def __init__(self, args, root, fd=None):
        self.messages = queue.Queue()
        self.number = 0
        self.process = subprocess.Popen(
            args,
            cwd=root,
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            start_new_session=True,
            pass_fds=() if fd is None else (fd,),
        )
        threading.Thread(target=self.receive, daemon=True).start()

    def receive(self):
        try:
            for line in self.process.stdout:
                self.messages.put(json.loads(line))
        except (ValueError, OSError):
            pass
        finally:
            self.messages.put(None)

    def send(self, message):
        self.process.stdin.write(json.dumps({"jsonrpc": "2.0", **message}).encode() + b"\n")
        self.process.stdin.flush()

    def ask(self, method, params, on_message=None, timeout=45):
        self.number += 1
        request_id = self.number
        self.send({"id": request_id, "method": method, "params": params})
        end = time.monotonic() + timeout
        while True:
            try:
                msg = self.messages.get(timeout=max(0, end - time.monotonic()))
            except queue.Empty:
                raise ValueError(
                    f"Timed out waiting for {method}. Check the CLI installation and sign-in."
                )
            if msg is None:
                raise ValueError(
                    f"CLI exited before answering {method}. Check ACP support and sign-in."
                )
            if msg.get("id") == request_id and "method" not in msg:
                if "error" in msg:
                    if msg["error"].get("code") == -32000:
                        raise AuthenticationRequired("Authentication required.")
                    raise ValueError(f"{method}: {msg['error'].get('message', 'provider error')}")
                return msg.get("result", {})
            if "method" in msg:
                response = on_message(msg["method"], msg.get("params", {})) if on_message else None
                if "id" in msg:
                    reply = (
                        {"result": response}
                        if response is not None
                        else {"error": {"code": -32601, "message": "Client method unavailable"}}
                    )
                    self.send(dict(id=msg["id"], **reply))

    def close(self):
        try:
            self.process.stdin.close()
        except BrokenPipeError:
            pass
        try:
            self.process.wait(timeout=1)
        except subprocess.TimeoutExpired:
            try:
                os.killpg(self.process.pid, signal.SIGTERM)
                self.process.wait(timeout=3)
            except subprocess.TimeoutExpired:
                os.killpg(self.process.pid, signal.SIGKILL)
                self.process.wait()
            except ProcessLookupError:
                pass
        self.process.stdout.close()


def looks_like_command(sentence):
    lowered = sentence.lower().strip()
    if lowered.startswith(("file ", "run ", "exec ", "cat ", "git ", "/", "http://", "https://")):
        return True
    return sentence.count("/") >= 2 and sentence.count(" ") <= 1


def latest_question(text):
    """Last stated question, skipping tool lines and the research-tools preamble."""
    lines = [
        line
        for line in text.replace("\r", "\n").splitlines()
        if not line.strip().lower().startswith("research tools:")
    ]
    blob = " ".join(" ".join(lines).split())
    if not blob:
        return ""
    parts = re.split(r"(?<=[.?!])\s+", blob)
    for sentence in reversed(parts):
        sentence = sentence.strip(" -")
        if 12 <= len(sentence) <= 240 and " " in sentence and not looks_like_command(sentence):
            return sentence
    return ""


def tool_categories(update):
    """Match fixed labels only. Raw tool inputs never enter the usage file."""
    raw = update.get("rawInput")
    text = str(update.get("title", ""))
    if isinstance(raw, dict):
        text += " " + " ".join(str(raw.get(k, "")) for k in (
            "command", "CommandLine", "cmd", "path", "Path", "file", "file_path"
        ))
    elif isinstance(raw, str):
        text += " " + raw
    labels = set(re.findall(
        r"\b(?:research:(?:fetch|wiki|commons|inventory|osm|progress|finish|report)|image:commons)\b", text
    ))
    if re.search(r"\bpython3?\s+-(?:c\b|\s|<)|\bnode\s+(?:-e\b|<<)", text):
        labels.add("Inline scripts")
    if update.get("kind") == "edit" and re.search(r"\.(?:py|[cm]?js|ts|sh)\b", text):
        labels.add("Script edits")
    if "grounding-api-redirect/" in text:
        labels.add("Search redirects")
    if "urlopen(" in text or re.search(r"\bcurl\s", text):
        labels.add("Direct HTTP requests")
    return labels


def tool_detail(update):
    """Short URL, query, or path from a tool call, kept for the capabilities list."""
    raw = update.get("rawInput")
    if isinstance(raw, dict):
        for key in ("url", "uri", "query", "search_term", "q", "pattern", "path", "file", "command"):
            value = raw.get(key)
            if isinstance(value, str) and value.strip():
                return " ".join(value.split())[:180]
    elif isinstance(raw, str) and raw.strip():
        return " ".join(raw.split())[:180]
    locations = update.get("locations") or []
    if locations and isinstance(locations[0], dict):
        path = locations[0].get("path")
        if isinstance(path, str) and path.strip():
            return path[:180]
    return ""


def choices(options):
    values = []
    for option in options:
        if "options" in option:
            values.extend(choices(option["options"]))
        else:
            values.append({"id": option["value"], "name": option["name"]})
    return values


# Ask, Agent, and Plan select how the agent works. They do not choose when it asks.
INTERACTION_MODE_IDS = {"ask", "plan", "agent", "default"}


def advertised_modes(session):
    """Return (options, current id, config id) for an ACP mode control."""
    config = next(
        (
            c
            for c in session.get("configOptions") or []
            if c.get("category", c.get("id")) == "mode" and c.get("type") == "select"
        ),
        None,
    )
    if config:
        return choices(config.get("options") or []), config.get("currentValue"), config.get("id")
    legacy = session.get("modes") or {}
    options = []
    for item in legacy.get("availableModes") or []:
        if not isinstance(item, dict):
            continue
        option_id = item["modeId"] if "modeId" in item else item.get("id")
        if option_id and item.get("name"):
            options.append({"id": option_id, "name": item["name"]})
    return options, legacy.get("currentModeId"), None


def permission_mode_options(options):
    if not options or {option["id"] for option in options} <= INTERACTION_MODE_IDS:
        return []
    return options


def sign_in(rpc, init, notify=None):
    methods = {m.get("id") for m in init.get("authMethods") or []}
    if not methods:
        return
    if os.environ.get("XAI_API_KEY") and "xai.api_key" in methods:
        method_id = "xai.api_key"
    elif "cached_token" in methods:
        method_id = "cached_token"
    else:
        raise ValueError("Run grok login first, or set XAI_API_KEY.")
    rpc.ask("authenticate", {"methodId": method_id, "_meta": {"headless": True}}, notify)


class Session:
    def __init__(
        self, rpc, root, event, permission, session_id=None, authenticate=False, always_approve=False
    ):
        self.rpc, self.event, self.permission = rpc, event, permission
        self.text = []
        self.narration = []
        self.published_question = ""
        self.reported_tools = False
        self.observed = set()
        init = rpc.ask(
            "initialize",
            {
                "protocolVersion": 1,
                "clientCapabilities": {},
                "clientInfo": {"name": "oadb-park-desk", "version": "1"},
            },
            self.message,
            timeout=90,
        )
        if init.get("protocolVersion") != 1:
            raise ValueError("The CLI did not negotiate ACP v1.")
        if authenticate:
            sign_in(rpc, init, self.message)
        self.info = {
            "agent": init.get("agentInfo", {}).get("name", "ACP agent"),
            "auth": [m.get("name", m.get("id", "")) for m in init.get("authMethods", [])],
            "capabilities": init.get("agentCapabilities", {}),
            "models": [],
            "modes": [],
        }
        params = {"cwd": str(root), "mcpServers": []}
        if always_approve:
            params["_meta"] = {"yoloMode": True}
        session = None
        if session_id:
            try:
                session = rpc.ask(
                    "session/load",
                    {**params, "sessionId": session_id},
                    self.message,
                    timeout=180,
                )
            except AuthenticationRequired:
                raise
            except ValueError:
                pass
        self.resumed = session is not None
        if self.resumed:
            # ACP session/load can return only settings for the requested session.
            self.sid = session.get("sessionId", session_id)
        else:
            session = rpc.ask("session/new", params, self.message)
            self.sid = session.get("sessionId")
            if not self.sid:
                raise ValueError("session/new did not return a session ID.")
        self.options = {}
        for category in ("model",):
            plural = category + "s"
            config = next(
                (
                    c
                    for c in session.get("configOptions", [])
                    if c.get("category", c["id"]) == category and c.get("type") == "select"
                ),
                None,
            )
            if config:
                self.options[category] = config["id"]
                self.info[plural] = choices(config["options"])
                self.info[category] = config["currentValue"]
            else:
                old = session.get(plural) or {}
                label = category.capitalize()
                self.info[plural] = [
                    {
                        "id": x[category + "Id"] if category + "Id" in x else x["id"],
                        "name": x["name"],
                    }
                    for x in old.get("available" + label + "s", [])
                ]
                self.info[category] = old.get("current" + label + "Id")
        mode_options, mode_current, mode_config = advertised_modes(session)
        mode_options = permission_mode_options(mode_options)
        if mode_options and mode_config:
            self.options["mode"] = mode_config
        self.info["modes"] = mode_options
        self.info["mode"] = mode_current if mode_options else None
        self.event("connection", self.info)

    def select(self, category, value):
        if not value or self.info.get(category) == value:
            return
        available = self.info.get(category + "s") or []
        # Grok advertises Ask/Agent/Plan here. Those are not permission settings.
        if category == "mode" and not available:
            return
        if value not in {o["id"] for o in available}:
            raise ValueError(f"Selected {category} is unavailable. Reconnect to refresh choices.")
        if category in self.options:
            self.rpc.ask(
                "session/set_config_option",
                {"sessionId": self.sid, "configId": self.options[category], "value": value},
                self.message,
            )
        else:
            self.rpc.ask(
                "session/set_" + category,
                {"sessionId": self.sid, category + "Id": value},
                self.message,
            )

    def message(self, method, params):
        if method == "session/request_permission":
            return self.permission(params)
        if method == "session/update":
            update = params["update"]
            kind = update["sessionUpdate"]
            if kind in ("agent_message_chunk", "agent_thought_chunk") and update.get("content", {}).get("type") == "text":
                chunk = update["content"]["text"]
                if kind == "agent_message_chunk":
                    self.text.append(chunk)
                    if not self.reported_tools:
                        first = "".join(self.text)[:1000]
                        line, newline, _ = first.partition("\n")
                        if line.startswith("Research tools:") and newline:
                            self.event("researchTools", line)
                            self.reported_tools = True
                        elif newline or len(first) == 1000:
                            self.reported_tools = True
                self.note_narration(chunk)
            elif kind == "plan":
                for entry in update.get("entries") or []:
                    if entry.get("status") == "in_progress" and entry.get("content"):
                        self.event("question", " ".join(str(entry["content"]).split())[:240])
                        break
            elif kind in ("tool_call", "tool_call_update"):
                # Loaded session history arrives before sid is assigned.
                call = update.get("toolCallId")
                if call and hasattr(self, "sid"):
                    labels = {label for label in tool_categories(update) if (call, label) not in self.observed}
                    if labels:
                        self.observed.update((call, label) for label in labels)
                        self.event("usage", labels)
                if not update.get("title"):
                    return
                self.note_narration("", flush=True)
                self.event(
                    "tool",
                    {"title": update["title"][:160], "detail": tool_detail(update)},
                )
            elif kind == "available_commands_update":
                self.event("commands", [c["name"] for c in update["availableCommands"]])
            elif kind == "config_option_update" and hasattr(self, "sid"):
                self.event("config", [c.get("name", c["id"]) for c in update["configOptions"]])

    def note_narration(self, chunk, *, flush=False):
        if chunk:
            self.narration.append(chunk)
        if not flush and chunk and not re.search(r"[.?!]\s*$|\n", chunk):
            return
        question = latest_question("".join(self.narration))
        if question and question != self.published_question:
            self.published_question = question
            self.event("question", question)
        if sum(len(part) for part in self.narration) > 4000:
            self.narration = ["".join(self.narration)[-1500:]]

    def prompt(self, message):
        self.text.clear()
        result = self.rpc.ask(
            "session/prompt",
            {"sessionId": self.sid, "prompt": [{"type": "text", "text": message}]},
            self.message,
            timeout=6 * 3600,
        )
        if result.get("stopReason") != "end_turn":
            raise ValueError("Provider stopped: " + str(result.get("stopReason")))
        return "".join(self.text)


@contextmanager
def connect(provider, root, event, permission, fd=None, session_id=None, always_approve=False):
    rpc = None
    if always_approve:
        permission = partial(permission, always_approve=True)
    approve = always_approve and provider == "Grok Build"
    try:
        rpc = RPC(command(provider, always_approve=approve), root, fd)
        yield Session(
            rpc,
            root,
            event,
            permission,
            session_id,
            authenticate=provider == "Grok Build",
            always_approve=approve,
        )
    except AuthenticationRequired as e:
        hint = "Run agy acp --login, then retry." if provider == "Antigravity" else HINT[provider]
        raise AuthenticationRequired(f"{provider}: {e} {hint}") from e
    except (OSError, ValueError, subprocess.TimeoutExpired) as e:
        hint = f" {HINT[provider]}" if rpc is None or provider != "Antigravity" else ""
        raise ValueError(f"{provider}: {e}{hint}") from e
    finally:
        if rpc:
            rpc.close()


def seven_day(response):
    limit = (response.get("rateLimitsByLimitId") or {}).get("codex")
    if limit is None:
        limit = response.get("rateLimits") or {}
        if limit.get("limitId") not in (None, "codex"):
            raise ValueError("No Codex account quota in the response.")
    for w in (limit.get("primary"), limit.get("secondary")):
        if w and w.get("windowDurationMins") == 10080:
            used = w.get("usedPercent")
            if type(used) not in (float, int) or not math.isfinite(used) or not 0 <= used <= 100:
                raise ValueError("Invalid usedPercent in the Codex weekly quota.")
            reset = w.get("resetsAt")
            return {
                "remaining": 100 - used,
                "windowMinutes": 10080,
                "at": now(),
                "resetsAt": datetime.fromtimestamp(reset, timezone.utc).isoformat()
                if reset is not None
                else None,
            }
    raise ValueError("Codex did not return a seven-day account quota window.")


def amount(value):
    if isinstance(value, dict):
        value = value.get("val")
    if type(value) not in (int, float) or not math.isfinite(value):
        return None
    return value


def grok_window(payload):
    """Included-pool remaining percent from an `_x.ai/billing` result."""
    if not isinstance(payload, dict):
        raise ValueError("Grok Build billing response was empty.")
    config = payload.get("config")
    if not isinstance(config, dict):
        config = payload
    used = amount(config.get("creditUsagePercent"))
    if used is None:
        limit = amount(config.get("monthlyLimit"))
        spent = amount(config.get("used"))
        if limit and spent is not None:
            used = 100 * spent / limit
    if used is None or not 0 <= used <= 100:
        raise ValueError("Grok Build did not return included usage.")
    period = config.get("currentPeriod")
    if not isinstance(period, dict):
        period = {}
    kind = str(period.get("type") or "")
    if "WEEK" in kind.upper():
        label = "Weekly"
    elif "MONTH" in kind.upper():
        label = "Monthly"
    else:
        label = "Included"
    end = period.get("end") or config.get("billingPeriodEnd")
    if end is not None and not isinstance(end, str):
        raise ValueError("Invalid Grok Build reset time.")
    return {
        "remaining": 100 - used,
        "resetsAt": end,
        "at": now(),
        "period": label,
        "tier": payload.get("subscriptionTier"),
    }


def grok_quota(root):
    rpc = RPC(command("Grok Build"), root)
    try:
        init = rpc.ask(
            "initialize",
            {
                "protocolVersion": 1,
                "clientCapabilities": {},
                "clientInfo": {"name": "oadb-park-desk", "version": "1"},
            },
        )
        if init.get("protocolVersion") != 1:
            raise ValueError("The CLI did not negotiate ACP v1.")
        sign_in(rpc, init)
        return grok_window(rpc.ask("_x.ai/billing", {}))
    finally:
        rpc.close()


def codex_quota(root):
    rpc = RPC(["codex", "app-server", "--stdio"], root)
    try:
        rpc.ask("initialize", {"clientInfo": {"name": "oadb-park-desk", "version": "1"}})
        rpc.send({"method": "initialized"})
        return seven_day(rpc.ask("account/rateLimits/read", {}))
    finally:
        rpc.close()


def antigravity_usage(root):
    report = subprocess.run(
        ["agy", "-p", "/usage"], cwd=root, stdin=subprocess.DEVNULL,
        capture_output=True, text=True, timeout=30, check=True,
    )
    windows = {}
    for line in report.stdout.splitlines():
        group, window, percent, reset = (field.strip() for field in line.split("\t"))
        if not group or window not in ("Weekly Limit Remaining", "Five Hour Limit Remaining"):
            raise ValueError("Unrecognized Antigravity quota window.")
        key = group + " · " + ("Weekly" if window.startswith("Weekly") else "Five-hour")
        if key in windows or not re.fullmatch(r"\d+(?:\.\d+)?%", percent):
            raise ValueError("Invalid Antigravity quota reading.")
        remaining = float(percent[:-1])
        if not 0 <= remaining <= 100:
            raise ValueError("Antigravity quota outside 0–100%.")
        # Unused windows can have an empty final column or an epoch timestamp.
        if reset:
            when = datetime.fromisoformat(reset.replace("Z", "+00:00"))
            if when.tzinfo is None:
                raise ValueError("Invalid Antigravity reset time.")
            if when.timestamp() <= 0:
                reset = None
        windows[key] = {"remaining": remaining, "resetsAt": reset or None}
    if not windows:
        raise ValueError("Empty Antigravity usage report.")
    return {"at": now(), "windows": windows}
