import { expect, test } from "@playwright/test";

const gallery = "/parks/air-zoo/regions/air-zoo-flight-innovation-center";

test("single photos open without navigation on each detail page type", async ({ page }) => {
  for (const path of [
    "/rides/frank-n-coaster",
    "/parks/the-strat-thrill-rides/strat-big-shot",
    "/parks/efteling/regions/efteling-raveleijn-area",
    "/parks/cypress-gardens/shows/cypress-gardens-southern-belles",
  ]) {
    await page.goto(path);
    await page.getByRole("link", { name: /Enlarge .+, image 1 of 1/ }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("img")).toBeVisible();
    await expect(dialog.getByRole("button", { name: /Previous image|Next image/ })).toHaveCount(0);
    await dialog.getByRole("button", { name: "Close" }).click();
  }
});

test("buttons and arrow keys cycle through photos and their credits", async ({ page }) => {
  await page.goto(gallery);
  const links = page.locator("[data-photo]");
  const dialog = page.getByRole("dialog");
  const caption = dialog.locator("figcaption");
  await links.nth(1).click();
  await expect(caption).toContainText("Main entrance");
  await dialog.getByRole("button", { name: "Next image" }).click();
  await expect(caption).toContainText("Jason Zhang");
  await page.keyboard.press("ArrowRight");
  await expect(caption).toContainText("Michael Barera");
  await dialog.getByRole("button", { name: "Previous image" }).click();
  await expect(caption).toContainText("Jason Zhang");
  await page.keyboard.press("ArrowLeft");
  await expect(caption).toContainText("Main entrance");
  await page.keyboard.press("Escape");
  await expect(links.nth(1)).toBeFocused();
  await links.first().click();
  await expect(caption).toContainText("Michael Barera");
});

test.describe("mobile gallery", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test("horizontal swipes change the image while vertical gestures leave it alone", async ({ page }) => {
    await page.goto(gallery);
    await page.locator("[data-photo]").first().tap();
    const dialog = page.getByRole("dialog");
    const image = dialog.getByRole("img");
    const session = await page.context().newCDPSession(page);
    async function swipe(dx: number, dy: number) {
      const box = (await image.boundingBox())!;
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove", touchPoints: [{ x: x + dx, y: y + dy }],
      });
      await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    }
    await expect(dialog.getByRole("button", { name: "Next image" })).toBeInViewport();
    await swipe(-120, 10);
    await expect(image).toHaveAttribute("alt", /Main entrance/);
    await swipe(120, 0);
    await expect(image).toHaveAttribute("alt", /Exterior/);
    await swipe(-50, 100);
    await expect(image).toHaveAttribute("alt", /Exterior/);
  });
});
