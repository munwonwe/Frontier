import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  workers: 2,
  use: {
    baseURL: 'http://127.0.0.1:4173/Frontier/',
    launchOptions: process.env.FRONTIER_CHROMIUM ? {executablePath:process.env.FRONTIER_CHROMIUM,args:['--no-sandbox']} : {},
    reducedMotion: 'reduce',
  },
  webServer: { command:'node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4173 --strictPort --bypass-lock', gracefulShutdown:{signal:'SIGTERM',timeout:1000}, url:'http://127.0.0.1:4173/Frontier/', reuseExistingServer: !process.env.CI },
})
