import { defineConfig, devices } from "@playwright/test";
import { SLOTS } from "./e2e/uat/support/stack";

/** UAT journeys: see e2e/uat/README.md. */
export default defineConfig({
  testDir: "./e2e/uat",
  globalSetup: "./e2e/uat/support/global-setup.ts",
  // Each worker has its own database, API and site: see support/stack.ts.
  workers: process.env.UAT_REUSE_STACK === "1" ? 1 : SLOTS,
  fullyParallel: false,
  timeout: 180_000,
  expect: { timeout: 10_000 },
  reporter: [
    ["list"],
    ["html", { open: "never" }],
    ...(process.env.UAT_RESULTS ? [["./e2e/uat/support/results-reporter.ts"] as const] : []),
  ],
  use: {
    ...devices["Desktop Chrome"],
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    trace: "retain-on-failure",
  },
});
