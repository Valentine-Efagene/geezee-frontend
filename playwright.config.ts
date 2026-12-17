import { defineConfig, devices } from "@playwright/test";

/** UAT journeys: see e2e/uat/README.md. */
export default defineConfig({
  testDir: "./e2e/uat",
  globalSetup: "./e2e/uat/support/global-setup.ts",
  // Journeys share one database, so they run one at a time.
  workers: 1,
  fullyParallel: false,
  timeout: 180_000,
  expect: { timeout: 10_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    ...devices["Desktop Chrome"],
    baseURL: "http://127.0.0.1:3105",
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    trace: "retain-on-failure",
  },
});
