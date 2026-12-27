import { expect, test } from "@playwright/test";

test("the home hero keeps the country and query shortcuts", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator("[data-home-hero]");
  await expect(hero.getByRole("link", { name: "Browse parks by country" })).toHaveAttribute("href", "/parks");
  await expect(hero.getByRole("link", { name: "build a query" })).toHaveAttribute("href", "/query");
  await expect(hero.locator('a[href="/rides"]')).toHaveCount(0);
});

test("Browse works with the keyboard and fits a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/parks");
  const nav = page.getByRole("navigation", { name: "Primary" });
  const browse = nav.locator("summary", { hasText: "Browse" });
  const country = nav.getByRole("link", { name: "By country" });
  await browse.press("Enter");
  await page.keyboard.press("Tab");
  await expect(country).toBeFocused();
  await expect(nav.getByRole("link", { name: "Travelling rides" })).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Escape");
  await expect(country).toBeHidden();
  await expect(browse).toBeFocused();

  await browse.click();
  await page.getByRole("banner").click({ position: { x: 1, y: 1 } });
  await expect(country).toBeHidden();
  await browse.click();
  await nav.getByRole("link", { name: "Alphabetically" }).click();
  await expect(page).toHaveURL(/\/parks\/alphabetical\/?$/);
  await page.getByRole("link", { name: "E", exact: true }).click();
  await expect(page.getByRole("heading", { name: "E", exact: true })).toBeInViewport();
});

test("attraction filters are linkable and keep park rides distinct from touring rides", async ({ page }) => {
  await page.goto("/rides");
  await expect(page).toHaveURL(/\/attractions\/?$/);
  const main = page.getByRole("main");
  await expect(main.locator('a[href^="/parks/"]').first()).toBeVisible();
  await main.locator('a[rel="next"]').first().click();
  await expect(page).toHaveURL(/\/attractions\/2\/?$/);
  await main.getByRole("link", { name: "S", exact: true }).click();
  await expect(main.getByRole("heading", { name: "S", exact: true })).toBeInViewport();

  const nav = page.getByRole("navigation", { name: "Primary" });
  await nav.locator("summary", { hasText: "Browse" }).click();
  await nav.getByRole("link", { name: "Permanent rides outside of amusement parks" }).click();
  const frank = main.locator('a[href="/rides/frank-n-coaster"]');
  await expect(frank).toBeVisible();
  await main.getByRole("link", { name: "Travelling rides" }).click();
  await page.reload();
  await expect(main.locator('[aria-current="page"]')).toHaveText("Travelling rides");
  await expect(frank).toHaveCount(0);
  await expect(main.locator('a[href="/rides/lost-island-skyborne"]')).toHaveCount(0);
  await expect(main.locator('a[href^="/rides/"]').first()).toBeVisible();
});
