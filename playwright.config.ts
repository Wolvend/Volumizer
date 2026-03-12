import { defineConfig, devices } from '@playwright/test';

/**
 * 600% Volumizer Pro v2.1.1 - Playwright Configuration
 *
 * Automated smoke testing for Firefox and Chrome
 */

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*-smoke.spec.ts',
  timeout: 30 * 1000,
  expect: {
    timeout: 10000
  },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['list'],
    ['json', { outputFile: 'test-results.json' }]
  ],
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },

  projects: [
    {
      name: 'firefox',
      use: { ...devices['firefox'] }
    },

    {
      name: 'chromium',
      use: { ...devices['chromium'] }
    }
  ],

  webServer: {
    command: 'npm run dev',
    url: 'http://127.0.0.1:3000',
    reuseExistingServer: !process.env.CI
  }
});
