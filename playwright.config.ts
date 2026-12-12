import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:8799'

export default defineConfig({
  testDir: './browser',
  use: { baseURL, channel: 'chrome' },
  webServer: {
    command: 'npm run preview:cloudflare -- --local --port 8799',
    url: baseURL,
    env: { WRANGLER_SEND_METRICS: 'false' },
  },
})
