import { expect, test, type BrowserContext } from "@playwright/test";
import { createHash } from "node:crypto";
import jpeg from "jpeg-js";

const puzzle = {
  salt: "0123456789abcdef0123456789abcdef",
  iat: 1700000000000,
  signature: "a".repeat(64),
  limit: 262144,
  target: createHash("sha256").update("0123456789abcdef0123456789abcdef:123456").digest("hex"),
};

async function mockIdentity(context: BrowserContext, avatarUrl?: string, credit = "Park Visitor") {
  const user = {
    id: "test-user",
    email: "visitor@example.org",
    app_metadata: { provider: avatarUrl ? "github" : "email" },
    user_metadata: { avatar_url: avatarUrl, oadb_credit: credit },
  };
  const claims = { sub: user.id, exp: Math.floor(Date.now() / 1000) + 3600 };
  const session = {
    access_token: "e30." + Buffer.from(JSON.stringify(claims)).toString("base64url") + ".test",
    token_type: "bearer",
    expires_in: 3600,
    refresh_token: "test-refresh",
  };
  let approved = credit;
  await context.route("**/api/profile", (route) => {
    if (route.request().method() === "POST") {
      const data = route.request().postDataJSON();
      if (data.action === "credit") approved = data.name;
    }
    return route.fulfill({ json: { credit: approved } });
  });
  await context.route("**/api/contributions/history?*", (route) => route.fulfill({ json: [] }));
  await context.route("**/.netlify/identity/settings", (route) =>
    route.fulfill({ json: { external: { github: true }, disable_signup: false } }),
  );
  await context.route("**/.netlify/identity/token*", (route) => route.fulfill({ json: session }));
  await context.route("**/.netlify/identity/verify", (route) => route.fulfill({ json: session }));
  await context.route("**/.netlify/identity/user", (route) => {
    if (route.request().method() === "PUT")
      Object.assign(user.user_metadata, route.request().postDataJSON().data);
    return route.fulfill({ json: user });
  });
  await context.route("**/.netlify/identity/signup", (route) => route.fulfill({ json: user }));
  await context.route("**/.netlify/identity/logout", (route) => route.fulfill({ status: 204 }));
  await context.route("https://gravatar.com/**", (route) => route.fulfill({ status: 404 }));
  return { user, session };
}

test("the header shows the GitHub avatar and the repository link lives in the footer", async ({
  page,
  context,
}) => {
  const picture = "https://avatars.githubusercontent.com/u/123?v=4";
  await mockIdentity(context, picture);
  let gravatars = 0;
  await page.route("https://gravatar.com/**", (route) => {
    gravatars++;
    return route.fulfill({ status: 404 });
  });
  const photo = {
    contentType: "image/svg+xml",
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72"><circle r="36" cx="36" cy="36"/></svg>',
  };
  await page.route(picture, (route) => route.fulfill(photo));
  await page.goto("/about");
  const header = page.locator("header").first();
  await expect(header.getByRole("link", { name: /GitHub/ })).toHaveCount(0);
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "View OADB on GitHub" }),
  ).toHaveAttribute("href", "https://github.com/Open-Amusement-Database/OADB");
  await header.getByRole("link", { name: "Sign in" }).click();
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.org");
  await page.getByLabel("Password", { exact: true }).fill("example-pass");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByText("You’re signed in to OADB.")).toBeVisible();
  await page.goto("/about");
  const image = header.locator("summary img");
  await expect(image).toBeVisible();
  await expect(image).toHaveAttribute("src", picture);
  expect(gravatars).toBe(0);
  await page.route(picture, (route) => route.fulfill({ status: 404 }));
  await page.reload();
  const hash = createHash("sha256").update("visitor@example.org").digest("hex");
  await expect(image).toHaveAttribute("src", `https://gravatar.com/avatar/${hash}?s=72&d=404`);
  await expect(image).toBeHidden();
  await expect(header.locator("summary")).toHaveText("V");
  await page.route("https://gravatar.com/**", (route) => route.fulfill(photo));
  await page.reload();
  await expect(image).toBeVisible();
  await expect(image).toHaveAttribute("src", /gravatar\.com/);
});

