// eslint-disable-next-line @typescript-eslint/no-require-imports -- Playwright configuration
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'tests/e2e',
  workers: process.env.CI ? 1 : 2,
  use: {
    baseURL: process.env.HW_TEST_BASE_URL || 'http://127.0.0.1:3000',
    launchOptions: {
      executablePath: process.env.HW_TEST_CHROMIUM || undefined,
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
