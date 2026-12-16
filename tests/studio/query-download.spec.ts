import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

async function download(page: Page, format: "CSV" | "JSON") {
  await page.getByText("Download results", { exact: true }).click();
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download as " + format }).click();
  const file = await event;
  expect(file.suggestedFilename()).toBe("oadb-results." + format.toLowerCase());
  return readFile(await file.path(), "utf8");
}

test("downloads the complete SQL result from a later page, including nulls and aliases", async ({
  page,
}) => {
  await page.goto("/query");
  await page.locator("#toggle-sql").click();
  await page.locator("#sql")
    .fill(`WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<5001)
SELECT i AS row_number, NULL AS missing, 'Park, "A"' AS name FROM n ORDER BY i`);
  await page.locator("#run").click();
  await expect(page.locator("#range")).toHaveText("Rows 1–50");
  await page.locator("#next").click();
  await expect(page.locator("#range")).toHaveText("Rows 51–100");
  const rows = JSON.parse(await download(page, "JSON"));
  expect(rows).toHaveLength(5001);
  expect(rows[0]).toEqual({ row_number: 1, missing: null, name: 'Park, "A"' });
  expect(rows.at(-1).row_number).toBe(5001);
  await expect(page.locator("#range")).toHaveText("Rows 51–100");
  await page.locator("#sql").fill("SELECT 1 WHERE 0");
  await page.locator("#run").click();
  await expect(page.locator("#empty")).toBeVisible();
  await expect(page.locator("#download")).toBeHidden();
});

test("builder CSV uses the displayed units and omits internal columns", async ({ page }) => {
  await page.route("**/api/query", (route) =>
    route.fulfill({
      json: {
        columns: ["name", "height_m", "status", "url", "total_matches"],
        rows: [['Test, "ride"', 30.48, "operating", "/parks/test/ride", 1]],
        more: false,
      },
    }),
  );
  await page.goto("/query");
  await page.locator('[data-table="attractions"]').click();
  await expect(page.locator("#range")).toHaveText("Rows 1–1 of 1");
  await page.locator("main [data-unit-picker] summary").click();
  await page.locator("main [data-unit-picker]").getByText("Feet", { exact: true }).click();
  await page.keyboard.press("Escape");
  const csv = await download(page, "CSV");
  expect(csv).toBe(
    '\uFEFF"Attraction","Height (ft)","Status"\r\n"Test, ""ride""",100,"Operating"\r\n',
  );
});
