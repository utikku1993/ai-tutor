// MathText — plain text (slide titles, subtitles) with inline LaTeX rendered
// when the deck is a maths deck; the text itself otherwise.
import { Fragment } from 'react'
import { splitMath } from '../../lib/math'
import { useMathEnabled } from './mathContext'
import { Tex } from './Tex'

export function MathText({ children }: { children: string | null | undefined }) {
  const enabled = useMathEnabled()
  if (!children) return null
  if (!enabled || !children.includes('$')) return <>{children}</>
  return (
    <>
      {splitMath(children).map((p, i) =>
        typeof p === 'string' ? <Fragment key={i}>{p}</Fragment> : <Tex key={i} tex={p.tex} />,
      )}
    </>
  )
}

export default MathText
