import {
  buildQuery,
  defaults,
  fields,
  flags,
  initialFilter,
  labels,
  numeric,
  pageSize,
  queryUnit,
  rmcConversions,
  type Filter,
  type Table,
} from "./query";
import { displayNumber, displayUnits } from "./units";
import { resultsFile, type Result } from "./query-download";

const form = document.querySelector<HTMLFormElement>("#query")!;
const builder = form.querySelector<HTMLFieldSetElement>("#builder")!;
const editor = form.querySelector<HTMLFieldSetElement>("#editor")!;
const sql = form.querySelector<HTMLTextAreaElement>("#sql")!;
const filters = form.querySelector<HTMLElement>("#filters")!;
const add = form.querySelector<HTMLButtonElement>("#add")!;
const toggle = form.querySelector<HTMLButtonElement>("#toggle-sql")!;
const sort = form.querySelector<HTMLSelectElement>("#sort")!;
const direction = form.querySelector<HTMLSelectElement>("#direction")!;
const match = form.querySelector<HTMLSelectElement>("#match")!;
const error = form.querySelector<HTMLElement>("#query-error")!;
const results = document.querySelector<HTMLElement>("#results")!;
const grid = results.querySelector<HTMLElement>("#grid")!;
const range = results.querySelector<HTMLElement>("#range")!;
const previous = results.querySelector<HTMLButtonElement>("#previous")!;
const next = results.querySelector<HTMLButtonElement>("#next")!;
const download = results.querySelector<HTMLDetailsElement>("#download")!;
const downloadStatus = results.querySelector<HTMLElement>("#download-status")!;
const preview: Result = JSON.parse(results.dataset.preview!);
const countries: string[] = JSON.parse(form.dataset.countries!);
const examples: Record<string, string> = {
  conversions: rmcConversions,
  countries: `SELECT country, COUNT(*) AS parks
FROM parks
WHERE status = 'operating'
GROUP BY country
ORDER BY parks DESC, country`,
  rides: `SELECT name, park, country, height_m
FROM attractions
WHERE type = 'ride' AND status = 'operating' AND height_m IS NOT NULL
ORDER BY height_m DESC
LIMIT 20`,
  candidates: `SELECT a.name, a.park, m.metric, m.value, m.preference
FROM metric_candidates AS m
JOIN attractions AS a ON a.id = m.attraction_id AND a.park_id IS m.park_id
ORDER BY a.name, a.park, m.metric, m.preference`,
  join: `SELECT p.name, p.country, COUNT(*) AS operating_rides
FROM parks AS p
JOIN attractions AS a ON a.park_id = p.id
WHERE a.type = 'ride' AND a.status = 'operating'
GROUP BY p.id
ORDER BY operating_rides DESC, p.name`,
};

let units = displayUnits();
let table: Table = "parks";
let offset = 0;
let lastQuery = "";
let lastBuilder = "";
let pending: AbortController | undefined;

function choices(field: string) {
  if (flags.includes(field)) return ["1", "0"];
  switch (field) {
    case "status":
      return table === "parks"
        ? ["operating", "defunct", "closed", "planned", "cancelled"]
        : ["operating", "removed", "defunct", "planned", "underConstruction", "sbno"];
    case "country":
      return countries;
    case "type":
      return ["ride", "activity", "exhibit", "theater", "movieTheater", "unclassified"];
    case "track_material":
      return ["steel", "wood", "mixed", "unknown"];
    case "environment":
      return ["indoor", "outdoor", "mixed"];
  }
}

function label(field: string, value: string) {
  if (flags.includes(field)) return value === "1" ? "Yes" : "No";
  if (["status", "type", "track_material", "environment"].includes(field))
    return labels[value] ?? value;
  return value;
}

function populate(select: HTMLSelectElement, values: Record<string, string>) {
  select.replaceChildren(...Object.entries(values).map(([key, text]) => new Option(text, key)));
}

function fieldName(key: string) {
  const name = (fields[table] as Record<string, string>)[key];
  const display = queryUnit(key, units);
  return display ? name.replace(/\(.*\)$/, `(${display.unit})`) : name;
}

