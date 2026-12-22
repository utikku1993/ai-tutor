// Draws the app icons (navy square, three rising gold bars) as PNGs. No dependencies.
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]) }
function png(size, px) {
  const raw = Buffer.alloc(size * (size * 4 + 1))
  for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0; px.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4) }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const NAVY = hex('#1A3C6E'), GOLD = hex('#C8A04B'), WHITE = [255, 255, 255]

// scale: share of the icon the artwork spans (smaller for the maskable safe zone).
function draw(size, scale) {
  const px = Buffer.alloc(size * size * 4)
  const art = size * scale, x0 = (size - art) / 2, y0 = (size - art) / 2
  const bw = art * 0.2, gap = art * 0.12, base = y0 + art * 0.86, r = bw * 0.18
  const bars = [0.38, 0.6, 0.86].map((h, i) => ({ x: x0 + art * 0.08 + i * (bw + gap), top: base - art * h * 0.86 }))
  const inBar = (x, y) => bars.some((b) => {
    if (x < b.x || x > b.x + bw || y < b.top || y > base) return false
    const cx = Math.min(Math.max(x, b.x + r), b.x + bw - r), cy = Math.max(y, b.top + r)
    return Math.hypot(x - cx, y - cy) <= r
  })
  const lineY = base + art * 0.04, lineH = art * 0.035
  const SS = 4
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let g = 0, w = 0
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
      const X = x + (sx + 0.5) / SS, Y = y + (sy + 0.5) / SS
      if (inBar(X, Y)) g++
      else if (Y >= lineY && Y <= lineY + lineH && X >= x0 + art * 0.04 && X <= x0 + art * 0.96) w++
    }
    const n = SS * SS, i = (y * size + x) * 4
    const c = NAVY.map((v, k) => v + (GOLD[k] - v) * (g / n) + (WHITE[k] - v) * (w / n))
    px[i] = Math.round(c[0]); px[i + 1] = Math.round(c[1]); px[i + 2] = Math.round(c[2]); px[i + 3] = 255
  }
  return png(size, px)
}
const out = new URL('../public/icons/', import.meta.url)
writeFileSync(new URL('icon-192.png', out), draw(192, 0.62))
writeFileSync(new URL('icon-512.png', out), draw(512, 0.62))
writeFileSync(new URL('icon-maskable-512.png', out), draw(512, 0.5))
console.log('icons written')
