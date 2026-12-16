import { expect, test } from "@playwright/test";

test("unit preferences sync across ride measurements, sources, the footer and history", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto("/parks/lost-island-theme-park/lost-island-fire-runner");
  const specs = page.locator('[aria-labelledby="trajectory-heading"]');
  const picker = specs.locator("[data-unit-picker]");
  await expect(picker.locator("summary")).toContainText("m · km/h");
  await picker.locator("summary").click();
  await picker.getByText("Feet", { exact: true }).click();
  await expect(specs.locator("dl")).toContainText("91.9 ft", { useInnerText: true });
  await expect(specs.locator("dl")).toContainText("83.7 km/h", { useInnerText: true });
  await picker.getByText("mph", { exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(picker.locator("summary")).toBeFocused();
  await expect(specs.locator("dl")).toContainText("52 mph", { useInnerText: true });
  await specs.getByText("Different sources report different heights.").click();
  await expect(specs.locator("strong")).toHaveText(["91.9 ft", "105 ft"], { useInnerText: true });
  await expect(specs.getByText(/The park’s graphic/)).toContainText("92 ft");
  const footer = page.locator("footer [data-unit-picker]");
  await expect(footer.locator("summary")).toContainText("ft · mph");
  await footer.locator("summary").click();
  await footer.getByText("Metres", { exact: true }).click();
  await expect(picker.locator("summary")).toContainText("m · mph");
  await page.goto("/parks/fuji-q-highland/do-dodonpa");
  const timeline = page.locator("[data-history-timeline]");
  await expect(timeline).toContainText("106.9 mph to 111.8 mph", { useInnerText: true });
  await expect(timeline).toContainText("1,189 m to 1,244 m", { useInnerText: true });
});

test("builder converts results and filters while SQL keeps stored values", async ({ page }) => {
  await page.route("**/api/query", (route) =>
    route.fulfill({
      json: {
        columns: ["name", "height_m", "speed_kmh", "url", "total_matches"],
        rows: [["Test", 30.48, 83.7, "/parks/test/ride", 1]],
        more: false,
      },
    }),
  );
  await page.goto("/query");
  await page.locator('[data-table="attractions"]').click();
  await page.getByLabel("Filter field").selectOption("height_m");
  const input = page.getByLabel("Filter value");
  await input.fill("30.48");
  const picker = page.locator("main [data-unit-picker]");
  await picker.locator("summary").click();
  await picker.getByText("Feet", { exact: true }).click();
  await expect(input).toHaveValue("100");
  await expect(page.locator("#grid th")).toHaveText(["Attraction", "Height (ft)", "Speed (km/h)"]);
  await expect(page.locator("#grid td")).toHaveText(["Test", "100", "83.7"]);
  await picker.getByRole("button", { name: "Close unit picker" }).click();
  await page.locator("#toggle-sql").click();
  await expect(page.locator("#sql")).toHaveValue(/height_m \/ 0.3048/);
  await page.locator("#run").click();
  await expect(page.locator("#grid th").nth(1)).toHaveText("height_m");
  await expect(page.locator("#grid td").nth(1)).toHaveText("30.48");
});
