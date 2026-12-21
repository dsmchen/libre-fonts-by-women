import { defineConfig } from '@playwright/test'

const port = Number(process.env.PORT ?? 4173)
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/playwright-report.json' }],
    [
      './e2e/support/axe-reporter.ts',
      { outputFile: 'test-results/axe-report.json' },
    ],
  ],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'node scripts/serve-export.mjs',
    env: { PORT: String(port) },
    reuseExistingServer: false,
    url: baseURL,
  },
})
