import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'
import { WORK } from './src/data.js'
import { pagePaths, routePath } from './src/portfolio/routes.js'

function portfolioPages() {
  return {
    name: 'portfolio-static-pages',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const home = bundle['index.html']
      const pages = Object.keys(pagePaths).map(sayfa => ({ sayfa }))
      const projects = WORK.projects.map(({ name }) => ({ proje: name }))
      for (const language of ['tr', 'en']) {
        for (const route of [{}, ...pages, ...projects]) {
          const path = routePath(route, language)
          if (!path) continue
          let source = home.source.replace('<html lang="tr">', `<html lang="${language}">`)
          if (route.proje) {
            source = source.replace('<html ', '<html class="light-page" ').replace('content="#000000"', 'content="#ffffff"')
          }
          this.emitFile({ type: 'asset', fileName: path + 'index.html', source })
        }
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), portfolioPages()],
  build: {
    rollupOptions: {
      input: {
        portfolio: fileURLToPath(new URL('./index.html', import.meta.url)),
        room: fileURLToPath(new URL('./room.html', import.meta.url)),
      },
    },
  },
})
