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
    "/admin/locations",
  ]) {
    await page.goto(path);
    await expect(page).toHaveTitle("OADB Admin");
    await page.reload();
    expect(new URL(page.url()).pathname).toBe(path);
    await expect(page.getByRole("heading", { name: "Studio" })).toBeVisible();
  }
});

for (const credit of ["manual", "contributor"] as const) {
  test(`pending park images save with ${credit} credit and synchronize relationships`, async ({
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
      const entries = [entry,
        { collection: 'licenses', path: 'src/content/licenses/cc-by-4-0.json', data: license },
        { collection: 'contributors', path: 'src/content/contributors/github-123.json', data: { id: 'github-123', name: 'Profile photographer', url: 'https://photos.example' } },
      ];
      const backend = new MemoryBackend(Object.fromEntries(entries.map(entry => [entry.path, JSON.stringify(entry.data)])));
      window.imageBackend = backend;
      const state = { backend, ...await backend.connect(), entries };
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
    if (credit === "manual") {
      await page
        .getByRole("textbox", { name: "Attribution ?", exact: true })
        .fill("Test photographer");
    } else {
      await page.getByRole("textbox", { name: "Search contributors…", exact: true }).click();
      await page.getByText("Profile photographer", { exact: true }).click();
    }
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
    await expect(page.locator(".pending-image")).toContainText(
      credit === "manual" ? "Test photographer" : "Profile photographer",
    );
    page.on("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Review & save" }).click();
    await expect(page.getByRole("button", { name: "Review & save" })).toHaveCount(0);
    const image = await page.evaluate(async (id) => {
      const backend = (window as any).imageBackend;
      return JSON.parse(
        new TextDecoder().decode((await backend.read(`src/content/images/${id}.json`)).data),
      );
    }, attachedIds[0]);
    if (credit === "manual") expect(image.attribution).toBe("Test photographer");
    else {
      expect(image.contributorId).toBe("github-123");
      expect(image.attribution).toBeUndefined();
    }
  });
}
