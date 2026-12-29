import { expect, test } from "@playwright/test";

test("park regions link to their attractions, venues, shows and parent region", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/parks/efteling");
  const tab = page.getByRole("tab", { name: "Regions" });
  await tab.click();
  const panel = page.getByRole("tabpanel", { name: "Regions" });
  await expect(panel.getByRole("region", { name: "Former regions" })).toContainText("Dwarrelplein");
  const anderrijk = panel.getByRole("link", { name: "Anderrijk" }).locator("+ ul");
  await expect(anderrijk.getByRole("link", { name: /Spookslotplein/ })).toContainText("Former");
  const reizenrijk = panel.getByRole("link", { name: "Reizenrijk" }).locator("+ ul");
  const speelweide = reizenrijk.getByRole("link", { name: "Speelweide" }).locator("+ ul");
  await expect(speelweide.getByRole("link", { name: /Warme Winter Weide/ })).toContainText(
    "Seasonal",
  );
  await panel.getByRole("link", { name: /Raveleijn/ }).click();
  const region = "/parks/efteling/regions/efteling-raveleijn-area";
  await expect(page).toHaveURL(region);
  await expect(page.getByRole("heading", { name: "Raveleijn", level: 1 })).toBeVisible();
  await expect(page.locator(".entity-hero img")).toHaveJSProperty("complete", true);
  expect(
    await page.locator(".entity-hero img").evaluate((img: HTMLImageElement) => img.naturalWidth),
  ).toBeGreaterThan(0);
  await expect(page.getByRole("link", { name: "Freddo" })).toHaveAttribute(
    "href",
    "https://commons.wikimedia.org/wiki/File:Raveleijn.JPG",
  );
  await expect(page.getByRole("region", { name: "Shops" })).toContainText("In den Ravenkorf");
  await expect(page.getByRole("region", { name: "Restaurants" })).toContainText(
    "Herberg De Verslaeghen Draek",
  );
  for (const name of ["Ravenring", "Raveleijn: Strijd om de stad"]) {
    await page.getByRole("link", { name, exact: true }).click();
    await page.locator(`a[href="${region}"]`).first().click();
    await expect(page).toHaveURL(region);
  }
  await page.getByRole("link", { name: "Marerijk" }).click();
  await expect(page.getByRole("region", { name: "Subregions" })).toContainText("Raveleijn");
  await page.getByRole("link", { name: "Regions", exact: true }).click();
  await expect(tab).toHaveAttribute("aria-selected", "true");
  await expect(panel).toBeVisible();
});

test("region galleries open credited images", async ({ page }) => {
  await page.goto("/parks/air-zoo/regions/air-zoo-flight-innovation-center");
  await page.getByRole("link", { name: /Enlarge Flight Innovation Center, image 2/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog").locator("figcaption")).not.toBeEmpty();
});
