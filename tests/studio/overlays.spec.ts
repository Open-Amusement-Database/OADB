import { expect, test } from "@playwright/test";

test("edits a seasonal overlay's event edition without inventing dates or vehicles", async ({ page }) => {
  await page.goto("/admin/");
  await page.addScriptTag({
    type: "module",
    content: `
      const [{ openEditor }, { MemoryBackend }] = await Promise.all([
        import('/src/studio/editor.ts'), import('/src/studio/backends/memory.ts'),
      ]);
      const entry = (collection, id, fields) => ({
        collection, path: 'src/content/' + collection + '/' + id + '.json',
        data: { id, slug: id, name: id, ...fields },
      });
      const park = entry('parks', 'park', { status: 'operating', address: { countryCode: 'NL', locality: 'Town' } });
      const run = { status: 'confirmed', sources: [{ name: 'Season guide' }] };
      const event = entry('events', 'winter', {
        parkIds: ['park'], runs: ['first', 'second'].map(id => ({ ...run, id, label: id })),
      });
      const ride = entry('attractions', 'ride', {
        parkId: 'park', status: 'operating', overlays: [{ name: 'Festival lights',
          runs: [{ ...run, label: 'Holiday run', eventId: 'winter', eventRunId: 'first' }] }],
      });
      const entries = [park, event, ride];
      const backend = new MemoryBackend(Object.fromEntries(entries.map(e => [e.path, JSON.stringify(e.data)])));
      window.overlayBackend = backend;
      openEditor({ backend, ...await backend.connect(), entries }, 'attractions', ride, async () => {});
    `,
  });
  await page.locator(".dl-tab-btn.Events").click();
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  const overlay = page.locator(".form-for-array-of-overlays");
  await overlay.getByRole("button", { name: "Edit", exact: true }).click();
  const run = page.locator(".form-for-array-of-runs");
  const edition = run.locator('dl-select[name="eventRunId"]');
  await expect(edition).toHaveAttribute("value", "first");
  await edition.getByRole("textbox").click();
  await page.getByText("second", { exact: true }).click();
  await page.getByRole("button", { name: "OK", exact: true }).click();
  await page.getByRole("button", { name: "OK", exact: true }).click();
  page.on("dialog", (dialog) => dialog.accept());
  const save = page.getByRole("button", { name: "Review & save" });
  await save.click();
  await expect(save).toHaveCount(0);
  const saved = await page.evaluate(async () => {
    const backend = (window as any).overlayBackend;
    return JSON.parse(new TextDecoder().decode((await backend.read("src/content/attractions/ride.json")).data));
  });
  expect(saved.vehicles).toBeUndefined();
  expect(saved.overlays[0].runs[0]).toMatchObject({ eventId: "winter", eventRunId: "second" });
  expect(saved.overlays[0].runs[0].startDate).toBeUndefined();
});
