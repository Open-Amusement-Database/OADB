import { expect, test, type Page } from "@playwright/test";

async function openLocations(page: Page) {
  await page.getByText("Locations", { exact: true }).click();
  // The map loads on intersection, below the standalone address fields.
  await page.locator(".location-map-canvas").scrollIntoViewIfNeeded();
}

test.beforeEach(async ({ page }) => {
  // Exercise the real map and markers without depending on remote tile delivery.
  await page.route("https://tiles.openfreemap.org/styles/liberty", (route) =>
    route.fulfill({
      json: {
        version: 8,
        sources: {},
        layers: [
          { id: "background", type: "background", paint: { "background-color": "#e6efdf" } },
        ],
      },
    }),
  );
  if (process.env.PUBLIC_MAP_SATELLITE_STYLE_URL) {
    await page.route(process.env.PUBLIC_MAP_SATELLITE_STYLE_URL, (route) =>
      route.fulfill({
        json: {
          version: 8,
          sources: {},
          layers: [
            {
              id: "satellite-background",
              type: "background",
              paint: { "background-color": "#324a31" },
            },
          ],
        },
      }),
    );
  }
  await page.goto("/admin/");
  await page.addScriptTag({
    type: "module",
    content: `
    const [{ openEditor }, { MemoryBackend }] = await Promise.all([
      import('/src/studio/editor.ts'), import('/src/studio/backends/memory.ts'),
    ]);
    const park = { collection: 'parks', path: 'src/content/parks/test-park.json', data: {
      id: 'test-park', slug: 'test-park', draft: true, name: 'Test Park', status: 'operating',
      address: { locality: 'Wassenaar', countryCode: 'NL' }, geo: { lat: 52.1475, lng: 4.3803 },
    } };
    const entry = { collection: 'attractions', path: 'src/content/attractions/test-ride.json', data: {
      id: 'test-ride', slug: 'test-ride', draft: true, name: 'Test Ride', status: 'operating', parkId: 'test-park',
    } };
    const entries = [park, entry];
    const backend = new MemoryBackend(Object.fromEntries(entries.map(e => [e.path, JSON.stringify(e.data)])));
    window.locationBackend = backend;
    window.openLocationEditor = async (data = entry.data) => {
      const current = { ...entry, data };
      openEditor({ backend, ...await backend.connect(), entries: [park, current] }, 'attractions', current, async () => {});
    };
    await window.openLocationEditor();
  `,
  });
  await openLocations(page);
});

test("places, drags, clears and saves independent points, then reopens them", async ({ page }) => {
  const canvas = page.locator(".location-map-canvas");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  await expect(page.getByRole("spinbutton", { name: "Attraction latitude" })).toHaveValue("");
  await expect(page.locator(".maplibregl-marker")).toHaveCount(0);
  await canvas.click({ position: { x: 130, y: 160 } });
  const latitude = Number(
    await page.getByRole("spinbutton", { name: "Attraction latitude" }).inputValue(),
  );
  expect(latitude).toBeCloseTo(52.1475, 2);
  await page.getByRole("button", { name: "Entrance", exact: true }).click();
  await canvas.click({ position: { x: 220, y: 180 } });
  await page.getByRole("button", { name: "Exit", exact: true }).click();
  await canvas.click({ position: { x: 280, y: 220 } });
  await expect(page.locator(".maplibregl-marker")).toHaveCount(3);
  await page.screenshot({ path: test.info().outputPath("locations.png") });

  const marker = page.getByRole("button", { name: "Entrance location marker", exact: true });
  const before = await page.getByRole("spinbutton", { name: "Entrance longitude" }).inputValue();
  const box = (await marker.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 45, box.y + box.height / 2 + 15, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByRole("spinbutton", { name: "Entrance longitude" })).not.toHaveValue(
    before,
  );
  await page.getByRole("button", { name: "Clear entrance location" }).click();
  await expect(marker).toHaveCount(0);
  await page.getByRole("spinbutton", { name: "Entrance latitude" }).fill("52.1476");
  await page.getByRole("spinbutton", { name: "Entrance longitude" }).fill("4.3804");
  await expect(marker).toHaveCount(1);
  await page.getByRole("button", { name: "Exit", exact: true }).click();
  await page.getByRole("button", { name: "Clear exit location" }).click();
  await expect(page.getByRole("button", { name: "Exit location marker", exact: true })).toHaveCount(
    0,
  );
  await page.getByText("Main details", { exact: true }).click();
  await openLocations(page);
  await expect(marker).toHaveCount(1);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Review & save" }).click();
  await expect(page.locator("oadb-location-map")).toHaveCount(0);
  const saved = await page.evaluate(async () => {
    const backend = (window as any).locationBackend;
    return JSON.parse(
      new TextDecoder().decode((await backend.read("src/content/attractions/test-ride.json")).data),
    );
  });
  expect(saved.location.lat).toBe(latitude);
  expect(saved.entranceLocation).toEqual({ lat: 52.1476, lng: 4.3804 });
  expect(saved.exitLocation).toBeUndefined();
  expect(saved.__locationsMap).toBeUndefined();
  await page.evaluate((data) => (window as any).openLocationEditor(data), saved);
  await openLocations(page);
  await expect(page.locator(".maplibregl-marker")).toHaveCount(2);
});

