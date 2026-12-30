import { defineConfig } from '@playwright/test'

// Not the usual dev port, so the tests never run against a server started from another copy of the project
const PORT = 5273

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: `http://localhost:${PORT}`,
  },
  projects: [
    {
      name: 'chromium',
      // For example BROWSER_CHANNEL=chrome, to use the one that's installed already
      use: { browserName: 'chromium', channel: process.env.BROWSER_CHANNEL },
    },
  ],
  webServer: {
    command: `npm run dev -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
})
