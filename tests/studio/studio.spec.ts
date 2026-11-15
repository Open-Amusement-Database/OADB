import { expect, test } from "@playwright/test";

test("Studio is a static, keyboard-accessible entry point", async ({ page }) => {
  await page.goto("/admin/");
  await expect(page).toHaveTitle("OADB Admin");
  await expect(page.getByRole("heading", { name: "Studio" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open local repository" })).toBeEnabled();
  await expect(page.getByRole("button", { name: "Connect GitHub" })).toBeEnabled();
});

test("resource deep links load the Studio", async ({ page }) => {
  for (const path of [
    "/admin/parks/walibi-belgium",
    "/admin/parks/walibi-belgium/rides/pulsar",
    "/admin/contribute",
  ]) {
    await page.goto(path);
    await expect(page).toHaveTitle("OADB Admin");
    await expect(page.getByRole("heading", { name: "Studio" })).toBeVisible();
  }
});

test("pending park images synchronize relationship fields and keep saving enabled", async ({
  page,
}) => {
  await page.goto("/admin/");
  await page.addScriptTag({
    type: "module",
    content: `
      const [{ openEditor }, { MemoryBackend }] = await Promise.all([
        import('/src/studio/editor.ts'),
        import('/src/studio/backends/memory.ts'),
      ]);
      const { default: license } = await import('/src/content/licenses/cc-by-4-0.json');
      const data = {
        id: 'test-park',
        slug: 'test-park',
        draft: true,
        name: 'Test Park',
        status: 'operating',
        address: { locality: 'Wavre', countryCode: 'BE' },
        sources: [],
        history: [],
      };
      const entry = { collection: 'parks', path: 'src/content/parks/test-park.json', data };
      const state = {
        backend: new MemoryBackend(),
        revision: '1',
        files: [],
        entries: [entry, { collection: 'licenses', path: 'src/content/licenses/cc-by-4-0.json', data: license }],
      };
      openEditor(state, 'parks', entry, async () => {});
    `,
  });

  await page.getByText("Images", { exact: true }).click();
  await page.getByRole("button", { name: "Add new image…" }).click();
  await page.locator('input[type="file"]').setInputFiles({
    name: "entrance.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from("image bytes"),
  });
  await page.getByRole("textbox", { name: "Attribution ?", exact: true }).fill("Test photographer");
  await page.getByRole("textbox", { name: "Search licenses…", exact: true }).click();
  await page.getByText("Creative Commons Attribution 4.0 International", { exact: true }).click();
  await page.getByRole("button", { name: "Add to pending changes" }).click();

  const attached = page.locator("dl-select[multiple]:visible");
  const primary = page.locator("dl-select:not([multiple]):visible");
  const attachedIds = JSON.parse((await attached.getAttribute("value")) ?? "[]") as string[];
  expect(attachedIds).toHaveLength(1);
  await expect(primary).toHaveAttribute("value", attachedIds[0]);
  await expect(page.getByText("Ready to save.", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Review & save" })).toBeEnabled();
});
