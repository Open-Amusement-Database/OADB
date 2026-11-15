import { expect, test } from "@playwright/test";

test("GitHub users can create and update their contributor profile", async ({ page }) => {
  const files = new Map<string, string>();
  const profilePath = "src/content/contributors/github-123.json";
  let revision = 1;
  let login = "photographer";
  await page.addInitScript(() => sessionStorage.setItem("oadb-studio.github-token", "test-token"));
  await page.route("https://api.github.com/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/user") {
      await route.fulfill({ json: { id: 123, login, html_url: `https://github.com/${login}` } });
    } else if (url.pathname.includes("/git/ref/")) {
      await route.fulfill({ json: { object: { sha: `head-${revision}` } } });
    } else if (url.pathname.includes("/git/trees/")) {
      await route.fulfill({
        json: {
          tree: [...files].map(([path, text], i) => ({
            path,
            type: "blob",
            sha: `blob-${revision}-${i}`,
            size: text.length,
          })),
        },
      });
    } else if (url.pathname === "/graphql") {
      const body = route.request().postDataJSON();
      if (body.query.startsWith("mutation")) {
        expect(body.variables.input.expectedHeadOid).toBe(`head-${revision}`);
        for (const file of body.variables.input.fileChanges.additions)
          files.set(file.path, Buffer.from(file.contents, "base64").toString("utf8"));
        revision++;
        await route.fulfill({
          json: { data: { createCommitOnBranch: { commit: { oid: `head-${revision}` } } } },
        });
      } else {
        await route.fulfill({
          json: {
            data: {
              repository: Object.fromEntries(
                [...files.values()].map((text, i) => [`b${i}`, { text }]),
              ),
            },
          },
        });
      }
    } else throw new Error(`Unexpected GitHub request: ${url}`);
  });
  await page.goto("/admin/");
  await page.getByRole("button", { name: "Connect GitHub" }).click();
  await page.getByRole("button", { name: "My contributor profile" }).click();
  await expect(page.getByRole("textbox", { name: "Name", exact: true })).toHaveValue(
    "photographer",
  );
  await expect(page.getByRole("textbox", { name: "Url", exact: true })).toHaveValue(
    "https://github.com/photographer",
  );
  await expect(page.getByRole("textbox", { name: "Id", exact: true })).toHaveCount(0);
  await page.getByRole("textbox", { name: "Name", exact: true }).fill("Photo credit");
  await page.getByRole("textbox", { name: "Url", exact: true }).fill("https://photos.example");
  page.on("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Review & save" }).click();
  await expect.poll(() => files.has(profilePath)).toBe(true);
  expect(JSON.parse(files.get(profilePath)!)).toEqual({
    id: "github-123",
    name: "Photo credit",
    url: "https://photos.example",
  });
  await expect(page.getByRole("button", { name: "Review & save" })).toHaveCount(0);

  login = "renamed-account";
  await page.getByRole("button", { name: "My contributor profile" }).click();
  await expect(page.getByRole("textbox", { name: "Name", exact: true })).toHaveValue(
    "Photo credit",
  );
  await expect(page.getByRole("textbox", { name: "Url", exact: true })).toHaveValue(
    "https://photos.example",
  );
  await page.getByRole("textbox", { name: "Name", exact: true }).fill("Updated credit");
  await page.getByRole("button", { name: "Review & save" }).click();
  await expect.poll(() => JSON.parse(files.get(profilePath)!).name).toBe("Updated credit");
  expect(files.size).toBe(1);
  await expect(page.getByRole("button", { name: "Review & save" })).toHaveCount(0);
  await page.getByRole("button", { name: "Contribute photos" }).click();
  await expect(page.getByLabel("Credit contributor")).toHaveValue("github-123");
  await expect(
    page.getByRole("link", { name: "Photos credited to Updated credit" }),
  ).toHaveAttribute("href", "https://photos.example");
});
