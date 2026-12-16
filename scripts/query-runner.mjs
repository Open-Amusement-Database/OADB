// Dedicated process. SQLite is synchronous, so an in-process JS timer cannot
// interrupt a long query. The parent enforces the deadline and output ceiling.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import process from "node:process";
import { Buffer } from "node:buffer";

const { sql, offset, limit, download } = JSON.parse(readFileSync(0, "utf8"));
const db = new DatabaseSync(process.argv[2], { readOnly: true, allowExtension: false });
db.exec(`
  PRAGMA query_only = ON;
  PRAGMA trusted_schema = OFF;
  PRAGMA temp_store = MEMORY;
  PRAGMA hard_heap_limit = 33554432;
`);

function run() {
  // SQLite must parse the input as a subquery. Only prepare one statement,
  // and reject tails instead of silently ignoring any subsequent statements.
  const text = "SELECT * FROM (\n" + sql + "\n) LIMIT " + (limit + 1) + " OFFSET " + offset;
  const stmt = db.prepare(text);
  if (stmt.sourceSQL !== text) return { error: "Enter a single SELECT statement." };
  const columns = stmt.columns().map((c) => c.name);
  if (columns.length > 32) return { error: "Select at most 32 columns." };
  stmt.setReturnArrays(true);
  stmt.setReadBigInts(true);
  const rows = [];
  const budget = (download ? 1024 : 256) * 1024;
  let bytes = Buffer.byteLength(JSON.stringify(columns));
  for (const row of stmt.iterate()) {
    if (rows.length === limit) return { columns, rows, more: true };
    if (row.some((value) => typeof value === "string" && value.length > 256 * 1024)) {
      return { error: "Result too large. Select fewer or shorter columns." };
    }
    const values = row.map((value) => {
      if (typeof value === "bigint")
        return Number.isSafeInteger(Number(value)) ? Number(value) : String(value);
      if (value instanceof Uint8Array) throw new Error("Binary results are unavailable.");
      if (typeof value === "number" && !Number.isFinite(value)) return String(value);
      return value;
    });
    bytes += Buffer.byteLength(JSON.stringify(values)) + 1;
    if (bytes > budget) {
      if (download && rows.length) return { columns, rows, more: true };
      return { error: "Result too large. Select fewer or shorter columns." };
    }
    rows.push(values);
  }
  return { columns, rows, more: false };
}

try {
  process.stdout.write(JSON.stringify(run()));
} catch (error) {
  const message =
    error.code === "ERR_SQLITE_ERROR" || error.message === "Binary results are unavailable."
      ? error.message.slice(0, 240)
      : "The query exceeded a limit or returned unsupported data.";
  process.stdout.write(JSON.stringify({ error: message }));
} finally {
  db.close();
}
