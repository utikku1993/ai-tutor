// Content gate, run before every deploy:
//  - every file the catalogue names exists, parses, and matches its deck id;
//  - no unreferenced files are shipped;
//  - every slide has a known type and a title;
//  - in decks that use LaTeX, every formula parses in KaTeX (same rules as the app);
//  - PRIVACY: only the approved categories are present; and, when the private pattern
//    file is available (the publishing machine, via PRIVACY_PATTERNS or the AITutor repo
//    next door), no text anywhere matches a hard personal pattern. The pattern file is
//    deliberately not in this public repo.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import path from 'node:path'
import katex from 'katex'
import { deckUsesMath, slideTexts, tokenizeMath } from '../src/lib/math.ts'

const ROOT = path.resolve(import.meta.dirname, '../public/content')
// The only categories allowed on the public site. Changing this list is a decision
// about what becomes public: never add anything personal.
const ALLOWED_CATEGORIES = new Set(['Finance & Economics', 'Strategy and Management Consulting', 'Executive Leadership'])
const PATTERNS = process.env.PRIVACY_PATTERNS ?? path.resolve(import.meta.dirname, '../../AITutor/scripts/phone/depersonalise/patterns.json')
const HARD = existsSync(PATTERNS) ? JSON.parse(readFileSync(PATTERNS, 'utf8')).always.map((p) => new RegExp(p, 'i')) : null
if (!HARD) console.log('privacy patterns not available here: checking categories only')
const hardHits = (where, text) => {
  if (!HARD || typeof text !== 'string') return
  for (const re of HARD) {
    const m = text.match(re)
    if (m) problems.push(`PRIVACY ${where}: "${text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40)}"`)
  }
}
const problems = []
const catalog = JSON.parse(readFileSync(path.join(ROOT, 'catalog.json'), 'utf8'))
const referenced = new Set()
const TYPES = new Set(['title', 'section', 'content', 'example', 'summary'])
let decks = 0, slides = 0, formulas = 0, mathDecks = 0

for (const c of catalog.categories) if (!ALLOWED_CATEGORIES.has(c)) problems.push(`PRIVACY: category not allowed on the public site: ${c}`)
for (const spec of catalog.specs) {
  if (!ALLOWED_CATEGORIES.has(spec.category)) problems.push(`PRIVACY: ${spec.title} is in category ${spec.category}`)
  hardHits(spec.title, spec.title); hardHits(spec.title, spec.description)
  for (const c of spec.courses) {
    hardHits(c.title, c.title); hardHits(c.title, c.description)
    for (const d of c.decks) { hardHits(d.id, d.title); hardHits(d.id, d.summary) }
  }
  for (const t of [spec.thumb, ...spec.courses.map((c) => c.thumb)]) {
    if (!t) continue
    referenced.add(t.src)
    if (!existsSync(path.join(ROOT, t.src))) problems.push(`missing image ${t.src}`)
  }
  for (const course of spec.courses) for (const ref of course.decks) {
    referenced.add(ref.file)
    const f = path.join(ROOT, ref.file)
    if (!existsSync(f)) { problems.push(`missing deck ${ref.file}`); continue }
    const deck = JSON.parse(readFileSync(f, 'utf8'))
    decks++
    if (deck.id !== ref.id) problems.push(`${ref.file}: id ${deck.id} != ${ref.id}`)
    if (deck.slides.length !== ref.slides) problems.push(`${ref.file}: ${deck.slides.length} slides, catalogue says ${ref.slides}`)
    for (const s of deck.slides) {
      slides++
      for (const t of slideTexts(s)) hardHits(`${ref.id}#${s.idx}`, t)
      for (const m of s.media ?? []) if (m.kind === 'code') hardHits(`${ref.id}#${s.idx} code`, m.content)
      if (!TYPES.has(s.type)) problems.push(`${ref.id}#${s.idx}: unknown type ${s.type}`)
      if (!s.title) problems.push(`${ref.id}#${s.idx}: no title`)
    }
    if (!deckUsesMath(deck.slides)) continue
    mathDecks++
    for (const s of deck.slides) for (const text of slideTexts(s)) for (const sp of tokenizeMath(text).spans) {
      formulas++
      try { katex.renderToString(sp.tex, { displayMode: sp.display, throwOnError: true, strict: 'ignore' }) }
      catch (e) { problems.push(`${ref.id}#${s.idx}: KaTeX: ${e.message.split('\n')[0]}`) }
    }
  }
}
for (const dir of ['decks', 'img']) {
  for (const f of readdirSync(path.join(ROOT, dir))) if (!referenced.has(`${dir}/${f}`)) problems.push(`unreferenced file ${dir}/${f}`)
}
console.log(`${catalog.categories.length} categories, ${catalog.specs.length} specs, ${decks} decks, ${slides} slides; ${mathDecks} maths decks, ${formulas} formulas checked`)
if (problems.length) {
  console.error(problems.slice(0, 50).join('\n'))
  console.error(`${problems.length} problem(s)`)
  process.exit(1)
}
console.log('content OK')
