import { expect, test, type Page } from "@playwright/test";

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
  "base64",
);

async function openContribution(page: Page, withContributor = false, withLocations = false) {
  await page.goto("/admin/contribute");
  await page.addScriptTag({
    type: "module",
    content: `
    import { openPhotoContribution } from '/src/studio/photo-contribution.ts';
    import { MemoryBackend } from '/src/studio/backends/memory.ts';
    import license from '/src/content/licenses/cc-by-4-0.json';
    const entries = [
      { collection: 'parks', path: 'src/content/parks/test.json', data: {
        id: 'park', slug: 'test', name: 'Test Park', status: 'operating', address: { locality: 'Wavre', countryCode: 'BE' }, geo: { lat: 50.7, lng: 4.6 }
      } },
      { collection: 'attractions', path: 'src/content/attractions/ride.json', data: {
        id: 'ride', slug: 'ride', name: 'Test Ride', parkId: 'park', status: 'operating'
      } },
      { collection: 'licenses', path: 'src/content/licenses/cc-by-4-0.json', data: license },
    ];
    const backend = new MemoryBackend(Object.fromEntries(entries.map(entry => [entry.path, JSON.stringify(entry.data)])));
    window.photoBackend = backend;
    const snapshot = await backend.connect();
    const profile = ${withContributor ? JSON.stringify({ id: "github-123", name: "Profile photographer", url: "https://photos.example" }) : "undefined"};
    openPhotoContribution({backend, ...snapshot, entries}, async () => {}, () => {}, profile, ${withLocations ? "{ onLocations() { window.locationsOpened = true; } }" : "undefined"});
  `,
  });
  await expect(page.getByRole("dialog")).toBeVisible();
}

test("photo uploads use the default profile and create it with the batch", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openContribution(page, true, true);
  await expect(page.getByLabel("Credit contributor")).toHaveValue("github-123");
  await expect(page.getByLabel("Photographer / credit")).toBeHidden();
  await expect(
    page.getByRole("link", { name: "Photos credited to Profile photographer" }),
  ).toHaveAttribute("href", "https://photos.example");
  await page
    .getByLabel("Choose photos", { exact: true })
    .setInputFiles("tests/studio/fixtures/gps.jpg");
  await page
    .getByRole("radio", { name: "People can reuse and adapt these photos", exact: true })
    .check();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Save 1 photo", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Photos saved" })).toBeVisible();
  await expect(page.getByText("1 photo committed.")).toBeVisible();
  await expect(page.getByText("Saved to the repository.")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("mobile-photo-saved.png") });
  const saved = await page.evaluate(async () => {
    const backend = (window as any).photoBackend;
    const read = async (path: string) =>
      JSON.parse(new TextDecoder().decode((await backend.read(path)).data));
    return {
      profile: await read("src/content/contributors/github-123.json"),
      image: await read((await backend.list("src/content/images/"))[0].path),
    };
  });
  expect(saved.profile).toEqual({
    id: "github-123",
    name: "Profile photographer",
    url: "https://photos.example",
  });
  expect(saved.image.contributorId).toBe("github-123");
  expect(saved.image.attribution).toBeUndefined();
  await page.getByRole("button", { name: "Add missing locations" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  expect(await page.evaluate(() => (window as any).locationsOpened)).toBe(true);
});

test("a signed-in contributor can credit another photographer manually", async ({ page }) => {
  await openContribution(page, true);
  await page.getByLabel("Credit contributor").selectOption("");
  await expect(page.getByLabel("Photographer / credit")).toBeVisible();
  await page.getByLabel("Photographer / credit").fill("Other photographer");
  await page
    .getByLabel("Choose photos", { exact: true })
    .setInputFiles("tests/studio/fixtures/gps.jpg");
  await page
    .getByRole("radio", { name: "People can reuse and adapt these photos", exact: true })
    .check();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Save 1 photo", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Photos saved" })).toBeVisible();
  await expect(page.getByText("1 photo committed.")).toBeVisible();
  const saved = await page.evaluate(async () => {
    const backend = (window as any).photoBackend;
    const path = (await backend.list("src/content/images/"))[0].path;
    return {
      image: JSON.parse(new TextDecoder().decode((await backend.read(path)).data)),
      contributors: await backend.list("src/content/contributors/"),
    };
  });
  expect(saved.image.attribution).toBe("Other photographer");
  expect(saved.image.contributorId).toBeUndefined();
  expect(saved.contributors).toHaveLength(0);
});

test("mobile batch upload assigns photos and saves image records with their subjects", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openContribution(page);
  await page.getByLabel("Choose photos", { exact: true }).setInputFiles([
    { name: "first.png", mimeType: "image/png", buffer: png },
    { name: "second.png", mimeType: "image/png", buffer: png },
  ]);
  await expect(page.getByText("No location metadata. Search for the park.")).toHaveCount(2);
  await page
    .getByRole("combobox", { name: "Park", exact: true })
    .first()
    .fill("Test Park · Wavre, BE");
  await page.getByRole("button", { name: "Use this park for all photos" }).first().click();
  await page
    .getByRole("combobox", { name: "Subject", exact: true })
    .last()
    .fill("Test Ride · Attraction");
  await page.getByLabel("Photographer / credit").fill("Test photographer");
  await page
    .getByRole("radio", { name: "People can reuse and adapt these photos", exact: true })
    .check();
  await page.getByRole("checkbox").check();
  expect(
    await page.getByRole("dialog").evaluate((node) => node.scrollWidth <= node.clientWidth),
  ).toBe(true);
  await page.getByRole("heading", { name: "Contribute photos" }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("mobile-photo-review.png") });
  await page.getByRole("button", { name: "Save 2 photos", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Photos saved" })).toBeVisible();
  await expect(page.getByText("2 photos committed.")).toBeVisible();
  const saved = await page.evaluate(async () => {
    const backend = (window as any).photoBackend;
    const read = async (path: string) =>
      JSON.parse(new TextDecoder().decode((await backend.read(path)).data));
    return {
      park: await read("src/content/parks/test.json"),
      ride: await read("src/content/attractions/ride.json"),
      images: await backend.list("src/content/images/"),
    };
  });
  expect(saved.park.imageIds).toHaveLength(1);
  expect(saved.ride.imageIds).toHaveLength(1);
  expect(saved.images).toHaveLength(2);
  await expect(page.getByRole("button", { name: "Save 2 photos" })).toBeHidden();
  await page.screenshot({ path: testInfo.outputPath("mobile-photo-saved.png") });
  await page.getByRole("button", { name: "Contribute more photos" }).click();
  await expect(page.getByText("Choose photos to get started.")).toBeVisible();
  await expect(page.getByRole("button", { name: /Save\s+photos/ })).toBeDisabled();
});