test("switches imagery without moving or clearing coordinates", async ({ page }) => {
  test.skip(!process.env.PUBLIC_MAP_SATELLITE_STYLE_URL, "Satellite style is optional");
  await expect(page.locator(".location-map-canvas")).toHaveAttribute("data-ready", "true");
  await page.getByRole("spinbutton", { name: "Attraction latitude" }).fill("52.1475");
  await page.getByRole("spinbutton", { name: "Attraction longitude" }).fill("4.3803");
  const request = page.waitForRequest(process.env.PUBLIC_MAP_SATELLITE_STYLE_URL!);
  await page.getByRole("button", { name: "Satellite", exact: true }).click();
  await request;
  await expect(page.getByRole("button", { name: "Satellite", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("spinbutton", { name: "Attraction latitude" })).toHaveValue(
    "52.1475",
  );
  await expect(page.locator(".maplibregl-marker")).toHaveCount(1);
  await page.getByRole("button", { name: "Map", exact: true }).click();
  await expect(page.getByRole("button", { name: "Map", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("spinbutton", { name: "Attraction longitude" })).toHaveValue(
    "4.3803",
  );
});

test("omits the satellite toggle when imagery is not configured", async ({ page }) => {
  test.skip(Boolean(process.env.PUBLIC_MAP_SATELLITE_STYLE_URL), "Street-map-only configuration");
  await expect(page.locator(".location-map-canvas")).toHaveAttribute("data-ready", "true");
  await expect(page.getByRole("button", { name: "Satellite", exact: true })).toHaveCount(0);
  await page.getByRole("spinbutton", { name: "Attraction latitude" }).fill("52.1475");
  await page.getByRole("spinbutton", { name: "Attraction longitude" }).fill("4.3803");
  await expect(page.locator(".maplibregl-marker")).toHaveCount(1);
});

test("keeps manual coordinates usable when the map provider fails", async ({ page }) => {
  await page.route("https://tiles.openfreemap.org/styles/liberty", (route) => route.abort());
  // Open a fresh editor so its map request uses the failing route.
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await page.evaluate(() => (window as any).openLocationEditor());
  await openLocations(page);
  await expect(page.locator(".location-map-status")).toContainText("could not load");
  await page.getByRole("spinbutton", { name: "Exit latitude" }).fill("0");
  await page.getByRole("spinbutton", { name: "Exit longitude" }).fill("0");
  await expect(page.getByRole("button", { name: "Review & save" })).toBeEnabled();
});