test("an invitation opens only password setup and finishes independently of any draft", async ({
  page,
  context,
}) => {
  await mockIdentity(context);
  await page.goto("/#invite_token=example-invitation", { waitUntil: "commit" });
  await expect(page.getByRole("heading", { name: "Choose your password" })).toBeVisible();
  await expect(page).toHaveURL(/\/account\/?$/);
  await expect(page.getByLabel("Email")).toBeHidden();
  await expect(page.getByRole("button", { name: "Continue with GitHub" })).toBeHidden();
  await expect(page.locator("#contribution")).toHaveCount(0);
  await page.getByLabel("New password").fill("example-pass");
  const verification = page.waitForRequest("**/.netlify/identity/verify");
  await page.getByRole("button", { name: "Create account" }).click();
  expect((await verification).postDataJSON()).toMatchObject({
    token: "example-invitation",
    password: "example-pass",
  });
  await expect(page.getByRole("heading", { name: "Your account is ready" })).toBeVisible();
  await expect(page).toHaveURL(/\/account\/?$/);
});

test("email confirmation in another tab resumes the guest's exact review", async ({
  page,
  context,
}) => {
  await mockIdentity(context, undefined, "");
  await context.route("https://cloud.umami.is/script.js", (route) => route.abort());
  let challenges = 0;
  await page.route("**/api/signup-challenge", (route) => {
    challenges++;
    expect(route.request().postDataJSON()).toEqual({ email: "visitor@example.org" });
    return route.fulfill({ json: puzzle });
  });
  await page.goto("/parks/efteling/python/");
  await page.locator("main > :last-child").getByRole("link", { name: "Suggest changes" }).click();
  await expect(page).toHaveURL(/\/contribute\/?\?attractions=/);
  await page.getByLabel("What should we add or change?").fill("Add Vekoma.");
  await page.getByLabel("How do you know?").fill("Ride manual.");
  let calls = 0;
  await context.route("**/api/contributions/structure", (route) => {
    calls++;
    expect(route.request().postDataJSON()).toEqual({
      collection: "attractions",
      subjectId: "q15727",
      change: "Add Vekoma.",
    });
    return route.fulfill({
      json: { edits: { manufacturer: { id: "vekoma", file: "vekoma" } }, needsEditor: false },
    });
  });
  await page.getByRole("button", { name: "Sign in to review" }).click();
  await page.waitForURL(/account.*draft=/);
  const draftId = new URL(page.url()).searchParams.get("draft")!;
  expect(calls).toBe(0);
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Create account" })).toBeVisible();
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.org");
  await page.getByLabel("Password", { exact: true }).fill("example-pass");
  let signups = 0;
  page.on("request", (request) => {
    if (request.url().endsWith("/.netlify/identity/signup")) signups++;
  });
  await page.route("**/.netlify/identity/token*", (route) =>
    route.fulfill({ status: 400, json: { msg: "Invalid login credentials" } }),
  );
  await page.getByLabel("Password", { exact: true }).press("Enter");
  await expect(page.getByRole("alert")).toContainText("Invalid login credentials");
  expect(signups).toBe(0);
  expect(challenges).toBe(0);
  const signup = page.waitForRequest("**/.netlify/identity/signup");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
  expect(challenges).toBe(1);
  expect(JSON.parse((await signup).postDataJSON().data.signupChallenge)).toMatchObject({
    answer: 123456,
    signature: puzzle.signature,
  });
  expect(signups).toBe(1);
  const callback = await context.newPage();
  await callback.goto("/#confirmation_token=example-confirmation", { waitUntil: "commit" });
  await expect(callback.getByRole("link", { name: /Link GitHub first/ })).toHaveAttribute(
    "href",
    "/profile?link&draft=" + draftId,
  );
  await callback.getByLabel("Public contributor name").fill("Visitor");
  await callback.getByRole("button", { name: "Save and continue" }).click();
  await expect(callback.locator("#credit-label")).toContainText("Visitor");
  await expect(callback.locator("#summary")).toContainText("Add Vekoma.");
  expect(new URL(callback.url()).searchParams.get("draft")).toBe(draftId);
  expect(calls).toBe(1);
  await expect(callback.locator("#summary")).toContainText("Add manufacturer: Vekoma");
  await callback.locator("#as-written").click();
  await expect(callback.locator("#summary")).not.toContainText("Add manufacturer:");
  await expect(callback.locator("#summary")).toContainText("Add Vekoma.");
  await expect(callback.getByRole("button", { name: "Submit for review" })).toBeVisible();
});

