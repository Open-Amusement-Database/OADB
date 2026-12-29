import { expect, test } from "@playwright/test";

test("searches on the server and expands the first eight results to thirty", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (["/search-index.json", "/api/autocomplete"].includes(url.pathname)) {
      requests.push(url.pathname + url.search);
    }
  });
  await page.goto("/search");
  const header = page.locator("header .entity-search");
  const input = header.getByRole("searchbox");
  await input.focus();
  expect(requests).toEqual([]);
  await input.pressSequentially("efteling");
  const links = header.locator("[data-search-results] a");
  await expect(links).toHaveCount(8, { timeout: 15000 });
  await expect(links.first()).toHaveAttribute("href", "/parks/efteling");
  await input.press("ArrowDown");
  await expect(links.first()).toBeFocused();
  await header.getByText("See more results").click();
  await expect(page.locator("main [data-search-results] a")).toHaveCount(30, { timeout: 15000 });
  expect(requests).toEqual([
    "/api/autocomplete?q=efteling&limit=8",
    "/api/autocomplete?q=efteling&limit=30",
  ]);
});

test("clears stale results and lets visitors retry a rate-limited search", async ({ page }) => {
  await page.route("**/api/autocomplete?*", (route) => route.fulfill({ status: 429 }), {
    times: 1,
  });
  await page.goto("/search?q=monsieur+cannibale");
  const search = page.locator("main .entity-search");
  await expect(search.getByRole("status")).toContainText("Too many searches");
  await search.getByRole("button", { name: "Retry search" }).click();
  await expect(search.locator("a").first()).toHaveAttribute("href", "/parks/efteling/sirocco", {
    timeout: 15000,
  });
  await search.getByRole("searchbox").fill("");
  await expect(search.getByRole("status")).toHaveText("Start typing to search.");
  await expect(search.locator("a")).toHaveCount(0);
});
