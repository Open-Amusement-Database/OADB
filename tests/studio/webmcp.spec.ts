import { expect, test } from "@playwright/test";

test.use({ launchOptions: { args: ["--enable-blink-features=WebMCP"] } });

test("a sourced suggestion opens in the editor for human review", async ({ page }) => {
  await page.route("https://cloud.umami.is/script.js", (route) => route.abort());
  await page.goto("/contribute");
  type Tool = { name: string };
  type Host = Document & {
    modelContext?: {
      getTools(): Promise<Tool[]>;
      executeTool(tool: Tool, input: object): Promise<string | { reviewUrl: string }>;
    };
  };
  test.skip(
    !(await page.evaluate(() => !!(document as Host).modelContext?.getTools)),
    "WebMCP unavailable in this browser",
  );
  await page.waitForFunction(async () =>
    (await (document as Host).modelContext!.getTools()).some(
      (t) => t.name === "prepare_contribution",
    ),
  );
  const url = await page.evaluate(async () => {
    const context = (document as Host).modelContext!;
    const tool = (await context.getTools()).find((t) => t.name === "prepare_contribution")!;
    const result = await context.executeTool(tool, {
      collection: "attractions",
      subjectId: "q15727",
      addManufacturerId: "vekoma",
      evidence: "Example only — park guide #5",
      exitLocation: { lat: 52, lng: 5 },
    });
    return (typeof result === "string" ? JSON.parse(result) : result).reviewUrl;
  });
  await page.goto(url);
  await expect(page.getByLabel("Add Vekoma as a manufacturer")).toBeChecked();
  await expect(page.getByLabel("How do you know?")).toHaveValue("Example only — park guide #5");
  await page.getByLabel("Public contributor name").fill("Visitor");
  await page.locator("#preview").click();
  await expect(page.locator("#summary")).toContainText("Add manufacturer: Vekoma (vekoma)");
  await expect(page.locator("#summary")).toContainText("→ 52, 5");
  await expect(page.getByRole("button", { name: "Sign in to submit" })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Add Vekoma as a manufacturer")).toBeChecked();
});
