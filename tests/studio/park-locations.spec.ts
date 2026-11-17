import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  const style = {
    version: 8,
    sources: {},
    layers: [{ id: "background", type: "background", paint: { "background-color": "#e6efdf" } }],
  };
  await page.route("https://tiles.openfreemap.org/styles/liberty", (route) =>
    route.fulfill({ json: style }),
  );
  await page.route("https://maps.example.test/satellite.json", (route) =>
    route.fulfill({
      json: { ...style, layers: [{ ...style.layers[0], id: "satellite-background" }] },
    }),
  );
  await page.goto("/admin/locations");
  await page.addScriptTag({
    type: "module",
    content: `
    const [{ mountParkLocations }, { MemoryBackend }] = await Promise.all([
      import('/src/studio/park-locations.ts'), import('/src/studio/backends/memory.ts'),
    ]);
    const parks = ['park', 'empty'].map(id => ({ collection: 'parks', path: 'src/content/parks/' + id + '.json', data: {
      id, slug: id, name: id === 'park' ? 'Test Park' : 'Empty Park', draft: true,
      status: 'operating', address: { locality: 'Wassenaar', countryCode: 'NL' }, geo: { lat: 52.1475, lng: 4.3803 },
    } }));
    const rides = ['Alpha', 'Beta', 'Mapped'].map(id => ({ collection: 'attractions', path: 'src/content/attractions/' + id + '.json', data: {
      id: id.toLowerCase(), slug: id.toLowerCase(), name: id, draft: true, parkId: 'park', status: 'operating',
      ...(id === 'Alpha' ? { entranceLocation: { lat: 52.1476, lng: 4.3804 } } : {}),
      ...(id === 'Mapped' ? { location: { lat: 52.1475, lng: 4.3803 } } : {}),
    } }));
    const entries = [...parks, ...rides];
    const backend = new MemoryBackend(Object.fromEntries(entries.map(e => [e.path, JSON.stringify(e.data)])));
    window.locationBackend = backend;
    const state = { backend, ...await backend.connect(), entries };
    const root = document.querySelector('#studio');
    const workflow = mountParkLocations(root, state, () => {
      if (workflow.canLeave()) { workflow.dispose(); root.textContent = 'Returned to admin'; }
    });
  `,
  });
});

test("saves optional points and advances on the same map until the park is complete", async ({
  page,
}) => {
  await page.getByLabel("Park", { exact: true }).selectOption("park");
  await expect(page.getByRole("heading", { name: "Alpha", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save & next" })).toBeDisabled();
  const canvas = page.locator(".location-map-canvas");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  await expect(page.locator(".maplibregl-marker")).toHaveCount(1);
  await canvas.evaluate((element) => element.setAttribute("data-original", "true"));
  await canvas.click({ position: { x: 160, y: 150 } });
  await page.getByRole("button", { name: "Exit", exact: true }).click();
  await canvas.click({ position: { x: 230, y: 190 } });
  if (process.env.PUBLIC_MAP_SATELLITE_STYLE_URL)
    await page.getByRole("button", { name: "Satellite", exact: true }).click();
  await expect(page.getByRole("button", { name: "Save & next" })).toBeInViewport();
  await page.screenshot({ path: test.info().outputPath("park-locations.png") });
  await page.getByRole("button", { name: "Save & next" }).click();
  await expect(page.getByRole("heading", { name: "Beta", exact: true })).toBeVisible();
  await expect(canvas).toHaveAttribute("data-original", "true");
  if (process.env.PUBLIC_MAP_SATELLITE_STYLE_URL)
    await expect(page.getByRole("button", { name: "Satellite", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  await expect(page.getByRole("button", { name: "Attraction", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".maplibregl-marker")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Save & next" })).toBeDisabled();
  await canvas.click({ position: { x: 200, y: 180 } });
  await page.getByRole("button", { name: "Save & next" }).click();
  await expect(page.locator("#locations-progress")).toHaveText(
    "All attractions in this park have a location.",
  );
  await expect(canvas).toBeHidden();
  const saved = await page.evaluate(async () =>
    JSON.parse(
      new TextDecoder().decode(
        (await (window as any).locationBackend.read("src/content/attractions/Alpha.json")).data,
      ),
    ),
  );
  expect(saved.location.lat).toBeCloseTo(52.1475, 2);
  expect(saved.entranceLocation).toEqual({ lat: 52.1476, lng: 4.3804 });
  expect(saved.exitLocation).toBeDefined();
  expect(saved.draft).toBe(true);
});

test("guards unsaved points and revisits skipped attractions without saving them", async ({
  page,
}) => {
  await page.getByLabel("Park", { exact: true }).selectOption("empty");
  await expect(page.locator("#locations-progress")).toHaveText(
    "All attractions in this park have a location.",
  );
  await page.getByLabel("Park", { exact: true }).selectOption("park");
  const canvas = page.locator(".location-map-canvas");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  await canvas.click({ position: { x: 160, y: 150 } });
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByLabel("Park", { exact: true }).selectOption("empty");
  await expect(page.getByLabel("Park", { exact: true })).toHaveValue("park");
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "Back to admin" }).click();
  await expect(page.getByRole("heading", { name: "Alpha", exact: true })).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Skip", exact: true }).click();
  await page.getByRole("button", { name: "Skip", exact: true }).click();
  await expect(page.locator("#locations-progress")).toContainText("2 attractions skipped");
  await page.getByRole("button", { name: "Revisit skipped attractions" }).click();
  await expect(page.getByRole("heading", { name: "Alpha", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save & next" })).toBeDisabled();
  expect(
    await page.evaluate(async () => (await (window as any).locationBackend.connect()).revision),
  ).toBe("1");
});

test("keeps the attraction and its points after a failed save so it can be retried", async ({
  page,
}) => {
  await page.getByLabel("Park", { exact: true }).selectOption("park");
  const canvas = page.locator(".location-map-canvas");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  await canvas.click({ position: { x: 160, y: 150 } });
  await page.evaluate(() => {
    const backend = (window as any).locationBackend;
    const commit = backend.commit.bind(backend);
    backend.commit = async () => {
      backend.commit = commit;
      throw new Error("Connection interrupted");
    };
  });
  await page.getByRole("button", { name: "Save & next" }).click();
  await expect(page.getByRole("alert")).toHaveText("Connection interrupted");
  await expect(page.getByRole("heading", { name: "Alpha", exact: true })).toBeVisible();
  await expect(page.locator(".maplibregl-marker")).toHaveCount(2);
  await page.getByRole("button", { name: "Save & next" }).click();
  await expect(page.getByRole("heading", { name: "Beta", exact: true })).toBeVisible();
});
