import { defineConfig, devices } from '@playwright/test';

// QA-01: `npm run e2e` boots the local API (fake login, fresh recta_e2e DB) and the app with VITE_E2E=1.
// Ports differ from the dev defaults (3000/5173) so a running dev setup is never reused by mistake.
const API = 'http://localhost:3210';
const WEB = 'http://localhost:5174';

export default defineConfig({
  testDir: './e2e',
  testMatch: '*.e2e.ts', // not *.spec.ts: vitest would pick those up
  workers: 1,
  reporter: [['list']],
  use: { baseURL: WEB, trace: 'retain-on-failure' },
  projects: [
    { name: 'flows', testMatch: 'flows.e2e.ts', use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: 'mobile', testMatch: 'routes.e2e.ts', dependencies: ['flows'], use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: 'desktop', testMatch: 'routes.e2e.ts', dependencies: ['flows'], use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
  ],
  webServer: [
    {
      command: 'npm --prefix ../myfinance-selfhosted-backend run e2e:server',
      url: `${API}/health`,
      env: { E2E_API_PORT: '3210', E2E_WEB_ORIGIN: WEB },
      reuseExistingServer: false,
      timeout: 180_000,
    },
    {
      command: 'npx vite --port 5174 --strictPort',
      url: WEB,
      env: { VITE_E2E: '1', VITE_API_BASE_URL: API },
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