test("GPS metadata suggests the nearby park and saved JPEGs omit GPS", async ({ page }) => {
  await openContribution(page);
  await page
    .getByLabel("Choose photos", { exact: true })
    .setInputFiles("tests/studio/fixtures/gps.jpg");
  await expect(page.getByRole("button", { name: "Test Park · 0.0 km", exact: true })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Park", exact: true })).toHaveValue(
    "Test Park · Wavre, BE",
  );
  await page.getByLabel("Photographer / credit").fill("GPS test");
  await page
    .getByRole("radio", { name: "People can reuse and adapt these photos", exact: true })
    .check();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Save 1 photo", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Photos saved" })).toBeVisible();
  await expect(page.getByText("1 photo committed.")).toBeVisible();
  const hasGps = await page.evaluate(async () => {
    const backend = (window as any).photoBackend;
    const file = (await backend.list("public/uploads/"))[0];
    const data = (await backend.read(file.path)).data;
    return new TextDecoder().decode(data).includes("Exif");
  });
  expect(hasGps).toBe(false);
});

test("HEIC phone photos are converted to JPEG before saving", async ({ page }) => {
  await openContribution(page);
  // Synthetic solid-color HEIC, converted from gps.jpg with macOS sips.
  await page
    .getByLabel("Choose photos", { exact: true })
    .setInputFiles("tests/studio/fixtures/photo.heic");
  await expect(page.locator(".photo-card")).toHaveCount(1, { timeout: 15_000 });
  await page.getByRole("combobox", { name: "Park", exact: true }).fill("Test Park · Wavre, BE");
  await page.getByLabel("Photographer / credit").fill("HEIC test");
  await page
    .getByRole("radio", { name: "People can reuse and adapt these photos", exact: true })
    .check();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Save 1 photo", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Photos saved" })).toBeVisible();
  await expect(page.getByText("1 photo committed.")).toBeVisible();
  const saved = await page.evaluate(async () => {
    const backend = (window as any).photoBackend;
    const file = (await backend.list("public/uploads/"))[0];
    return {
      path: file.path,
      signature: Array.from((await backend.read(file.path)).data.slice(0, 3)),
    };
  });
  expect(saved.path).toMatch(/\.jpg$/);
  expect(saved.signature).toEqual([255, 216, 255]);
});

test("AI suggestions require acceptance and failures leave manual assignment available", async ({
  page,
}) => {
  await openContribution(page);
  await page
    .getByLabel("Choose photos", { exact: true })
    .setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: png });
  await expect(page.getByText("No location metadata. Search for the park.")).toBeVisible();
  await page.getByRole("combobox", { name: "Park", exact: true }).fill("Test Park · Wavre, BE");
  await page.route("**/admin/api/identify-photo", async (route) => {
    const input = route.request().postDataJSON();
    expect(input.image).toMatch(/^data:image\/jpeg;base64,/);
    expect(input.candidates.map((candidate: { id: string }) => candidate.id)).toEqual([
      "parks:park",
      "attractions:ride",
    ]);
    await route.fulfill({ json: { targetKey: "attractions:ride", reason: "The sign matches." } });
  });
  await page.getByRole("button", { name: "Suggest subject with AI" }).click();
  await expect(page.getByText("Suggested: Test Ride")).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Subject", exact: true })).toHaveValue(
    "Test Park · General park photo",
  );
  await page.getByRole("button", { name: "Use suggestion", exact: true }).click();
  await expect(page.getByRole("combobox", { name: "Subject", exact: true })).toHaveValue(
    "Test Ride · Attraction",
  );
  await page.unroute("**/admin/api/identify-photo");
  await page.route("**/admin/api/identify-photo", (route) =>
    route.fulfill({ status: 503, json: { error: "Recognition unavailable. Select manually." } }),
  );
  await page.getByRole("button", { name: "Suggest subject with AI" }).click();
  await expect(page.getByText("Recognition unavailable. Select manually.")).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Subject", exact: true })).toBeEnabled();
  await expect(page.getByRole("button", { name: "Save 1 photo", exact: true })).toBeEnabled();
});

test("a failed file does not prevent saving other photos and removing the last photo disables save", async ({
  page,
}) => {
  await openContribution(page);
  await page.getByLabel("Choose photos", { exact: true }).setInputFiles([
    { name: "broken.jpg", mimeType: "image/jpeg", buffer: Buffer.from("not an image") },
    { name: "valid.png", mimeType: "image/png", buffer: png },
  ]);
  await expect(page.locator(".photo-card")).toHaveCount(1);
  await expect(page.locator(".photo-status")).toContainText("broken.jpg");
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(page.locator(".photo-card")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Save.*photos/ })).toBeDisabled();
});