test("signed-in review falls back to the original suggestion if inference is unavailable", async ({
  page,
  context,
}) => {
  await mockIdentity(context);
  await page.goto("/account");
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.org");
  await page.getByLabel("Password", { exact: true }).fill("example-pass");
  await page.locator("#login").click();
  await expect(page.getByText("You’re signed in to OADB.")).toBeVisible();
  await page.goto("/contribute?attractions=q15727");
  await expect(page.getByLabel("Corrected name")).toHaveCount(0);
  await expect(page.getByLabel("Public contributor name")).toHaveCount(0);
  const description = page.getByLabel("What should we add or change?");
  await description.fill("Correct the name to New Python");
  await page.locator("#preview").click();
  await expect(page.locator("#notice")).toContainText("Tell the reviewer how you know.");
  await page.getByLabel("How do you know?").fill("Ride manual.");
  await page.route("**/api/contributions/structure", (route) => route.fulfill({ status: 503 }));
  await page.locator("#preview").click();
  await expect(page.locator("#extraction-status")).toContainText("unavailable");
  await expect(page.locator("#summary")).toContainText("Correct the name to New Python");
  await page.reload();
  await expect(description).toHaveValue("Correct the name to New Python");
  await page.route("**/api/contributions/structure", (route) =>
    route.fulfill({
      json: { edits: { name: { from: "Python", to: "New Python" } }, needsEditor: false },
    }),
  );
  await page.locator("#preview").click();
  await expect(page.locator("#summary")).toContainText("Python → New Python");
  await page.route("**/api/contributions", (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: { challenge: null } });
    expect(route.request().postDataBuffer()?.toString()).toContain(
      '"name":{"from":"Python","to":"New Python"}',
    );
    return route.fulfill({
      json: { url: "https://github.com/Open-Amusement-Database/OADB/pull/123" },
    });
  });
  await page.locator("#submit").click();
  await expect(page.locator("#result")).toBeVisible();
});

