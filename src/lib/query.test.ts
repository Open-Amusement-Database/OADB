import { copyFileSync, mkdirSync, mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import query from "../../netlify/functions/query.mts";
import { buildQuery, rmcConversions } from "./query";

const root = mkdtempSync(join(realpathSync(tmpdir()), "oadb-query-"));
beforeAll(() => {
  mkdirSync(join(root, "scripts"));
  mkdirSync(join(root, "generated"));
  copyFileSync("scripts/query-runner.mjs", join(root, "scripts/query-runner.mjs"));
  const db = new DatabaseSync(join(root, "generated/query.sqlite"));
  db.exec(`
    CREATE TABLE attractions(id, park_id, park, name, converted_from_id, ride_model_id,
                             track_material, height_m, length_m, speed_kmh);
    INSERT INTO attractions VALUES
      ('old','first','First','Earlier',NULL,NULL,'wood',12,430,45),
      ('old','last','Last','Original',NULL,NULL,'wood',20,460,NULL),
      ('new','last','Last','Converted','old','rmc-hybrid-i-box','steel',25,440,55),
      ('other','last','Last','Ground up',NULL,'rmc-hybrid-i-box','steel',40,500,60),
      ('later','last','Last','Later','new','rmc-hybrid-i-box','steel',30,500,60),
      ('different','last','Last','Different','old','other','steel',30,500,60);
    CREATE TABLE parks(name, country, city, status, opened, attraction_count, url);
    INSERT INTO parks VALUES
      ('O''Brien 10%', 'Ireland', NULL, 'operating', 2000, 3, '/parks/one'),
      ('Other', 'Ireland', 'Dublin', 'closed', 1990, 5, '/parks/two');
  `);
  db.close();
  vi.spyOn(process, "cwd").mockReturnValue(root);
});

afterAll(() => {
  vi.restoreAllMocks();
  rmSync(root, { recursive: true, force: true });
});

function post(sql: string, offset = 0, download = false) {
  return query(
    new Request("http://localhost/api/query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sql, offset, download }),
    }),
  );
}

it("compares wooden conversions at the correct installation, preserving missing metrics", async () => {
  const result = await post(rmcConversions);
  expect((await result.json()).rows).toEqual([
    ["Last", "Original", "Converted", 20, 25, 5, 460, 440, -20, null, 55, null],
  ]);
});

it("matches literal text, missing values and numbers using all or any filters", async () => {
  const filters = [
    { field: "name", operator: "contains", value: "o'brien 10%" },
    { field: "city", operator: "IS NULL", value: "" },
    { field: "opened", operator: "<", value: "1995" },
  ];
  const exact = await post(buildQuery("parks", filters.slice(0, 2), "opened", true));
  expect((await exact.json()).rows).toEqual([
    ["O'Brien 10%", "Ireland", null, "operating", 2000, 3, "/parks/one", 1],
  ]);
  const all = await post(buildQuery("parks", filters, "opened", true));
  expect((await all.json()).rows).toEqual([]);
  const any = await post(buildQuery("parks", filters, "opened", true, true));
  expect((await any.json()).rows.map(([name]: string[]) => name)).toEqual(["O'Brien 10%", "Other"]);
});

it("pages a CTE without losing the first row of the next page", async () => {
  const sql =
    "WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<51) SELECT i FROM n ORDER BY i;";
  const first = await (await post(sql)).json();
  expect(first.more).toBe(true);
  expect(first.rows).toHaveLength(50);
  expect(await (await post(sql, 50)).json()).toEqual({ columns: ["i"], rows: [[51]], more: false });
});

it.each([
  "DELETE FROM parks",
  "PRAGMA query_only=OFF",
  "WITH n AS (SELECT 1) DELETE FROM parks",
  "SELECT 1; SELECT 2",
  "SELECT 1); DELETE FROM parks; --",
  "SELECT zeroblob(10)",
  "SELECT printf('%300000s', 'a')",
  "SELECT " + Array(33).fill("1").join(","),
])("rejects unsafe or excessive SQL (%s)", async (sql) => {
  expect((await post(sql)).status).toBe(400);
});

it("limits the request and offset before running SQL", async () => {
  expect((await post("SELECT '" + "é".repeat(4096) + "'")).status).toBe(413);
  expect((await post("SELECT 1", -1)).status).toBe(400);
});

it("terminates runaway work and can serve another request immediately", async () => {
  const response = await post(
    "WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n) SELECT sum(i) FROM n",
  );
  expect(response.status).toBe(408);
  expect(await (await post("SELECT count(*) FROM parks")).json()).toMatchObject({ rows: [[2]] });
});

it("batches downloads without changing regular pagination or losing rows", async () => {
  const sql =
    "WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<5001) SELECT i FROM n ORDER BY i";
  const first = await (await post(sql, 0, true)).json();
  expect(first.rows).toHaveLength(5000);
  expect(first.more).toBe(true);
  expect(await (await post(sql, first.rows.length, true)).json()).toEqual({
    columns: ["i"],
    rows: [[5001]],
    more: false,
  });
  expect((await post("DELETE FROM parks", 0, true)).status).toBe(400);
});

it("resumes a wide download at the first row that did not fit the byte budget", async () => {
  const sql =
    "WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<9) SELECT i, printf('%150000s', 'a') FROM n ORDER BY i";
  const first = await (await post(sql, 0, true)).json();
  expect(first.more).toBe(true);
  const rest = await (await post(sql, first.rows.length, true)).json();
  expect(rest.more).toBe(false);
  expect([...first.rows, ...rest.rows].map(([i]) => i)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
});
