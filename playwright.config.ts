import { defineConfig } from '@playwright/test'
const publicUrl = process.env.FRONTIER_TEST_URL
const localUrl = 'http://127.0.0.1:4173/Frontier/'

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  workers: 2,
  reporter: process.env.GITHUB_ACTIONS ? [['list'], ['github']] : 'list',
  use: {
    baseURL: publicUrl ? publicUrl.replace(/\/?$/, '/') : localUrl,
    launchOptions: process.env.FRONTIER_CHROMIUM ? {executablePath:process.env.FRONTIER_CHROMIUM,args:['--no-sandbox']} : {},
    reducedMotion: 'reduce',
  },
  webServer: publicUrl ? undefined : { command:'node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4173 --strictPort --bypass-lock', gracefulShutdown:{signal:'SIGTERM',timeout:1000}, url:localUrl, reuseExistingServer: !process.env.CI },
})
