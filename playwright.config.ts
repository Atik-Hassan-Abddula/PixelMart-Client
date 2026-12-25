import { defineConfig, devices } from '@playwright/test';

// IMPORTANT: the client is built with NEXT_PUBLIC_* defaults pointing to localhost:5000.
// E2E defaults align with that to avoid rebuilding with different baked public env.
const PORT = Number(process.env.E2E_PORT || 3000);
const BASE_URL = process.env.E2E_BASE_URL || `http://localhost:${PORT}`;
const SERVER_URL = process.env.E2E_SERVER_URL || 'http://localhost:5000';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  outputDir: 'test-results',
  globalSetup: './e2e/global-setup.ts',
  use: {
    baseURL: BASE_URL,
    trace: 'off',
    screenshot: 'only-on-failure',
    video: 'off',
    headless: true,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: {
          executablePath: process.env.PW_CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        },
      },
    },
  ],
  webServer: [
    {
      command: 'npm run start:test',
      cwd: '../server',
      url: `${SERVER_URL}/api/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: {
        ...process.env,
        PIXELMART_DB_MODE: 'test',
        PORT: String(new URL(SERVER_URL).port || 5000),
        CLIENT_URL: BASE_URL,
        BETTER_AUTH_URL: SERVER_URL,
      },
    },
    {
      command: 'npm run start',
      cwd: '.',
      url: BASE_URL,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: {
        ...process.env,
        PORT: String(PORT),
      },
    },
  ],
  metadata: {
    baseURL: BASE_URL,
    serverURL: SERVER_URL,
  },
});