test("photos survive reload and sign-in and submit directly from the media form", async ({
  page,
}) => {
  const posts: string[] = [];
  page.on("request", (req) => {
    if (req.method() === "POST") posts.push(new URL(req.url()).pathname);
  });
  await page.route("https://cloud.umami.is/script.js", (route) => route.abort());
  await page.route("**/.netlify/images?*", (route) => route.abort());
  await page.goto("/parks/efteling/");
  await page.locator("main > :last-child").getByRole("link", { name: "Suggest changes" }).click();
  await expect(page).toHaveURL(/\/contribute\/?\?parks=/);
  await expect(page.getByLabel("Add your photos")).toBeHidden();
  await page.getByRole("link", { name: "Photos & locations" }).click();
  await expect(page.getByLabel("Add your photos")).toBeVisible();
  await expect(page.locator("#written")).toBeHidden();
  await page.getByLabel("Add your photos").setInputFiles({
    name: "camera.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from(jpeg.encode({ width: 2, height: 2, data: Buffer.alloc(16) }).data),
  });
  await page.getByLabel("Caption for photo 1").fill("Entrance sign");
  await page.getByLabel("I took these photos").check();
  await page.getByRole("button", { name: "Save on this device" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Draft saved on this device." }),
  ).toBeVisible();
  await page.goto("/contribute");
  await page.getByRole("link", { name: "Efteling · 1 photo" }).click();
  await expect(page.getByLabel("Caption for photo 1")).toHaveValue("Entrance sign");
  expect(posts).toEqual([]);
  await mockIdentity(page.context());
  await page.route("**/api/contributions", (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: { challenge: puzzle } });
    expect(route.request().postDataBuffer()?.includes(Buffer.from("Entrance sign"))).toBe(true);
    expect(route.request().postDataBuffer()?.includes(Buffer.from('"answer":123456'))).toBe(true);
    return route.fulfill({
      json: { url: "https://github.com/Open-Amusement-Database/OADB/pull/123" },
    });
  });
  await page.locator("#preview").click();
  await expect(page.getByRole("button", { name: "Continue with GitHub" })).toBeVisible();
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.org");
  await page.getByLabel("Password", { exact: true }).fill("example-pass");
  await page.locator("#login").click();
  await expect(page.getByRole("button", { name: "Submit photos & locations" })).toBeVisible();
  await expect(page.locator("#review")).toBeHidden();
  await expect(page.getByLabel("Caption for photo 1")).toHaveValue("Entrance sign");
  expect(posts).not.toContain("/api/contributions");
  expect(posts).not.toContain("/api/contributions/structure");
  await page.getByLabel("Account", { exact: true }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("button", { name: "Sign in to submit" })).toBeVisible();
  await page.getByRole("link", { name: "Sign in", exact: true }).click();
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.org");
  await page.getByLabel("Password", { exact: true }).fill("example-pass");
  await page.locator("#login").click();
  await expect(page.getByRole("button", { name: "Submit photos & locations" })).toBeVisible();
  await page.locator("#preview").click();
  await expect(page.getByRole("link", { name: "View your pull request" })).toHaveAttribute(
    "href",
    /pull\/123$/,
  );
  await page.goto("/contribute");
  await expect(page.locator("#saved-list")).toBeHidden();
});

