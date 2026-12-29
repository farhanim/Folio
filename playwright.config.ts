import { defineConfig } from '@playwright/test';

const port = 4329;

export default defineConfig({
  testDir: './tests',
  forbidOnly: true,
  use: { baseURL: `http://localhost:${port}` },
  projects: [
    { name: 'mobile', use: { viewport: { width: 390, height: 844 } } },
    { name: 'tablet', use: { viewport: { width: 900, height: 1100 } } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
  ],
  // Tests run against a production build. TEST_FIXTURES adds the /fixtures page and builds to
  // dist-test, so test content never reaches dist.
  webServer: {
    command: `npm run build && npm run preview -- --port ${port}`,
    env: { TEST_FIXTURES: '1' },
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    timeout: 240_000,
  },
});
