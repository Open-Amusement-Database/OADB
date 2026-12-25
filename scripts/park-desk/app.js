/* global AbortController, clearTimeout, document, fetch, Option, setTimeout, window */
const el = (id) => document.getElementById(id);
const text = (id, value) => {
  el(id).textContent = value;
};
const show = (id, value) => {
  el(id).hidden = !value;
};
const value = (id) => el(id).value;
let state, runKey, queueKey, checklistKey, optionsKey, savedKey, permissionKey, previewInputs;
let usageKey, cutoffSource;
let requestedModel = "",
  requestedEscalation = "",
  requestedMode = "",
  pendingAction = false,
  permissionInFlight = false;
const nationalPrompt =
  "Resume the existing US park inventory audit in the original national queue order, including drafts. Verify operating status, current and former attractions, relocations, publication and outstanding evidence. Commit each completed park locally.";

function params() {
  return {
    provider: value("provider"),
    model: value("model"),
    escalationModel: value("provider") === "Codex" ? value("escalationModel") : "",
    mode: el("modeField").hidden ? null : value("mode"),
    alwaysApprove: el("alwaysApprove").checked,
    workers: Number.isInteger(el("workers").valueAsNumber) ? el("workers").valueAsNumber : 1,
    cutoff: value("cutoff") === "" ? null : el("cutoff").valueAsNumber,
    antigravityCutoffs: Object.fromEntries(
      [...el("antigravityWindows").querySelectorAll("input")]
        .filter((input) => input.value !== "")
        .map((input) => [input.name, input.valueAsNumber]),
    ),
  };
}
function inputs() {
  return {
    source: value("source"),
    prompt: value("prompt"),
    queue: value("queuePath"),
    receipts: value("receiptPaths"),
    revision: value("revision"),
  };
}
async function action(name, extra = {}) {
  if (name === "permission") {
    if (permissionInFlight) return;
    permissionInFlight = true;
  } else if (pendingAction) return;
  if (name === "preview") previewInputs = JSON.stringify(inputs());
  if (name !== "permission") pendingAction = true;
  try {
    const r = await fetch("/api/action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: name, selectedId: state?.id, ...params(), ...extra }),
    });
    if (!r.ok) {
      // The open page can be showing an older request than the one still waiting.
      if (name === "permission") permissionKey = "";
      const error = Error((await r.json()).error);
      await refresh();
      throw error;
    }
    if (name === "new") {
      previewInputs = null;
      el("source").value = "prompt";
      for (const id of ["prompt", "queuePath", "receiptPaths", "revision"]) el(id).value = "";
      runKey = null;
    }
    await refresh();
  } catch (e) {
    text("message", e.message);
    show("message", true);
  } finally {
    if (name === "permission") permissionInFlight = false;
    else pendingAction = false;
  }
}
function button(label, click, className) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = label;
  b.onclick = click;
  b.className = className || "";
  return b;
}
function permissionButton(label, requestId, choice) {
  const b = button(label, (event) => {
    const node = event.currentTarget;
    action("permission", {
      requestId: node.dataset.requestId,
      choice: node.dataset.cancel ? null : node.dataset.choice,
    });
  });
  b.dataset.requestId = requestId;
  if (choice == null) b.dataset.cancel = "true";
  else b.dataset.choice = choice;
  return b;
}
function renderPermission(s) {
  const pending = s.permission;
  show("permission", pending);
  if (!pending) {
    permissionKey = "";
    el("permissionChoices").replaceChildren();
    return;
  }
  text("permissionTitle", pending.title || "");
  let detail = "";
  if (pending.detail) {
    try {
      detail = JSON.stringify(pending.detail, null, 2);
    } catch {
      detail = String(pending.detail);
    }
  }
  text("permissionDetail", detail);
  const sameRequest = pending.id === permissionKey && el("permissionChoices").childElementCount;
  if (sameRequest) return;
  permissionKey = pending.id;
  const options = Array.isArray(pending.options) ? pending.options : [];
  el("permissionChoices").replaceChildren(
    ...options.map((option) =>
      permissionButton(option.name || option.optionId, pending.id, option.optionId),
    ),
    permissionButton("Cancel", pending.id, null),
  );
}
function setOptions(id, options, wanted, placeholder = "Provider default") {
  const select = el(id);
  select.replaceChildren(
    new Option(placeholder, ""),
    ...options.map((o) => new Option(o.name, o.id)),
  );
  if (wanted && !options.length) select.add(new Option(wanted, wanted));
  if (wanted && [...select.options].some((o) => o.value === wanted)) select.value = wanted;
}
function ago(iso) {
  const then = Date.parse(iso);
  if (!then) return "";
  const seconds = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (seconds < 10) return "just now";
  if (seconds < 60) return seconds + "s ago";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return minutes + " min ago";
  return Math.round(minutes / 60) + " h ago";
}
function activityText(s) {
  const activity = s.activity || {};
  if (activity.status) return activity.at ? activity.status + " · " + ago(activity.at) : activity.status;
  if (s.busy === "Researching") return "Waiting for the current question.";
  return "";
}
function checklistEntries(groups) {
  return groups.flatMap(([, entries]) => entries);
}
function checklistList(groups) {
  const fragment = document.createDocumentFragment();
  for (const [group, entries] of groups) {
    const heading = document.createElement("h4");
    heading.textContent = group;
    const list = document.createElement("ul");
    for (const { label, status } of entries) {
      const row = document.createElement("li");
      const badge = document.createElement("span");
      badge.className = "item-state";
      badge.dataset.status = status;
      badge.textContent = status;
      row.append(badge, document.createTextNode(label));
      list.append(row);
    }
    fragment.append(heading, list);
  }
  return fragment;
}
function renderChecklist(s) {
  const ids = s.inflight?.length ? s.inflight : s.state.claim?.id ? [s.state.claim.id] : [];
  show("parkChecklist", ids.length > 0);
  if (!ids.length) {
    checklistKey = "";
    return;
  }
  if (ids.length === 1) {
    const note = activityText(s);
    show("activity", Boolean(note));
    text("activity", note);
    const groups = Object.entries(s.checklist || {});
    const name = s.rows.find((row) => row.id === ids[0])?.name || ids[0];
    const key = JSON.stringify([ids[0], name, groups]);
    if (checklistKey === key) return;
    checklistKey = key;
    const items = checklistEntries(groups);
    const reviewed = items.filter((item) => item.status === "Reviewed").length;
    text("checklistTitle", name + " research checklist");
    text(
      "checklistSummary",
      items.length
        ? reviewed + " of " + items.length + " listed items reviewed"
        : "Waiting for the worker’s first checklist.",
    );
    show("checklistBar", items.length > 0);
    el("checklistBar").max = items.length || 1;
    el("checklistBar").value = reviewed;
    el("checklistItems").replaceChildren(checklistList(groups));
    return;
  }
  show("activity", false);
  const blocks = ids.map((id) => ({
    id,
    name: s.rows.find((row) => row.id === id)?.name || id,
    groups: Object.entries((s.checklists || {})[id] || {}),
    status: (s.activities || {})[id]?.status || "",
    at: (s.activities || {})[id]?.at || "",
  }));
  const items = blocks.flatMap((block) => checklistEntries(block.groups));
  const reviewed = items.filter((item) => item.status === "Reviewed").length;
  text("checklistTitle", "Research checklists");
  text(
    "checklistSummary",
    items.length
      ? reviewed + " of " + items.length + " listed items reviewed"
      : "Waiting for the workers’ first checklists.",
  );
  show("checklistBar", items.length > 0);
  el("checklistBar").max = items.length || 1;
  el("checklistBar").value = reviewed;
  const key = JSON.stringify(blocks.map(({ id, name, groups, status }) => [id, name, groups, status]));
  if (checklistKey === key) {
    for (const block of blocks) {
      const note = el("checklistItems").querySelector(`[data-park="${block.id}"] p`);
      if (note) note.textContent = block.at ? block.status + " · " + ago(block.at) : block.status;
    }
    return;
  }
  checklistKey = key;
  const container = el("checklistItems");
  container.replaceChildren();
  for (const block of blocks) {
    const section = document.createElement("section");
    section.dataset.park = block.id;
    const heading = document.createElement("h4");
    heading.textContent = block.name;
    const note = document.createElement("p");
    note.textContent = block.status ? (block.at ? block.status + " · " + ago(block.at) : block.status) : "";
    section.append(heading, note, checklistList(block.groups));
    container.append(section);
  }
}

