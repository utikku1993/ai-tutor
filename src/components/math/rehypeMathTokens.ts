// rehypeMathTokens — after sanitising, turn the math tokens left in text nodes
// by tokenizeMath() into <span data-math="i"> placeholders that the Markdown
// component renders with <Tex/>. Runs AFTER rehype-sanitize, so it only ever
// adds these spans; the formulas themselves never pass through raw HTML.
import { TOKEN_RE } from '../../lib/math'

interface HNode {
  type: string
  value?: string
  tagName?: string
  properties?: Record<string, unknown>
  children?: HNode[]
}

function splitText(value: string): HNode[] | null {
  // Plain substring check: a global regex's .test() would leave lastIndex set,
  // and matchAll() copies lastIndex, silently skipping the first token.
  if (!value.includes('\uE010')) return null
  const out: HNode[] = []
  let last = 0
  for (const m of value.matchAll(TOKEN_RE)) {
    const at = m.index ?? 0
    if (at > last) out.push({ type: 'text', value: value.slice(last, at) })
    out.push({ type: 'element', tagName: 'span', properties: { dataMath: m[1] }, children: [] })
    last = at + m[0].length
  }
  if (last < value.length) out.push({ type: 'text', value: value.slice(last) })
  return out
}

function walk(node: HNode) {
  if (!node.children) return
  const next: HNode[] = []
  for (const child of node.children) {
    if (child.type === 'text' && typeof child.value === 'string') {
      const parts = splitText(child.value)
      if (parts) {
        next.push(...parts)
        continue
      }
    } else if (child.type === 'element' && (child.tagName === 'code' || child.tagName === 'pre')) {
      next.push(child)
      continue
    }
    walk(child)
    next.push(child)
  }
  node.children = next
}

export default function rehypeMathTokens() {
  return (tree: HNode) => walk(tree)
}
