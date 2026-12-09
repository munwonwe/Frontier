import { copyFileSync, mkdirSync } from 'node:fs'
import { defineConfig } from 'vite'

const routes = ['about', 'notice', 'schedule', 'archive', 'gallery', 'rules', 'members', 'board', 'finance', 'admin']
export default defineConfig({
  base: '/Frontier/',
  plugins: [{
    name: 'frontier-static-routes',
    closeBundle() {
      for (const route of routes) {
        mkdirSync(`dist/${route}`, { recursive: true })
        copyFileSync('dist/index.html', `dist/${route}/index.html`)
      }
      copyFileSync('dist/index.html', 'dist/404.html')
    },
  }],
})