test("a park visitor can find a ride and save independent GPS fixes on mobile", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 51.65, longitude: 5.048 });
  await page.route("https://cloud.umami.is/script.js", (route) => route.abort());
  await page.goto("/contribute");
  await page.getByRole("button", { name: "I'm at a park" }).click();
  await page.getByRole("button", { name: /^Efteling .*km/ }).click();
  await expect(page.getByRole("link", { name: "Add park photos" })).toHaveAttribute(
    "href",
    /parks=q733234/,
  );
  await page.getByLabel("Find a ride or attraction").fill("Python");
  await page.getByRole("link", { name: "Python", exact: true }).click();
  await expect(page.locator("#editor > :first-child")).toHaveId("photos");
  for (const [index, key] of ["ridePin", "pin", "exitPin"].entries()) {
    await context.setGeolocation({ latitude: 51.65 + index / 1000, longitude: 5.048, accuracy: 4 });
    const panel = page.locator("#" + key);
    await panel.locator("summary").click();
    await panel.getByRole("button", { name: "Use my location" }).click();
    await expect(panel.getByRole("status")).toContainText("±4 m");
  }
  await page.getByLabel("How do you know?").fill("GPS on site this morning.");
  await page.locator("#save").click();
  await expect(page.locator("#notice")).toContainText("Draft saved");
  await expect(page.locator("#review")).toBeHidden();
  await page.reload();
  await expect(page.locator("#exitPin [data-lat]")).toHaveValue("51.652000");
  await page.getByRole("link", { name: /More at Efteling/ }).click();
  await expect(page.getByLabel("Find a ride or attraction")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("visitors can search for their park when location is denied", async ({ page, context }) => {
  await context.grantPermissions([]);
  await page.goto("/contribute");
  await page.locator("#at-park").click();
  await expect(page.locator("#visit-status")).toContainText("Location unavailable");
  await page.getByLabel("Find a park", { exact: true }).fill("Efteling");
  await page.locator("#visit-list button").first().click();
  await page.getByRole("link", { name: "Add park photos" }).click();
  await expect(page.locator("#photos")).toBeVisible();
  await expect(page.locator("#ridePin")).toBeHidden();
  await expect(page.locator("#pin summary")).toContainText("Park location");
});

test("My contributions groups park entries and clears private history on sign-out", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockIdentity(context);
  const entry = {
    parkId: "q733234",
    parkName: "Efteling",
    subject: "Python",
    photos: 2,
    locations: [],
    written: false,
    number: 42,
    submittedAt: "2026-03-01T14:00:00Z",
    url: "https://github.com/Open-Amusement-Database/OADB/pull/42",
  };
  await page.route("**/api/contributions/history", (route) =>
    route.fulfill({
      json: [
        {
          status: "merged",
          entries: [
            entry,
            { ...entry, subject: "Ravenring", photos: 0, locations: ["Exit location"] },
          ],
        },
      ],
    }),
  );
  await page.goto("/account");
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.org");
  await page.getByLabel("Password", { exact: true }).fill("example-pass");
  await page.locator("#login").click();
  await expect(page.getByText("You’re signed in to OADB.")).toBeVisible();
  await page.goto("/contribute");
  await page.getByLabel("Account", { exact: true }).click();
  await page.getByRole("link", { name: "My contributions" }).click();
  const card = page.locator("#history article");
  await expect(card).toHaveCount(1);
  await expect(card).toContainText("Efteling");
  await expect(card).toContainText("Merged");
  await expect(card.locator("li").first()).toContainText("2 photos");
  await expect(card.locator("li").last()).toContainText("Exit location");
  await expect(card.getByRole("link")).toHaveAttribute("href", entry.url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByLabel("Account", { exact: true }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(card).toHaveCount(0);
  await expect(page.locator("#history-login")).toBeVisible();
});

test("add more from history selects the right pending PR and supports submitting separately", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockIdentity(context);
  const entry = {
    parkId: "q733234",
    parkName: "Efteling",
    subject: "Ravenring",
    photos: 1,
    locations: [],
    written: false,
    number: 42,
    submittedAt: new Date().toISOString(),
    batchKey: "a".repeat(32),
    url: "https://github.com/Open-Amusement-Database/OADB/pull/42",
  };
  await page.route("**/api/contributions/history", (route) =>
    route.fulfill({ json: [{ status: "pending", entries: [entry] }] }),
  );
  await page.route("**/api/contributions/history?*", (route) => {
    const params = new URL(route.request().url()).searchParams;
    expect(params.get("parkId")).toBe("q733234");
    expect(params.get("timeZone")).toBeTruthy();
    return route.fulfill({
      json: [
        { key: "b".repeat(32), number: 43, subject: "Baron", count: 2 },
        { key: entry.batchKey, number: 42, subject: "Ravenring", count: 1 },
      ],
    });
  });
  const posts: string[] = [];
  await page.route("**/api/contributions", (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: { challenge: null } });
    posts.push(route.request().postDataBuffer()!.toString());
    return route.fulfill({ json: { url: entry.url, appended: posts.length === 1 } });
  });
  await page.goto("/account");
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.org");
  await page.getByLabel("Password", { exact: true }).fill("example-pass");
  await page.locator("#login").click();
  await expect(page.getByText("You’re signed in to OADB.")).toBeVisible();
  await page.goto("/my-contributions");
  await page.getByRole("link", { name: "Add photos or locations" }).click();
  for (const separate of [false, true]) {
    await page.getByLabel("Find a ride or attraction").fill("Python");
    await page.getByRole("link", { name: "Python", exact: true }).click();
    const group = page.getByLabel("Add to today’s pending contribution at Efteling");
    await expect(group).toBeChecked();
    await expect(page.locator("#pending")).toHaveValue(separate ? "b".repeat(32) : entry.batchKey);
    if (separate) await group.uncheck();
    await page.locator("#exitPin summary").click();
    await page.locator("#exitPin [data-lat]").fill("51.6");
    await page.locator("#exitPin [data-lng]").fill("5.1");
    await page.getByLabel("How do you know?").fill("GPS at the exit");
    await page.locator("#preview").click();
    await expect(page.locator("#notice")).toHaveText(
      separate ? "Submitted for review." : "Added to your pending contribution.",
    );
    if (!separate) await page.getByRole("link", { name: /More at Efteling/ }).click();
  }
  expect(posts).toHaveLength(2);
  expect(posts[0]).toContain(entry.batchKey);
  expect(posts[0]).toContain("timeZone");
  expect(posts[1]).not.toContain("appendTo");
});

