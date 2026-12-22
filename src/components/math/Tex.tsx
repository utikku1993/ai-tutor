// Tex — one LaTeX formula rendered by KaTeX to static HTML.
//
// KaTeX output is generated from the formula text only (trust: false, so no
// \href / \url / raw HTML commands), which makes the innerHTML safe. A formula
// KaTeX cannot parse is shown in its source form (red) instead of crashing.
import { memo, useMemo } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import './tex.css'

export interface TexProps {
  tex: string
  display?: boolean
}

export const Tex = memo(function Tex({ tex, display = false }: TexProps) {
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        displayMode: display,
        output: 'html',
        throwOnError: false,
        strict: 'ignore',
        trust: false,
      }),
    [tex, display],
  )
  return (
    <span
      className={display ? 'tex tex-display' : 'tex'}
      data-testid="tex"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
})

export default Tex