function populateFields(select: HTMLSelectElement) {
  select.replaceChildren(...Object.keys(fields[table]).map((key) => new Option(fieldName(key), key)));
}

function addFilter(initial?: Filter) {
  const row = document.createElement("div");
  row.className = "filter";
  const field = document.createElement("select");
  field.setAttribute("aria-label", "Filter field");
  populateFields(field);
  field.value = initial?.field ?? "country";
  const operator = document.createElement("select");
  operator.setAttribute("aria-label", "Comparison");
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "remove";
  remove.setAttribute("aria-label", "Remove filter");
  remove.textContent = "×";
  remove.onclick = () => {
    row.remove();
    add.disabled = false;
    add.focus();
  };
  row.append(field, operator, remove);
  filters.append(row);

  function updateValue() {
    row.querySelector(".value")?.remove();
    if (operator.value.startsWith("IS ")) return;
    const values = choices(field.value);
    const input = values ? document.createElement("select") : document.createElement("input");
    input.className = "value";
    input.setAttribute("aria-label", "Filter value");
    input.required = true;
    if (input instanceof HTMLSelectElement) {
      input.add(new Option("Choose a value…", ""));
      for (const value of values!) input.add(new Option(label(field.value, value), value));
    } else {
      input.type = numeric.includes(field.value) ? "number" : "text";
      input.step = "any";
      input.placeholder = "Enter a value";
      input.maxLength = 200;
    }
    remove.before(input);
  }

  function updateField() {
    const comparisons: Record<string, string> = {};
    if (!choices(field.value) && !numeric.includes(field.value)) comparisons.contains = "contains";
    comparisons["="] = "is";
    comparisons["!="] = "is not";
    if (numeric.includes(field.value)) {
      Object.assign(comparisons, {
        ">=": "at least",
        "<=": "at most",
        ">": "greater than",
        "<": "less than",
      });
    }
    populate(operator, { ...comparisons, "IS NULL": "is missing", "IS NOT NULL": "is known" });
    updateValue();
  }
  field.onchange = updateField;
  operator.onchange = () => {
    if (operator.value.startsWith("IS ") || !row.querySelector(".value")) updateValue();
  };
  updateField();
  if (initial) {
    operator.value = initial.operator;
    row.querySelector<HTMLSelectElement>(".value")!.value = initial.value;
  } else field.focus();
  add.disabled = filters.childElementCount >= 10;
}

function builderSQL() {
  const conditions = Array.from(filters.children, (row) => {
    const [field, operator, value] = row.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
      "select, input",
    );
    return { field: field.value, operator: operator.value, value: value?.value ?? "" };
  });
  return buildQuery(
    table,
    conditions,
    sort.value,
    direction.value === "desc",
    match.value === "any",
    units,
  );
}

function showError(message = "") {
  error.textContent = message;
  error.hidden = !message;
}

function setEditor(open: boolean) {
  editor.disabled = editor.hidden = !open;
  builder.disabled = builder.hidden = open;
  form.querySelector<HTMLElement>("#sorting")!.hidden = open;
  toggle.setAttribute("aria-expanded", String(open));
  toggle.querySelector("span")!.textContent = open ? "Back to builder" : "SQL editor";
  showError();
  if (open) sql.focus();
}

toggle.onclick = () => {
  if (!editor.hidden) return setEditor(false);
  if (!sql.value || sql.value === lastBuilder) {
    if (!form.reportValidity()) return;
    try {
      lastBuilder = sql.value = builderSQL();
    } catch (e) {
      return showError((e as Error).message);
    }
  }
  setEditor(true);
};

form.querySelector<HTMLButtonElement>("#load-builder")!.onclick = () => {
  try {
    lastBuilder = sql.value = builderSQL();
    showError();
  } catch (e) {
    showError((e as Error).message);
  }
};
const example = form.querySelector<HTMLSelectElement>("#examples")!;
example.onchange = () => {
  if (example.value) sql.value = examples[example.value];
  example.value = "";
  sql.focus();
};
sql.onkeydown = (event) => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) form.requestSubmit();
};

