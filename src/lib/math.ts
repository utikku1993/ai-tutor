// math.ts — LaTeX support for slide text, without breaking currency.
//
// Most decks use `$` as a currency sign ("X = $4", "$–$$" price tiers), so maths
// is switched on per DECK, never globally: a deck is a maths deck only when some
// `$…$` / `$$…$$` span in it contains a TeX command (`\frac`, `\sigma`, …).
// Inside a maths deck the span rules below still refuse currency-looking spans
// (an inline span may not start or end with a space, and may not be followed by
// a digit — so "$5 and $10" stays text).
//
// Math spans are swapped for opaque private-use tokens BEFORE Markdown parsing,
// so `_`, `*`, `|` and backslashes inside a formula are never read as emphasis,
// table cells or escapes. The renderer then swaps the tokens for KaTeX output.
// Code (fenced blocks and inline `code`) is never touched.
//
// Same span grammar as scripts/pdf/deck_html_pdf.mjs, so the app and the PDFs agree.

export interface MathSpan {
  tex: string
  display: boolean
}

export const MATH_RE =
  /(?<!\\)\$\$([\s\S]+?)(?<!\\)\$\$|(?<![\\$])\$(?!\s)((?:\\\$|[^$\n])+?)(?<![\s\\])\$(?!\d)/g

/** Token delimiters: Unicode private-use characters Markdown leaves alone. */
export const TOKEN_OPEN = ''
export const TOKEN_CLOSE = ''
export const TOKEN_RE = /(\d+)/g

const CODE_RE = /(```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]*`)/g
const TEX_COMMAND = /\\[A-Za-z]+/

/** Map each non-code segment of `src` through `fn`, leaving code verbatim. */
function outsideCode(src: string, fn: (s: string) => string): string {
  return src
    .split(CODE_RE)
    .map((part, i) => (i % 2 === 1 ? part : fn(part)))
    .join('')
}

/** True if `text` holds at least one math span that contains a TeX command. */
export function hasTexMath(text: string | null | undefined): boolean {
  if (!text || !text.includes('$')) return false
  let found = false
  outsideCode(text, (part) => {
    for (const m of part.matchAll(MATH_RE)) {
      const raw = m[1] ?? m[2] ?? ''
      if (!isCurrencyPair(raw, m[1] !== undefined) && TEX_COMMAND.test(raw)) found = true
    }
    return part
  })
  return found
}

/** Loose slide shape: every text field a slide can carry. */
export interface MathSlideLike {
  title?: string | null
  subtitle?: string | null
  body_md?: string | null
  notes?: string | null
  bullets?: string[] | null
  media?: { kind?: string; content?: string | null; caption?: string | null }[] | null
}

/** Strings of a slide that are rendered as prose (code media excluded). */
export function slideTexts(s: MathSlideLike): string[] {
  const out: (string | null | undefined)[] = [s.title, s.subtitle, s.body_md, s.notes]
  for (const b of s.bullets ?? []) out.push(b)
  for (const m of s.media ?? []) {
    if (m.kind !== 'code') out.push(m.content)
    out.push(m.caption)
  }
  return out.filter((x): x is string => typeof x === 'string')
}

/** Decide once per deck whether `$` means maths in it. */
export function deckUsesMath(slides: readonly MathSlideLike[] | null | undefined): boolean {
  return (slides ?? []).some((s) => slideTexts(s).some(hasTexMath))
}

/**
 * An inline span holding Markdown bold markers is two currency signs around
 * emphasis ("(**$** or **US$**)"), not a formula.
 */
function isCurrencyPair(tex: string, display: boolean): boolean {
  return !display && tex.includes('**')
}

/**
 * Undo Markdown escaping that authors carried into formulas: `\*` is an
 * escaped asterisk to Markdown but an undefined command to KaTeX.
 */
export function cleanTex(tex: string): string {
  return tex.replace(/\\\*/g, '*').trim()
}

/** Replace math spans with tokens; `spans[i]` holds token i's formula. */
export function tokenizeMath(src: string): { text: string; spans: MathSpan[] } {
  const spans: MathSpan[] = []
  if (!src.includes('$')) return { text: src, spans }
  const text = outsideCode(src, (part) =>
    part.replace(MATH_RE, (whole, disp: string | undefined, inl: string | undefined) => {
      const display = disp !== undefined
      const raw = disp ?? inl ?? ''
      if (isCurrencyPair(raw, display)) return whole
      spans.push({ tex: cleanTex(raw), display })
      return `${TOKEN_OPEN}${spans.length - 1}${TOKEN_CLOSE}`
    }),
  )
  return { text, spans }
}

/** Split plain text (a title) into literal strings and math spans, in order. */
export function splitMath(src: string): (string | MathSpan)[] {
  const { text, spans } = tokenizeMath(src)
  if (spans.length === 0) return [src]
  return text
    .split(/(\d+)/)
    .map((part, i) => (i % 2 === 1 ? spans[Number(part)] : part))
    .filter((p) => p !== '')
}
