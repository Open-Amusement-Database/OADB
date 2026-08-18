import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/studio",
  use: { baseURL: "http://127.0.0.1:4321", channel: "chrome" },
  webServer: {
    command: "pnpm exec astro dev --host 127.0.0.1",
    url: "http://127.0.0.1:4321/studio/",
    reuseExistingServer: true,
  },
});
