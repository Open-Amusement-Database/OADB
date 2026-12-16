type Cell = string | number | null;
export type Result = { columns: string[]; rows: Cell[][]; more: boolean };

function csvCell(value: Cell) {
  if (value === null) return "";
  if (typeof value === "number") return String(value);
  // A spreadsheet can interpret even quoted text as a formula.
  const text = /^[\s]*[=+@-]|^[\t\r\n]/.test(value) ? "'" + value : value;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function resultsFile(format: "csv" | "json", columns: string[], rows: Cell[][]) {
  if (format === "csv") {
    const lines = [columns, ...rows].map((row) => row.map(csvCell).join(","));
    return new Blob(["\uFEFF", lines.join("\r\n"), "\r\n"], { type: "text/csv;charset=utf-8" });
  }
  const records = rows.map((row) => Object.fromEntries(columns.map((key, i) => [key, row[i]])));
  return new Blob([JSON.stringify(records)], { type: "application/json" });
}
