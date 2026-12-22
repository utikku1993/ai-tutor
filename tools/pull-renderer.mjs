// Copies the slide renderer from the AITutor laptop app, so a slide looks the
// same on the phone as on the laptop (layout, theme, Markdown, LaTeX).
// Files land under src/ at the same relative paths, so their imports still work.
// Do not edit the copies here: change them in AITutor and run `npm run pull-renderer`.
import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const SRC = process.env.AITUTOR_FRONTEND ?? path.resolve(import.meta.dirname, '../../AITutor/frontend/src')
const DEST = path.resolve(import.meta.dirname, '../src')
const files = [
  'api/types.ts',
  'theme/index.ts',
  'lib/math.ts',
  'components/Markdown.tsx',
  ...readdirSync(path.join(SRC, 'components/math')).map((f) => `components/math/${f}`),
  ...['SlideView', 'SlideFrame', 'TitleSlide', 'SectionSlide', 'ContentSlide', 'ExampleSlide',
    'SummarySlide', 'Bullets', 'SlideMediaView', 'SlideNotes'].map((f) => `components/slides/${f}.tsx`),
  'components/slides/SlideFit.ts',
]
for (const f of files) {
  mkdirSync(path.dirname(path.join(DEST, f)), { recursive: true })
  copyFileSync(path.join(SRC, f), path.join(DEST, f))
}
writeFileSync(path.join(DEST, 'RENDERER-COPIED.txt'),
  `Copied from AITutor/frontend/src by tools/pull-renderer.mjs on ${new Date().toISOString()}:\n${files.join('\n')}\n`)
console.log(`copied ${files.length} renderer files`)
