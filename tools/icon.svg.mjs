// The app icon as SVG: a slide card with a gold "spark" (AI tutor), in the app's navy and gold.
// mode 'any': rounded square; 'maskable': full bleed with the art inside the 80% safe zone.
export function iconSvg(mode = 'any') {
  if (mode === 'small') return smallSvg()
  const art = mode === 'maskable' ? 0.78 : 1
  const star0 = (cx, cy, r, w) => `M${cx} ${cy - r} C${cx + w} ${cy - w} ${cx + w} ${cy - w} ${cx + r} ${cy} C${cx + w} ${cy + w} ${cx + w} ${cy + w} ${cx} ${cy + r} C${cx - w} ${cy + w} ${cx - w} ${cy + w} ${cx - r} ${cy} C${cx - w} ${cy - w} ${cx - w} ${cy - w} ${cx} ${cy - r}Z`
  const star = star0
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22487F"/><stop offset="1" stop-color="#14305A"/></linearGradient></defs>
  <rect width="512" height="512" rx="${mode === 'maskable' ? 0 : 112}" fill="url(#bg)"/>
  <g transform="translate(256 256) scale(${art}) translate(-256 -256) translate(-26 22)">
    <rect x="112" y="148" width="270" height="196" rx="26" fill="#4F75AE"/>
    <rect x="150" y="186" width="270" height="196" rx="26" fill="#FFFFFF"/>
    <rect x="180" y="220" width="118" height="24" rx="12" fill="#C8A04B"/>
    <rect x="180" y="266" width="206" height="15" rx="7.5" fill="#C5D0E2"/>
    <rect x="180" y="296" width="176" height="15" rx="7.5" fill="#C5D0E2"/>
    <rect x="180" y="326" width="192" height="15" rx="7.5" fill="#C5D0E2"/>
    <path d="${star0(402, 164, 74, 12)}" fill="#E2B85A" stroke="#1B3D6E" stroke-width="16" stroke-linejoin="round" paint-order="stroke"/>
    <path d="${star0(338, 92, 26, 5)}" fill="#E2B85A"/>
  </g>
</svg>`
}

// Tab-size favicon (16-32 px): fewer, bolder shapes so it stays legible.
function smallSvg() {
  const cx = 384, cy = 150, r = 118, w = 22
  const star = `M${cx} ${cy - r} C${cx + w} ${cy - w} ${cx + w} ${cy - w} ${cx + r} ${cy} C${cx + w} ${cy + w} ${cx + w} ${cy + w} ${cx} ${cy + r} C${cx - w} ${cy + w} ${cx - w} ${cy + w} ${cx - r} ${cy} C${cx - w} ${cy - w} ${cx - w} ${cy - w} ${cx} ${cy - r}Z`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#1A3C6E"/>
  <rect x="64" y="184" width="320" height="250" rx="40" fill="#FFFFFF"/>
  <rect x="108" y="234" width="150" height="40" rx="20" fill="#C8A04B"/>
  <rect x="108" y="306" width="230" height="30" rx="15" fill="#C5D0E2"/>
  <rect x="108" y="362" width="190" height="30" rx="15" fill="#C5D0E2"/>
  <path d="${star}" fill="#E2B85A" stroke="#1A3C6E" stroke-width="30" stroke-linejoin="round" paint-order="stroke"/>
</svg>`
}
