import { defineConfig, devices } from '@playwright/test'

const PORT = 5199

export default defineConfig({
  testDir: '.claude/tmp',
  testMatch: '**/e2e/**/*.spec.ts',
  outputDir: '.claude/tmp/playwright-results',
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `pnpm exec vite --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    // The specs mock the real API with page.route, so this server skips the fake
    env: { VITE_FUEL_ECONOMY_API_URL: 'https://www.fueleconomy.gov/ws/rest' },
    timeout: 60_000,
  },
})
