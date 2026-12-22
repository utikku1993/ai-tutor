/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Emits sw.js from sw.template.js with the exact list of built files to precache,
// and a version that changes whenever any of them changes. Content (decks,
// images, catalog) is NOT precached: it is cached as it is opened or downloaded.
function serviceWorker(): Plugin {
  return {
    name: 'finance-decks-sw',
    apply: 'build',
    generateBundle(_opts, bundle) {
      // .ttf/.woff KaTeX fonts are fallbacks Chrome never loads (it uses .woff2).
      const built = Object.keys(bundle).filter((f) => !/\.(map|ttf|woff)$/.test(f))
      const statics = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/icon.svg', 'icons/favicon-32.png', 'icons/apple-touch-icon.png']
      const files = [...statics, ...built.filter((f) => f !== 'index.html')]
      const version = Buffer.from(built.sort().join('|')).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(-16)
      const src = readFileSync(new URL('./sw.template.js', import.meta.url), 'utf8')
        .replace('__VERSION__', version)
        .replace('__PRECACHE__', JSON.stringify(files))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: src })
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), serviceWorker()],
  build: { chunkSizeWarningLimit: 1500 },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: false,
  },
})
