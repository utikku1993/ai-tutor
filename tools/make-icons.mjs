// Renders the app icons from tools/icon.svg.mjs: public/icons/icon.svg (favicon) and the PNGs
// the manifest needs. Uses Playwright's Chromium (PLAYWRIGHT_MODULE, default: the main app's copy).
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { iconSvg } from './icon.svg.mjs'

const mod = process.env.PLAYWRIGHT_MODULE ?? path.resolve(import.meta.dirname, '../../AITutor/frontend/node_modules/playwright/index.mjs')
const { chromium } = await import(mod)
const out = path.resolve(import.meta.dirname, '../public/icons')
writeFileSync(path.join(out, 'icon.svg'), iconSvg('small'))
const browser = await chromium.launch()
const page = await browser.newPage()
for (const [file, size, mode] of [['icon-192.png', 192, 'any'], ['icon-512.png', 512, 'any'], ['icon-maskable-512.png', 512, 'maskable'], ['apple-touch-icon.png', 180, 'maskable'], ['favicon-32.png', 32, 'small']]) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<html><body style="margin:0;background:transparent">${iconSvg(mode).replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`)
  await page.screenshot({ path: path.join(out, file), omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } })
}
await browser.close()
console.log('icons written')
