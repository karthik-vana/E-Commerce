import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 30000,
  use: {
    baseURL: process.env.TEST_URL || "http://127.0.0.1:4173",
    contextOptions: { reducedMotion: "reduce" },
  },
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: "node server/local.ts",
        url: "http://127.0.0.1:4173",
        reuseExistingServer: false,
      },
  projects: ["chromium", "firefox", "webkit"].map((name) => ({
    name,
    use: {
      browserName: name as "chromium" | "firefox" | "webkit",
      launchOptions:
        name === "chromium" && process.env.CHROME_PATH
          ? { executablePath: process.env.CHROME_PATH }
          : {},
    },
  })),
});