test("signup name moderation requires consent before a public review and lets people choose another name", async ({
  page,
  context,
}) => {
  const { session } = await mockIdentity(
    context,
    "https://avatars.githubusercontent.com/u/123",
    "",
  );
  const posts: unknown[] = [];
  const reviewUrl = "https://github.com/Open-Amusement-Database/OADB/pull/42";
  await page.route("**/api/profile", async (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: { credit: "" } });
    const data = route.request().postDataJSON();
    posts.push(data);
    if (data.name === "Rejected")
      return route.fulfill({
        status: 422,
        json: { error: "This display name isn’t allowed. Choose a different name." },
      });
    if (data.name === "Uncertain")
      return route.fulfill({
        json: data.reviewSlot ? { credit: "", reviewUrl } : { credit: "", reviewSlot: 2 },
      });
    return route.fulfill({ json: { credit: data.name } });
  });
  await page.goto("/account#access_token=" + session.access_token + "&refresh_token=test-refresh");
  const name = page.getByLabel("Public contributor name");
  const save = page.getByRole("button", { name: "Save and continue" });
  const request = page.getByRole("button", { name: "Request manual review" });
  await name.fill("Rejected");
  await save.click();
  await expect(page.getByRole("alert")).toContainText("isn’t allowed");
  await expect(request).toBeHidden();
  await name.fill("Uncertain");
  await save.click();
  await expect(page.locator("#name-warning")).toContainText("public in a GitHub pull request");
  await expect(request).toBeVisible();
  expect(posts).toHaveLength(2);
  await request.click();
  await expect(page.locator("#name-pr")).toHaveAttribute("href", reviewUrl);
  await expect(page.locator("#name-pr")).toBeVisible();
  expect(posts[2]).toEqual({ action: "credit", name: "Uncertain", reviewSlot: 2 });
  await expect(request).toBeHidden();
  await page.getByRole("button", { name: "Choose another name" }).click();
  await expect(name).toBeFocused();
  await expect(page.locator("#name-pr")).toBeHidden();
  await name.fill("Visitor");
  await save.click();
  await expect(page.locator("#profile-form")).toBeHidden();
  expect(posts[3]).toEqual({ action: "credit", name: "Visitor" });
});