// Use one projection for the table and downloaded data. SQL results pass through unchanged.
function resultColumns(data: Result, visual: boolean) {
  return data.columns.flatMap((key, i) => {
    if (visual && (key === "url" || key === "total_matches")) return [];
    const display = visual && queryUnit(key, units);
    return [{
      key,
      name: visual ? fieldName(key) : key,
      read(row: Result["rows"][number]) {
        const value = row[i];
        if (!visual || value === null) return value;
        if (display && typeof value === "number") return displayNumber(value, display.factor);
        if (flags.includes(key) || typeof value === "string") return label(key, String(value));
        return value;
      },
    }];
  });
}

function render(data: Result, visual: boolean) {
  lastResult = data;
  const urlColumn = data.columns.indexOf("url");
  const countColumn = data.columns.indexOf("total_matches");
  const visible = resultColumns(data, visual);
  const header = document.createElement("tr");
  const body = document.createDocumentFragment();
  for (const { key, name } of visible) {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = name;
    if (numeric.includes(key)) th.className = "number";
    header.append(th);
  }
  for (const row of data.rows) {
    const tr = document.createElement("tr");
    for (const { key, read } of visible) {
      const td = tr.insertCell();
      const value = read(row);
      const url = row[urlColumn];
      if (visual && key === "name" && typeof url === "string" && url.startsWith("/parks/")) {
        const link = document.createElement("a");
        link.href = url;
        link.textContent = String(value);
        td.append(link);
      } else {
        td.textContent = value === null ? "—" : String(value);
      }
      if (numeric.includes(key)) td.className = "number";
      if (visual && key === "status" && value === labels.operating) td.className = "active";
    }
    body.append(tr);
  }
  grid.querySelector("thead")!.replaceChildren(header);
  grid.querySelector("tbody")!.replaceChildren(body);
  grid.hidden = !data.rows.length;
  grid.scrollTop = grid.scrollLeft = 0;
  results.querySelector<HTMLElement>("#empty")!.hidden = !!data.rows.length;
  range.textContent = data.rows.length
    ? "Rows " + (offset + 1) + "–" + (offset + data.rows.length)
    : "0 rows";
  if (visual && data.rows.length) {
    const total = data.rows[0][countColumn];
    range.textContent += " of " + Number(total).toLocaleString("en");
  }
  previous.disabled = !offset;
  next.disabled = !data.more;
}

async function fetchResult(sql: string, offset: number, signal: AbortSignal, download = false): Promise<Result> {
  const response = await fetch("/api/query", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sql, offset, download }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
  });
  if (response.status === 429) throw new Error("Too many queries. Try again in a minute.");
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Could not run the query.");
  return result;
}

async function run(text: string, start = 0, visual = editor.hidden) {
  pending?.abort();
  const controller = (pending = new AbortController());
  download.hidden = true;
  download.open = false;
  downloadStatus.textContent = "";
  showError();
  range.textContent = "Running…";
  previous.disabled = next.disabled = true;
  results.setAttribute("aria-busy", "true");
  try {
    const data = text === buildQuery("parks", [initialFilter], defaults.parks.sort, true) && !start
      ? preview : await fetchResult(text, start, controller.signal);
    if (controller.signal.aborted) return;
    offset = start;
    lastQuery = text;
    lastVisual = visual;
    render(data, visual);
    download.hidden = !data.rows.length;
  } catch (e) {
    if (controller.signal.aborted) return;
    range.textContent = "Query failed";
    grid.hidden = true;
    results.querySelector<HTMLElement>("#empty")!.hidden = true;
    showError(
      e instanceof Error && e.name === "Error"
        ? e.message
        : "The query service is unavailable. Try again.",
    );
  } finally {
    if (!controller.signal.aborted) results.removeAttribute("aria-busy");
  }
}

let lastVisual = true;
let lastResult: Result | undefined;

