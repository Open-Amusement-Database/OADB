import { expect, test } from "@playwright/test";

test("the contribution hub reveals another batch until every question is shown", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/contribute");
  const list = page.locator("#question-list");
  await expect(list).toBeVisible();
  const total = await list.getByRole("listitem", { includeHidden: true }).count();
  const visible = list.getByRole("listitem");
  const more = page.getByRole("button", { name: "Show more open questions" });
  await expect(visible).toHaveCount(Math.min(4, total));
  for (let count = 4; count < total; count += 4) {
    await more.click();
    await expect(visible).toHaveCount(Math.min(count + 4, total));
  }
  await expect(more).toBeHidden();
  const last = visible.last();
  const title = await last.getByRole("heading").innerText();
  await last.getByRole("link", { name: /Share what you know/ }).click();
  await expect(page.locator("#answering")).toContainText(title);
});

test("questions follow the selected record, mode and draft without supplying an answer", async ({
  page,
}) => {
  await page.goto("/contribute");
  await expect(page.locator("#question-list")).toBeVisible();
  for (const collection of ["parks", "attractions"]) {
    const row = page
      .locator("#question-list li")
      .filter({
        has: page.locator('a[href^="/contribute?' + collection + '="]'),
      })
      .first();
    const path = await row.locator("a").first().getAttribute("href");
    const href = await row.locator("[data-question]").getAttribute("data-question");
    const title = await row.locator("h3").textContent();
    await page.goto(path!);
    const section = page.getByRole("region", { name: "Can you help?" });
    await expect(section).toContainText(title!);
    const share = section.locator("a").filter({ hasText: "Share what you know" }).first();
    await expect(share).toHaveAttribute("href", href!);
    await share.click();
    const prompt = page.locator("#answering");
    await expect(prompt).toContainText(title!);
    await expect(page.locator("#change")).toHaveValue("");
    await expect(page.locator("#evidence")).toHaveValue("");
    await page.locator("#media-mode").click();
    await expect(prompt).toContainText(title!);
    await page.locator("#suggest-mode").click();
    await page.locator("#change").fill("My answer");
    await page.locator("#save").click();
    await expect(page).toHaveURL(/draft=/);
    await page.reload();
    await expect(prompt).toContainText(title!);
    await expect(page.locator("#change")).toHaveValue("My answer");
    await page.goto(href! + "stale");
    await expect(page.locator("#change")).toBeVisible();
    await expect(prompt).toBeHidden();
    await page.goto("/contribute");
  }
});
