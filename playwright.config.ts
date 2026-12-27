import { defineConfig, devices } from '@playwright/test';

// Real-browser accessibility checks against the built docs app.
//   npm run build && (cd apps/demo && npx vite build) && npm run test:e2e
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4789', ...devices['Desktop Chrome'] },
  webServer: {
    command: 'npx vite preview --port 4789 --strictPort',
    cwd: 'apps/demo',
    url: 'http://localhost:4789',
    reuseExistingServer: false, // never talk to some other app that happens to hold the port
    timeout: 60_000,
  },
});
