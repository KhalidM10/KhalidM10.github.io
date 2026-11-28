import { defineConfig, devices } from "@playwright/test";

const PORT = 3219;

/**
 * End-to-end tests against the built site in web/out, using the system Chrome.
 *   npm run build && npm run test:e2e
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: 3,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: "chrome",
    trace: "retain-on-failure",
  },
  webServer: {
    command: `node scripts/serve.mjs ${PORT} out`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 20_000,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], channel: "chrome" } },
    {
      name: "reduced-motion",
      use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" },
    },
  ],
});