function renderUsage(s, usage, saved) {
  const container = el("antigravityWindows");
  const names = [...new Set([...Object.keys(usage?.windows || {}), ...Object.keys(saved)])];
  const key = JSON.stringify([runKey, names]);
  if (usageKey !== key) {
    const previous = Object.fromEntries(
      [...container.querySelectorAll("input")].map((i) => [i.name, i.value]),
    );
    container.replaceChildren();
    for (const name of names) {
      const heading = document.createElement("strong");
      heading.textContent = name;
      const info = document.createElement("small");
      const label = document.createElement("label");
      label.textContent = "Pause below % remaining";
      const input = Object.assign(document.createElement("input"), {
        type: "number",
        min: "0",
        max: "100",
        step: "any",
        placeholder: "Off",
        name,
        value: previous[name] ?? saved[name] ?? "",
      });
      input.setAttribute("aria-label", name + " pause below % remaining");
      label.append(input);
      container.append(heading, info, label);
    }
    usageKey = key;
  }
  container.querySelectorAll("small").forEach((info, index) => {
    const row = usage?.windows[names[index]];
    info.textContent = row
      ? row.remaining +
        "% remaining" +
        (row.resetsAt ? " · resets " + new Date(row.resetsAt).toLocaleString() : "")
      : "Reading unavailable";
  });
  for (const input of container.querySelectorAll("input")) input.disabled = Boolean(s.busy);
}