test("profile settings edit credit, request an email change, verify GitHub and unlink", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { user } = await mockIdentity(context);
  let githubId: number | undefined;
  let published = user.user_metadata.oadb_credit;
  await page.route("**/api/profile", async (route) => {
    if (route.request().method() === "POST") {
      const data = route.request().postDataJSON();
      if (data.action === "link") {
        expect(data).toMatchObject({ password: "example-pass", token: "verified-test-token" });
        githubId = 123;
      } else if (data.action === "unlink") githubId = undefined;
      else if (data.action === "credit") published = data.name;
    }
    await route.fulfill({ json: { credit: published, githubId } });
  });
  await context.route("https://api.netlify.com/auth?*", async (route) => {
    expect(new URL(route.request().url()).searchParams.get("scope")).toBe("read:user");
    await route.fulfill({
      contentType: "text/html",
      body: `<script>
      window.addEventListener("message", event => {
        opener.postMessage('authorization:github:success:{"token":"verified-test-token"}', event.origin);
      });
      setTimeout(() => opener.postMessage("authorizing:github", "*"), 100);
    </script>`,
    });
  });
  await page.goto("/account");
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.org");
  await page.getByLabel("Password", { exact: true }).fill("example-pass");
  await page.locator("#login").click();
  await expect(page.getByText("You’re signed in to OADB.")).toBeVisible();
  await page.goto("/contribute");
  await page.getByLabel("Account", { exact: true }).click();
  await page.getByRole("link", { name: "Profile settings" }).click();
  await expect(page.getByLabel("Display name")).toHaveValue("Park Visitor");
  await page.getByLabel("Display name").fill("Visitor 2");
  await page.getByRole("button", { name: "Save name" }).click();
  await expect(page.locator("#profile-status")).toContainText("Display name saved");
  expect(published).toBe("Visitor 2");
  expect(user.user_metadata.oadb_credit).toBe("Park Visitor");
  await page.getByLabel("Email address").fill("new@example.org");
  const emailRequest = page.waitForRequest(
    (req) => req.method() === "PUT" && req.url().endsWith("/identity/user"),
  );
  await page.getByRole("button", { name: "Change email" }).click();
  expect((await emailRequest).postDataJSON().email).toBe("new@example.org");
  await expect(page.locator("#profile-status")).toContainText("Check your inbox");
  await page.getByLabel("OADB password").fill("example-pass");
  await page.getByRole("button", { name: "Link GitHub account" }).click();
  await expect(page.locator("#github-account")).toContainText("#123");
  await page.getByRole("button", { name: "Unlink GitHub" }).click();
  await expect(page.locator("#profile-status")).toContainText("GitHub unlinked");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByLabel("Account", { exact: true }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.locator("#profile-fields")).toBeHidden();
  await expect(page.getByLabel("Display name")).toHaveValue("");
});

test("GitHub sign-in matching an email account prompts for the OADB password and keeps the draft", async ({
  page,
  context,
}) => {
  const { session } = await mockIdentity(context);
  await page.goto("/about");
  await page.evaluate(() => sessionStorage.setItem("oadb:oauth-draft", "pending-ride"));
  await page.goto("/account#access_token=" + session.access_token + "&refresh_token=test-refresh");
  await expect(page.locator("#profile-status")).toContainText("already have an OADB account");
  await expect(page.getByLabel("OADB password")).toBeVisible();
  await expect(page.locator("#settings-return")).toHaveAttribute(
    "href",
    "/contribute?review=pending-ride",
  );
});

test("a duplicate email signup can continue through GitHub and add email sign-in", async ({
  page,
  context,
}) => {
  const { session } = await mockIdentity(context, "https://avatars.githubusercontent.com/u/123");
  await page.route("**/api/signup-challenge", (route) => route.fulfill({ json: puzzle }));
  await page.route("**/.netlify/identity/signup", (route) =>
    route.fulfill({
      status: 400,
      json: { msg: "A user with this email address has already been registered" },
    }),
  );
  await page.route("**/.netlify/identity/authorize?*", (route) =>
    route.fulfill({
      status: 302,
      headers: {
        Location: new URL(
          "/account#access_token=" + session.access_token + "&refresh_token=test-refresh",
          page.url(),
        ).href,
      },
    }),
  );
  await page.goto("/account");
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.org");
  await page.getByLabel("Password", { exact: true }).fill("example-pass");
  await page.locator("#register").click();
  await expect(page.locator("#notice")).toContainText("continue with GitHub");
  await expect(page.locator("#password")).toHaveValue("");
  await page.locator("#github-login").click();
  await expect(page.getByLabel("New password")).toBeFocused();
  await page.getByLabel("New password").fill("another-example-pass");
  await page.getByRole("button", { name: "Save password" }).click();
  await expect(page.locator("#profile-status")).toContainText("Password saved");
});

