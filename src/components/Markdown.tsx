import { useMemo } from 'react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import type { Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeSanitize from 'rehype-sanitize'
import Typography from '@mui/material/Typography'
import Link from '@mui/material/Link'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Paper from '@mui/material/Paper'
import { tokens } from '../theme'
import { tokenizeMath } from '../lib/math'
import { Tex, useMathEnabled } from './math'
import rehypeMathTokens from './math/rehypeMathTokens'

export interface MarkdownProps {
  children: string
  dense?: boolean
}

/**
 * Safe markdown renderer.
 *
 * Uses react-markdown with GFM support (tables, strikethrough, task lists) and
 * rehype-sanitize to strip any unsafe HTML (e.g. <script>) to prevent XSS.
 * Markdown elements are mapped onto MUI components so output matches the app theme.
 *
 * In a maths deck (MathContext true) `$…$` / `$$…$$` spans are LaTeX: they are
 * tokenised before parsing and rendered with KaTeX (see lib/math.ts). Everywhere
 * else `$` is plain text, so currency is never mistaken for maths.
 */
export default function Markdown({ children, dense = false }: MarkdownProps) {
  // Vertical spacing between block elements; tighter when `dense`.
  const blockGap = dense ? 0.75 : 1.5
  const mb = { mb: blockGap }

  const mathEnabled = useMathEnabled()
  const { text, spans } = useMemo(
    () => (mathEnabled ? tokenizeMath(children) : { text: children, spans: [] }),
    [mathEnabled, children],
  )

  const components: Components = {
    span: ({ children: c, node: _node, ...rest }) => {
      const idx = (rest as Record<string, unknown>)['data-math']
      if (idx !== undefined) {
        const span = spans[Number(idx)]
        if (span) return <Tex tex={span.tex} display={span.display} />
      }
      return <span {...(rest as ComponentPropsWithoutRef<'span'>)}>{c as ReactNode}</span>
    },
    h1: ({ children: c }) => (
      <Typography variant="h4" component="h1" gutterBottom={!dense} sx={mb}>
        {c as ReactNode}
      </Typography>
    ),
    h2: ({ children: c }) => (
      <Typography variant="h5" component="h2" gutterBottom={!dense} sx={mb}>
        {c as ReactNode}
      </Typography>
    ),
    h3: ({ children: c }) => (
      <Typography variant="h6" component="h3" gutterBottom={!dense} sx={mb}>
        {c as ReactNode}
      </Typography>
    ),
    h4: ({ children: c }) => (
      <Typography variant="subtitle1" component="h4" sx={{ fontWeight: 700, ...mb }}>
        {c as ReactNode}
      </Typography>
    ),
    h5: ({ children: c }) => (
      <Typography variant="subtitle2" component="h5" sx={{ fontWeight: 700, ...mb }}>
        {c as ReactNode}
      </Typography>
    ),
    h6: ({ children: c }) => (
      <Typography
        variant="subtitle2"
        component="h6"
        sx={{ fontWeight: 700, color: 'text.secondary', ...mb }}
      >
        {c as ReactNode}
      </Typography>
    ),
    p: ({ children: c }) => (
      <Typography
        variant={dense ? 'body2' : 'body1'}
        component="p"
        sx={{ ...mb, lineHeight: dense ? 1.5 : 1.7 }}
      >
        {c as ReactNode}
      </Typography>
    ),
    a: ({ children: c, href }) => (
      <Link
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        underline="hover"
      >
        {c as ReactNode}
      </Link>
    ),
    ul: ({ children: c }) => (
      <Box
        component="ul"
        sx={{ pl: 3, my: 0, mb: blockGap, '& li': { mb: dense ? 0.25 : 0.5 } }}
      >
        {c as ReactNode}
      </Box>
    ),
    ol: ({ children: c }) => (
      <Box
        component="ol"
        sx={{ pl: 3, my: 0, mb: blockGap, '& li': { mb: dense ? 0.25 : 0.5 } }}
      >
        {c as ReactNode}
      </Box>
    ),
    li: ({ children: c }) => (
      <Typography
        component="li"
        variant={dense ? 'body2' : 'body1'}
        sx={{ lineHeight: dense ? 1.5 : 1.7 }}
      >
        {c as ReactNode}
      </Typography>
    ),
    blockquote: ({ children: c }) => (
      <Box
        component="blockquote"
        sx={{
          my: blockGap,
          mx: 0,
          pl: 2,
          py: 0.5,
          borderLeft: `4px solid ${tokens.primaryLight}`,
          color: 'text.secondary',
          bgcolor: tokens.surfaceAlt,
          borderRadius: 1,
          '& > :last-child': { mb: 0 },
        }}
      >
        {c as ReactNode}
      </Box>
    ),
    code: ({ children: c, className, ...rest }) => {
      const isBlock = (className ?? '').includes('language-')
      if (isBlock) {
        // Rendered inside a <pre>; keep it transparent so <pre> owns the styling.
        return (
          <Box
            component="code"
            className={className}
            sx={{ fontFamily: 'monospace', fontSize: '0.875em', whiteSpace: 'pre' }}
            {...(rest as ComponentPropsWithoutRef<'code'>)}
          >
            {c as ReactNode}
          </Box>
        )
      }
      return (
        <Box
          component="code"
          sx={{
            fontFamily: 'monospace',
            fontSize: '0.875em',
            px: 0.5,
            py: 0.125,
            bgcolor: tokens.surfaceAlt,
            border: `1px solid ${tokens.border}`,
            borderRadius: 1,
          }}
          {...(rest as ComponentPropsWithoutRef<'code'>)}
        >
          {c as ReactNode}
        </Box>
      )
    },
    pre: ({ children: c }) => (
      <Box
        component="pre"
        sx={{
          my: blockGap,
          p: dense ? 1.25 : 2,
          overflowX: 'auto',
          fontFamily: 'monospace',
          fontSize: '0.875rem',
          lineHeight: 1.6,
          bgcolor: tokens.surfaceAlt,
          border: `1px solid ${tokens.border}`,
          borderRadius: 2,
          '& code': { bgcolor: 'transparent', border: 0, p: 0 },
        }}
      >
        {c as ReactNode}
      </Box>
    ),
    hr: () => <Divider sx={{ my: blockGap }} />,
    table: ({ children: c }) => (
      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{ my: blockGap, width: 'auto' }}
      >
        <Table size={dense ? 'small' : 'medium'}>{c as ReactNode}</Table>
      </TableContainer>
    ),
    thead: ({ children: c }) => <TableHead>{c as ReactNode}</TableHead>,
    tbody: ({ children: c }) => <TableBody>{c as ReactNode}</TableBody>,
    tr: ({ children: c }) => <TableRow>{c as ReactNode}</TableRow>,
    th: ({ children: c, style }) => (
      <TableCell
        component="th"
        sx={{ fontWeight: 700, bgcolor: tokens.surfaceAlt }}
        align={(style?.textAlign as 'left' | 'right' | 'center') ?? 'left'}
      >
        {c as ReactNode}
      </TableCell>
    ),
    td: ({ children: c, style }) => (
      <TableCell align={(style?.textAlign as 'left' | 'right' | 'center') ?? 'left'}>
        {c as ReactNode}
      </TableCell>
    ),
  }

  return (
    <Box sx={{ '& > :last-child': { mb: 0 } }}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={spans.length ? [rehypeSanitize, rehypeMathTokens] : [rehypeSanitize]}
        components={components}
      >
        {text}
      </ReactMarkdown>
    </Box>
  )
}
