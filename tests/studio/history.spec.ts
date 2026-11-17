import { expect, test } from "@playwright/test";

test("renders renamed rides and retains their searchable former names", async ({ page }) => {
  for (const [path, former, since] of [
    ["/parks/efteling/sirocco", "Monsieur Cannibale", "1988"],
    ["/parks/bobbejaanland/terra-magma", "Indiana River", "1991"],
  ]) {
    await page.goto(path);
    await expect(page.getByText(`Operating since ${since}`, { exact: false })).toBeVisible();
    await expect(page.getByText(`Renamed from “${former}”`, { exact: false })).toBeVisible();
    if (former === "Monsieur Cannibale") {
      await page.locator("#history-heading").scrollIntoViewIfNeeded();
      await page.screenshot({ path: test.info().outputPath("sirocco-history.png") });
    }
  }
  const entries = await (await page.request.get("/search-index.json")).json();
  expect(entries.find((entry: { name: string }) => entry.name === "Sirocco").aliases).toContain(
    "Monsieur Cannibale",
  );
});

test("shows a future closure plan while the ride remains operating", async ({ page }) => {
  await page.goto("/parks/walibi-belgium/loup-garou");
  await expect(page.getByText("Planned closure: January 3, 2027", { exact: true })).toBeVisible();
  await expect(page.getByText("Operating", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Closure planned for January 2027.", { exact: true })).toBeVisible();
});

test("edits typed historical values without replaying changes onto the main record", async ({
  page,
}) => {
  await page.goto("/admin/");
  await page.addScriptTag({
    type: "module",
    content: `
    const [{ openEditor }, { MemoryBackend }] = await Promise.all([
      import('/src/studio/editor.ts'), import('/src/studio/backends/memory.ts'),
    ]);
    const park = { collection: 'parks', path: 'src/content/parks/park.json', data: {
      id: 'park', slug: 'park', draft: true, name: 'Park', status: 'operating',
      address: { locality: 'Example', countryCode: 'NL' },
    } };
    const ride = { collection: 'attractions', path: 'src/content/attractions/ride.json', data: {
      id: 'ride', slug: 'ride', draft: true, name: 'Ride', status: 'operating', parkId: 'park',
      trajectory: { lengthM: 1244 },
      history: [{ date: '2017', title: 'Rebuilt', changes: [{ path: 'trajectory.lengthM', oldValue: 1189, newValue: 1244 }, { path: 'location', oldValue: { lat: 51, lng: 5 }, newValue: null }, { path: 'status', newValue: 'operating' }] }],
    } };
    const entries = [park, ride];
    const backend = new MemoryBackend(Object.fromEntries(entries.map(e => [e.path, JSON.stringify(e.data)])));
    window.historyBackend = backend;
    openEditor({ backend, ...await backend.connect(), entries }, 'attractions', ride, async () => {});
  `,
  });
  await page.locator(".dl-tab-btn.History").click();
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  const eventForm = page.locator(".form-for-array-of-history");
  await eventForm.getByRole("button", { name: "Edit", exact: true }).first().click();
  const changeForm = page.locator(".form-for-array-of-changes");
  await expect(
    changeForm.getByRole("spinbutton", { name: "Previous value", exact: true }),
  ).toHaveValue("1189");
  await changeForm.getByRole("spinbutton", { name: "New value", exact: true }).fill("1250");
  await page.getByRole("button", { name: "OK", exact: true }).click();
  await eventForm.getByRole("button", { name: "Edit", exact: true }).nth(1).click();
  await expect(changeForm.getByRole("combobox", { name: "New value certainty" })).toHaveValue(
    "absent",
  );
  await page.getByRole("button", { name: "OK", exact: true }).click();
  await eventForm.getByRole("button", { name: "Edit", exact: true }).nth(2).click();
  await expect(changeForm.getByRole("combobox", { name: "Previous value certainty" })).toHaveValue(
    "unknown",
  );
  await page.getByRole("button", { name: "OK", exact: true }).click();
  await page.getByRole("button", { name: "OK", exact: true }).click();
  page.on("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Review & save" }).click();
  await expect(page.getByRole("button", { name: "Review & save" })).toHaveCount(0);
  const saved = await page.evaluate(async () => {
    const backend = (window as any).historyBackend;
    return JSON.parse(
      new TextDecoder().decode((await backend.read("src/content/attractions/ride.json")).data),
    );
  });
  expect(saved.history[0].changes).toEqual([
    { path: "trajectory.lengthM", oldValue: 1189, newValue: 1250 },
    { path: "location", oldValue: { lat: 51, lng: 5 }, newValue: null },
    { path: "status", newValue: "operating" },
  ]);
  expect(saved.trajectory.lengthM).toBe(1244);
  expect(saved.history[0].kind).toBeUndefined();
});