test("a new GitHub sign-in sees the shared name and PRs opened directly on GitHub", async ({
  page,
  context,
}) => {
  const { session } = await mockIdentity(
    context,
    "https://avatars.githubusercontent.com/u/123",
    "",
  );
  await page.route("**/api/profile", (route) =>
    route.fulfill({ json: { githubId: 123, credit: "Shared name" } }),
  );
  await page.route("**/api/contributions/history", (route) =>
    route.fulfill({
      json: [
        {
          title: "Correct Python’s manufacturer",
          number: 123,
          url: "https://github.com/Open-Amusement-Database/OADB/pull/123",
          submittedAt: "2026-03-01T10:00:00Z",
          status: "merged",
        },
      ],
    }),
  );
  await page.goto("/account#access_token=" + session.access_token + "&refresh_token=test-refresh");
  await expect(page.getByText("You’re signed in to OADB.")).toBeVisible();
  await page.goto("/contribute?parks=q733234&media");
  await expect(page.locator("#media-credit")).toContainText("Shared name · GitHub #123");
  await page.goto("/my-contributions");
  const card = page.locator("#history article");
  await expect(card).toContainText("Correct Python’s manufacturer");
  await expect(card).toContainText("Merged");
  await expect(card.getByRole("link")).toHaveAttribute("href", /pull\/123$/);
});

test("a park suggestion previews the resolved featured list and submits only the reviewed patch", async ({
  page,
  context,
}) => {
  await mockIdentity(context);
  await page.goto("/account");
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.org");
  await page.getByLabel("Password", { exact: true }).fill("example-pass");
  await page.locator("#login").click();
  await expect(page.getByText("You’re signed in to OADB.")).toBeVisible();
  await page.goto("/contribute?parks=q733234");
  const change =
    "Change the featured attractions to Baron 1898, Pagode and De dansende waterlelies";
  const patch = {
    path: "/featuredAttractionIds",
    from: null,
    value: ["q18285730", "q2200466", "q2124296"],
  };
  await page.route("**/api/contributions/structure", (route) =>
    route.fulfill({ json: { edits: { patches: [patch] }, needsEditor: false } }),
  );
  await page.getByLabel("What should we add or change?").fill(change);
  await page.getByLabel("How do you know?").fill("My preference.");
  await page.locator("#preview").click();
  const summary = page.locator("#summary");
  await expect(summary).toContainText(
    "Featured attractions: automatic selection → Baron 1898, Pagoda, Indian Water-lilies",
  );
  await expect(summary).toContainText(change);
  await page.locator("#as-written").click();
  await expect(summary).not.toContainText("Featured attractions:");
  await expect(summary).toContainText(change);
  await page.locator("#edit").click();
  await page.route("**/api/contributions/structure", (route) =>
    route.fulfill({
      json: {
        edits: {},
        needsEditor: true,
        featuredChoices: {
          from: null,
          matches: [
            { mention: "Baron 1898", id: "q18285730" },
            { mention: "Pagode", id: "q2200466" },
            { mention: "De dansende waterlelies", id: null },
          ],
        },
      },
    }),
  );
  await page.locator("#preview").click();
  const unresolved = page.getByLabel("De dansende waterlelies");
  await expect(unresolved).toHaveValue("");
  await expect(page.locator("#submit")).toBeDisabled();
  await page.locator("#as-written").click();
  await expect(unresolved).toHaveCount(0);
  await expect(page.locator("#submit")).toBeEnabled();
  await page.locator("#edit").click();
  await page.locator("#preview").click();
  await unresolved.selectOption("q18285730");
  await expect(page.locator("#extraction-status")).toContainText("only once");
  await expect(page.locator("#submit")).toBeDisabled();
  await unresolved.selectOption("q2124296");
  await expect(page.locator("#submit")).toBeEnabled();
  await expect(summary).toContainText("Featured attractions:");
  await page.route("**/api/contributions", (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: { challenge: null } });
    const body = route.request().postDataBuffer()?.toString();
    expect(body).toContain(JSON.stringify(patch));
    expect(body).toContain('"originalText":' + JSON.stringify(change));
    expect(body).not.toContain('"change":');
    return route.fulfill({
      json: { url: "https://github.com/Open-Amusement-Database/OADB/pull/42" },
    });
  });
  await page.locator("#submit").click();
  await expect(page.locator("#result")).toBeVisible();
});
