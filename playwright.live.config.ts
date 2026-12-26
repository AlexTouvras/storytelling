import { defineConfig } from "@playwright/test";

// Checks against the published field cards. Kept apart from `npm test`, so a
// card redesign never blocks an unrelated pull request.
export default defineConfig({
  testDir: "./e2e-live",
  retries: 2,
  reporter: process.env.CI ? "github" : "list",
});
