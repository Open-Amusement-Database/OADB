import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/studio",
  use: { baseURL: "http://127.0.0.1:4321", channel: "chrome" },
  webServer: {
    command: "pnpm exec astro dev --ignore-lock --host 127.0.0.1",
    url: "http://127.0.0.1:4321/admin/",
    reuseExistingServer: true,
  },
});
