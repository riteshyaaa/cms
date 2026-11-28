import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://localhost:3109",
    channel: "chromium",
  },
  webServer: {
    command: "npx next start -p 3109",
    port: 3109,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