async function downloadResults(format: "csv" | "json") {
  if (!lastResult || !pending || download.hidden) return;
  const { signal } = pending;
  const source = lastResult;
  const columns = resultColumns(source, lastVisual);
  download.open = false;
  download.hidden = true;
  downloadStatus.textContent = "Preparing download…";
  try {
    // A paginated result needs a fresh read from the beginning, even on page two.
    let batch = offset || source.more ? await fetchResult(lastQuery, 0, signal, true) : source;
    const rows: Result["rows"] = [];
    while (true) {
      signal.throwIfAborted();
      if (JSON.stringify(batch.columns) !== JSON.stringify(source.columns))
        throw new Error("The result columns changed. Run the query again.");
      for (const row of batch.rows) rows.push(columns.map((column) => column.read(row)));
      if (rows.length > 100_000 || (batch.more && !batch.rows.length))
        throw new Error("Too many results to download. Narrow your query to 100,000 rows or fewer.");
      if (!batch.more) break;
      downloadStatus.textContent = `Preparing download… ${rows.length.toLocaleString("en")} rows`;
      batch = await fetchResult(lastQuery, rows.length, signal, true);
    }
    const file = resultsFile(format, columns.map(({ name }) => name), rows);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "oadb-results." + format;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    downloadStatus.textContent = "";
  } catch (e) {
    if (!signal.aborted) downloadStatus.textContent = e instanceof Error && e.name === "Error"
      ? e.message : "Download failed. Please try again.";
  } finally {
    if (!signal.aborted) {
      download.hidden = false;
      download.querySelector("summary")!.focus({ preventScroll: true });
    }
  }
}

for (const button of download.querySelectorAll<HTMLButtonElement>("[data-format]")) {
  button.onclick = () => void downloadResults(button.dataset.format === "csv" ? "csv" : "json");
}
download.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && download.open) {
    download.open = false;
    download.querySelector("summary")!.focus();
  }
});
document.addEventListener("click", (event) => {
  if (!download.contains(event.target as Node)) download.open = false;
});

document.addEventListener("unitschange", () => {
  const before = units;
  units = displayUnits();
  if (before.distance === units.distance && before.speed === units.speed) return;
  for (const select of [sort, ...filters.querySelectorAll<HTMLSelectElement>(".filter > select:first-child")]) {
    for (const option of select.options) option.textContent = fieldName(option.value);
    const input = select.parentElement?.querySelector<HTMLInputElement>("input.value");
    const from = queryUnit(select.value, before);
    const to = queryUnit(select.value, units);
    if (!input?.value || !from || !to || from.factor === to.factor) continue;
    // Keep the original entry so repeated switches never accumulate rounding errors.
    if (!input.dataset.original) {
      input.dataset.original = input.value;
      input.dataset.factor = String(from.factor);
      input.oninput = () => { delete input.dataset.original; };
    }
    const originalFactor = Number(input.dataset.factor);
    const stored = Number(input.dataset.original) * originalFactor;
    input.value = originalFactor === to.factor ? input.dataset.original
      : String(displayNumber(Number(stored.toFixed(6)), to.factor));
  }
  if (lastResult && lastVisual && !grid.hidden) render(lastResult, true);
});
previous.onclick = () => run(lastQuery, offset - pageSize, lastVisual);
next.onclick = () => run(lastQuery, offset + pageSize, lastVisual);
form.onsubmit = (event) => {
  event.preventDefault();
  try {
    void run(editor.hidden ? builderSQL() : sql.value).then(() => {
      if (!error.hidden) return;
      if (results.getBoundingClientRect().top > window.innerHeight * 0.7) {
        results.scrollIntoView({ block: "start" });
      }
    });
  } catch (e) {
    showError((e as Error).message);
  }
};
add.onclick = () => addFilter();
function reset(target: Table) {
  table = target;
  setEditor(false);
  for (const button of form.querySelectorAll<HTMLButtonElement>("[data-table]")) {
    button.setAttribute("aria-pressed", String(button.dataset.table === table));
  }
  filters.replaceChildren();
  addFilter(initialFilter);
  match.value = "all";
  populateFields(sort);
  sort.value = defaults[table].sort;
  direction.value = "desc";
  lastBuilder = sql.value = "";
  void run(builderSQL());
}
for (const button of form.querySelectorAll<HTMLButtonElement>("[data-table]")) {
  button.onclick = () => reset(button.dataset.table as Table);
}
form.querySelector<HTMLButtonElement>("#reset")!.onclick = () => reset(table);
reset("parks");