function render(s) {
  state = s;
  const key = s.root + "/" + (s.id || "");
  if (key !== runKey) {
    runKey = key;
    el("root").value = s.root;
    requestedModel = s.state.model || "";
    requestedEscalation = s.state.escalationModel || "";
    requestedMode = s.state.mode || "";
    el("alwaysApprove").checked = s.state.alwaysApprove === true;
    el("workers").value = s.state.workers || 1;
    if (s.state.provider) el("provider").value = s.state.provider;
    cutoffSource = null;
    usageKey = null;
    el("antigravityWindows").replaceChildren();
    optionsKey = null;
  }
  const current = value("provider"),
    codex = current === "Codex",
    grok = current === "Grok Build";
  const source = grok ? "grok" : "codex";
  if (cutoffSource !== source) {
    cutoffSource = source;
    el("cutoff").value = (grok ? s.state.grokCutoff : s.state.codexWeeklyCutoff) ?? "";
  }
  const conn = current === s.provider ? s.connection : {};
  const optKey = JSON.stringify([current, conn, requestedModel]);
  if (optionsKey !== optKey) {
    optionsKey = optKey;
    setOptions("model", conn.models || [], requestedModel);
    setOptions(
      "escalationModel",
      (conn.models || []).filter((option) => option.id !== value("model")),
      value("model") ? requestedEscalation : "",
      "Off",
    );
    setOptions("mode", conn.modes || [], requestedMode);
  }
  const apiAvailable = Boolean(conn.agent);
  show("escalationField", codex);
  text(
    "escalationHelp",
    value("model")
      ? "Workers can hand a difficult park to this model once. The next park starts with the main model."
      : "Choose a main model to enable handoffs for difficult parks.",
  );
  show("modeField", current !== "Grok Build" && (!apiAvailable || (conn.modes || []).length > 0));
  show("grokApproval", grok);
  text(
    "connected",
    apiAvailable
      ? "Connected · " + conn.agent
      : "Check this installation to see available options.",
  );
  text(
    "caps",
    [
      apiAvailable ? "Sign-in methods: " + (conn.auth.join(", ") || "provider-managed") : "",
      s.commands.length ? "Commands: " + s.commands.join(", ") : "",
      apiAvailable ? "Agent capabilities: " + JSON.stringify(conn.capabilities, null, 2) : "",
      conn.researchTools,
      Object.keys(s.toolCounts || {}).length
        ? "Observed calls in this queue\n" +
          Object.entries(s.toolCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([label, count]) => label + " · " + count)
            .join("\n")
        : "",
      curTools(s),
    ]
      .filter(Boolean)
      .join("\n\n"),
  );
  show("setup", !s.id);
  show("runHeader", s.id);
  show("progressPanel", s.total);
  show("imports", value("source") === "tsv");
  show("save", !s.id && s.preview && previewInputs === JSON.stringify(inputs()));
  text("scope", s.prompt);
  text("revisionView", "Starting revision " + (s.startRevision || "").slice(0, 12));
  const working = s.busy === "Researching";
  const locked = Boolean(s.busy || s.merging);
  const navigationLocked = Boolean(s.merging || (s.busy && !working));
  const listKey = JSON.stringify([s.root, s.runs, s.id, locked, navigationLocked]);
  if (savedKey !== listKey) {
    savedKey = listKey;
    el("saved").replaceChildren();
    for (const { id, count, total, prompt, provider, running, status } of s.runs) {
      const row = document.createElement("div");
      row.className = "saved-run";
      const open = button("", () => action("open", { id }));
      const title = document.createElement("span");
      title.textContent = prompt || id;
      open.title = prompt ? prompt + " · " + id : id;
      open.append(title);
      if (prompt) open.append(Object.assign(document.createElement("small"), { textContent: id }));
      open.disabled = navigationLocked || s.id === id;
      if (s.id === id) open.setAttribute("aria-current", "true");
      const detail = document.createElement("small");
      detail.className = "run-status";
      detail.textContent = [provider, status].filter(Boolean).join(" · ");
      if (running) detail.classList.add("running");
      if (status === "Permission needed" || status === "Needs attention") detail.classList.add("attention");
      const progress = document.createElement("small");
      progress.textContent = total ? count + " / " + total + " done" : "Progress unavailable";
      row.append(open);
      if (detail.textContent) row.append(detail);
      row.append(progress);
      if (!running && total && count === total) {
        const remove = button("Remove", () => action("remove", { id }), "link");
        remove.disabled = locked;
        remove.title = "Remove from Park Desk and keep all files";
        remove.setAttribute("aria-label", "Remove " + id + " from Park Desk");
        row.append(remove);
      }
      el("saved").append(row);
    }
    if (!s.runs.length)
      el("saved").append(
        Object.assign(document.createElement("small"), {
          textContent: "No saved runs in this checkout.",
        }),
      );
  }
  const fraction = s.total ? (100 * s.count) / s.total : 0;
  text("count", s.count + " / " + s.total);
  text("percent", fraction.toFixed(1) + "%");
  el("bar").value = fraction;
  const backlogs = s.backlogs || {};
  const deferred = Object.keys(backlogs).length;
  text(
    "remaining",
    s.completed.length +
      " complete · " +
      deferred +
      " deferred · " +
      (s.total - s.count) +
      " remaining",
  );
  const activeIds = s.actives?.length ? s.actives : s.active ? [s.active] : [];
  const escalations = s.state.escalations || {};
  text("activeLabel", activeIds.length > 1 ? "Active parks" : "Active park");
  text(
    "active",
    activeIds
      .map((id) => {
        const name = s.rows.find((row) => row.id === id)?.name || id;
        const model = escalations[id] && s.state.escalationModel;
        return model ? name + " · " + model : name;
      })
      .join(", ") || "—",
  );
  text("next", s.next ? s.next.name + " · " + s.next.id : "—");
  text(
    "status",
    s.resumeAt
      ? "Waiting for quota"
      : s.busy || (s.id ? (s.count === s.total ? "Queue finished" : "Paused") : "Preview"),
  );
  renderChecklist(s);
  show("backlogs", Boolean(s.id && s.backlogs));
  const qKey = JSON.stringify([
    s.root,
    s.startRevision,
    s.rows,
    s.completed,
    backlogs,
    escalations,
    s.active,
    activeIds,
  ]);
  if (qKey !== queueKey) {
    queueKey = qKey;
    el("rows").replaceChildren();
    const done = new Set(s.completed);
    const requests = Object.entries(escalations).reverse();
    show("escalations", requests.length > 0);
    text("escalationCount", requests.length);
    el("escalationHistory").replaceChildren(
      ...requests.map(([id, request]) => {
        const item = document.createElement("li");
        const name = s.rows.find((row) => row.id === id)?.name || id;
        const detail = document.createElement("small");
        detail.textContent =
          request.from + " → " + request.to + " · " + new Date(request.at).toLocaleString();
        item.textContent = name + " — " + request.reason;
        item.append(detail);
        return item;
      }),
    );
    for (const category of ["historical", "waterparks"]) {
      const parks = s.rows.filter((r) => backlogs[r.id] === category);
      text(category + "Count", parks.length);
      el(category).replaceChildren(
        ...parks.map((r) =>
          Object.assign(document.createElement("li"), {
            textContent: r.name + " · " + r.id,
          }),
        ),
      );
    }
    s.rows.forEach((r, i) => {
      const tr = el("rows").insertRow();
      tr.insertCell().textContent = i + 1;
      const n = tr.insertCell();
      n.textContent = r.name;
      n.append(
        Object.assign(document.createElement("small"), {
          textContent: r.id + (r.draft ? " · draft" : ""),
        }),
      );
      tr.insertCell().textContent = r.region || r.country || "—";
      tr.insertCell().textContent = backlogs[r.id]
        ? "Deferred"
        : done.has(r.id)
          ? "Complete"
          : activeIds.includes(r.id)
            ? "Active"
            : "Queued";
    });
  }
  const reading = grok ? s.state.grokUsage : codex && s.state.weekly;
  const agy = current === "Antigravity";
  const quotaState = s.state;
  const usage = quotaState.antigravityUsage;
  show("singleCutoff", !agy);
  show("reading", !agy);
  show("antigravityWindows", agy);
  if (agy) renderUsage(s, usage, quotaState.antigravityCutoffs || {});
  text(
    "window",
    grok
      ? "Grok Build · " + ((reading && reading.period) || "included") + " pool"
      : codex
        ? "Codex account · 7-day window"
        : current + " account",
  );
  text("reading", reading ? reading.remaining + "% remaining" : "—");
  text(
    "times",
    agy && usage
      ? "Read " + new Date(usage.at).toLocaleString()
      : reading
        ? "Read " +
          new Date(reading.at).toLocaleString() +
          (reading.resetsAt ? "\nResets " + new Date(reading.resetsAt).toLocaleString() : "")
        : "",
  );
  text(
    "quotaHelp",
    codex
      ? s.state.quotaError || "Leave blank to turn off the cutoff."
      : grok
        ? s.state.grokQuotaError || "Leave blank to turn off the cutoff."
        : agy
          ? quotaState.antigravityQuotaError ||
            (usage
              ? "A blank or zero five-hour cutoff lets Park Desk resume automatically when that quota resets."
              : "Check connection to read usage.")
          : "This integration has no verified machine-readable quota window.",
  );
  show("merge", s.queueBranch);
  el("merge").disabled = navigationLocked;
  text("merge", s.merging ? "Merging…" : "Merge into main");
  show("queueBranch", s.queueBranch || (s.id && s.count < s.total));
  text(
    "queueBranch",
    s.queueBranch
      ? s.queueBranch + " · Merge includes committed changes only." + (working ? " Research continues." : "")
      : "This queue will get its own worktree when you resume research.",
  );
  show("mergeMessage", s.mergeMessage);
  text("mergeMessage", s.mergeMessage || "");
  el("new").disabled = navigationLocked;
  const workspaceLocked = locked || s.runs.some((run) => run.running);
  el("root").disabled = el("switch").disabled = workspaceLocked;
  for (const id of [
    "source",
    "prompt",
    "queuePath",
    "receiptPaths",
    "revision",
    "preview",
    "connect",
    "save",
    "provider",
    "start",
    "export",
    "workers",
  ])
    el(id).disabled = locked;
  el("start").disabled ||= s.count === s.total;
  el("model").disabled = Boolean(s.busy) || !conn.models?.length;
  el("escalationModel").disabled = Boolean(s.busy) || !value("model") || !conn.models?.length;
  el("mode").disabled = Boolean(s.busy) || !conn.modes?.length;
  el("alwaysApprove").disabled = Boolean(s.busy);
  el("cutoff").disabled = Boolean(s.busy) || !(codex || grok);
  const failedQuota =
    s.state.blocker &&
    ((codex && s.state.quotaError && s.state.codexWeeklyCutoff != null) ||
      (grok && s.state.grokQuotaError && s.state.grokCutoff != null) ||
      (agy &&
        s.state.antigravityQuotaError &&
        Object.keys(s.state.antigravityCutoffs || {}).length));
  text(
    "start",
    failedQuota
      ? "Retry quota check"
      :     s.count || s.inflight?.length || s.state.claim
      ? "Resume research"
      : "Start research",
  );
  show("start", !working);
  show("waive", failedQuota && !locked);
  show("pause", working);
  el("pause").disabled = s.pausing;
  const several = (s.state.workers || 1) > 1;
  text(
    "pause",
    s.pausing
      ? several
        ? "Pausing after current parks…"
        : "Pausing after this park…"
      : s.resumeAt
        ? "Cancel auto-resume"
        : several
          ? "Pause after current parks"
          : "Pause after this park",
  );
  const msg =
    s.error ||
    (s.exported && "Handoff saved to " + s.root + "/" + s.exported) ||
    (s.busy
      ? s.pausing
        ? "Finishing the current operation before pausing."
        : s.resumeAt
          ? "Antigravity reached its five-hour limit. Park Desk will recheck quota and resume at " +
            new Date(s.resumeAt).toLocaleString() + " if quota is available."
          : s.busy + "…"
      : s.state.blocker ||
        (s.inflight?.length && !s.busy
          ? "Interrupted assignment · " + s.inflight.join(", ")
          : s.state.claim
            ? "Interrupted assignment · " + s.state.claim.id
            : ""));
  text("message", msg);
  show("message", msg);
  renderPermission(s);
}
function curTools(s) {
  return s.tools.length && s.provider === value("provider")
    ? "Observed tools: " + s.tools.join("\n")
    : "Tool activity appears when the provider uses a research tool.";
}
// A foreground refresh supersedes an old request from before sleep or tab suspension.
let pollTimer, currentRequest, lastSync, pollGeneration = 0;
async function refresh() {
  const generation = ++pollGeneration;
  clearTimeout(pollTimer);
  currentRequest?.abort();
  const request = new AbortController();
  currentRequest = request;
  let timer;
  try {
    const response = await Promise.race([
      fetch("/api/state", { signal: request.signal, cache: "no-store" }),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          request.abort();
          reject(Error("timeout"));
        }, 5000);
      }),
    ]);
    if (generation !== pollGeneration) return;
    if (!response.ok) throw Error("Cannot read the local workspace.");
    const snapshot = await response.json();
    if (generation !== pollGeneration) return;
    render(snapshot);
    lastSync = new Date().toLocaleTimeString();
    text("checklistSync", "Synced " + lastSync);
  } catch {
    if (generation !== pollGeneration) return;
    text("checklistSync", lastSync ? "Last synced " + lastSync : "Reconnecting…");
    text("message", "Live updates interrupted. Reconnecting to Park Desk…");
    show("message", true);
  } finally {
    clearTimeout(timer);
    if (generation === pollGeneration) pollTimer = setTimeout(refresh, 1000);
  }
}
el("switch").onclick = () => action("workspace", { root: value("root") });
el("new").onclick = () => action("new");
el("preview").onclick = () => action("preview", inputs());
el("save").onclick = () => action("save");
el("start").onclick = () => {
  if (!el("workers").reportValidity()) return;
  if (
    value("provider") === "Antigravity"
      ? [...el("antigravityWindows").querySelectorAll("input")].every((input) =>
          input.reportValidity(),
        )
      : el("cutoff").reportValidity()
  )
    action("start");
};
el("export").onclick = () => action("export");
el("merge").onclick = () => action("merge", { id: state.id });
el("pause").onclick = () => action("pause");
el("waive").onclick = () => {
  if (value("provider") === "Antigravity") {
    for (const input of el("antigravityWindows").querySelectorAll("input")) input.value = "";
  } else el("cutoff").value = "";
  action("start");
};
el("connect").onclick = () => action("connect");
el("model").onchange = () => {
  requestedModel = value("model");
  if (!requestedModel || requestedModel === requestedEscalation) requestedEscalation = "";
  render(state);
};
el("escalationModel").onchange = () => {
  requestedEscalation = value("escalationModel");
};
el("mode").onchange = () => {
  requestedMode = value("mode");
};
el("provider").onchange = () => {
  requestedModel = requestedEscalation = requestedMode = "";
  render(state);
  action("connect");
};
el("source").onchange = () => {
  if (value("source") === "national" && !value("prompt")) el("prompt").value = nationalPrompt;
  if (value("source") !== "national" && value("prompt") === nationalPrompt) el("prompt").value = "";
  render(state);
};
el("setup").oninput = () => {
  show("save", false);
};
window.addEventListener("focus", refresh);
window.addEventListener("online", refresh);
window.addEventListener("pageshow", (e) => {
  if (e.persisted) refresh();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh();
});
refresh();
