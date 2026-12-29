import { expect, test } from "@playwright/test";

test("renders renamed rides and retains their searchable former names", async ({ page }) => {
  for (const [path, former, since] of [
    ["/parks/efteling/sirocco", "Monsieur Cannibale", "1988"],
    ["/parks/bobbejaanland/terra-magma", "Indiana River", "1991"],
  ]) {
    await page.goto(path);
    await expect(page.locator('.entity-hero .status-badge[data-status="operating"]')).toHaveText("Operating");
    await expect(page.getByRole("region", { name: "Core details" })).toContainText(`Operating since ${since}`);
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

test("keeps park dates outside the badge and expands SBNO on attractions", async ({ page }) => {
  await page.goto("/parks/luna-park-demidov-garden");
  const badge = page.locator(".entity-hero .status-badge");
  await expect(badge).toHaveText("Defunct");
  await expect(page.getByRole("region", { name: "Ownership and operation" })).toContainText(
    "Operated 1912–1917",
  );
  await page.goto("/parks/castle-park/whip");
  await expect(badge).toHaveText("SBNO");
  await expect(badge.locator("abbr")).toHaveAttribute("title", "Standing but not operating");
});

test("shows a future closure plan while the ride remains operating", async ({ page }) => {
  await page.goto("/parks/walibi-belgium/loup-garou");
  await expect(page.getByText("Planned closure: January 3, 2027", { exact: true })).toBeVisible();
  await expect(page.locator(".entity-hero .status-badge")).toHaveText("Operating");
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

test("links a relocated track from the former park and keeps its sibling on the roster", async ({
  page,
}) => {
  const former = "/parks/bobbejaanland/speedy-bob-left-track";
  const current = "/parks/parque-de-atracciones-de-madrid/vertigo";
  await page.goto("/parks/bobbejaanland/rides");
  await expect(page.locator('[data-ride-section="removed-rides"]')).toContainText(
    "Speedy Bob (left track)",
  );
  await expect(page.locator('a[href="/parks/bobbejaanland/speedy-bob"]')).toBeVisible();
  await page.locator(`a[href="${former}"]`).click();
  await expect(
    page.getByRole("heading", { name: "Speedy Bob (left track)", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("region", { name: "Core details" })).toContainText("Operated 1998–2008");
  await expect(page.locator('.entity-hero .status-badge[data-status="removed"]')).toHaveText("Removed");
  await page.locator(`a[href="${current}"]`).click();
  await expect(page.getByRole("heading", { name: "Vértigo", exact: true })).toBeVisible();
  await expect(page.locator(".entity-hero .status-badge")).toHaveText("Operating");
  await expect(page.locator("[data-history-timeline]")).toContainText(
    "Park changed from Bobbejaanland to Parque de Atracciones de Madrid",
  );
  await expect(page.locator(`a[href="${former}"]`)).toBeVisible();
});

test("keeps the Plech wheel photograph on its historical installation page", async ({ page }) => {
  const slug = "fraenkisches-wunderland-riesenrad";
  const photo = "60dbde65-8f98-4215-8bbc-2e745e088ce6";
  await page.goto(`/parks/frankisches-wunderland/${slug}`);
  await expect(page.locator(".entity-hero img")).toHaveAttribute("src", new RegExp(photo));
  await page.locator(`a[href="/parks/twinpigs/${slug}"]`).click();
  await expect(page.getByRole("heading", { name: "Koło Młyńskie Far View" })).toBeVisible();
  await expect(page.locator(`img[src*="${photo}"]`)).toHaveCount(0);
});
