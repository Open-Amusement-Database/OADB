import { expect, test } from "@playwright/test";

test("Studio is a static, keyboard-accessible entry point", async ({ page }) => {
  await page.goto("/studio/");
  await expect(page).toHaveTitle("OADB Studio");
  await expect(page.getByRole("heading", { name: "Studio" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open local repository" })).toBeEnabled();
  await expect(page.getByRole("button", { name: "Connect GitHub" })).toBeEnabled();
});
