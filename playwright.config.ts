import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  reporter: [
    ["list"],                                // console output
    ["html", { outputFolder: "playwright-report", open: "never" }], // HTML report
  ],
  use: {
    headless: true,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
});
