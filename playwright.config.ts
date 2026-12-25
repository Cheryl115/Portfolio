import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

// In this build environment Chromium is pre-installed; in GitHub Actions Playwright installs its own.
const localChromium = '/opt/pw-browsers/chromium';
const launchOptions = !process.env.CI && existsSync(localChromium) ? { executablePath: localChromium } : {};

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: process.env.CI ? 'github' : 'list',
  use: { ...devices['Desktop Chrome'], launchOptions },
  projects: [
    { name: 'site', testMatch: /site\.spec\.ts/, use: { baseURL: 'http://localhost:4321' } },
    { name: 'with-content', testMatch: /fixtures\.spec\.ts/, use: { baseURL: 'http://localhost:4322' } },
  ],
  webServer: [
    { command: 'npm run build && node scripts/serve.mjs dist 4321', url: 'http://localhost:4321', reuseExistingServer: !process.env.CI, timeout: 180_000 },
    { command: 'SITE_FIXTURES=1 npx astro build && node scripts/serve.mjs dist-fixture 4322', url: 'http://localhost:4322', reuseExistingServer: !process.env.CI, timeout: 180_000 },
  ],
});
