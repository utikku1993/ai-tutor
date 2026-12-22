// Bullets — a themed bullet/keypoint list shared by content, example and
// summary slides. Each item supports inline markdown emphasis via Markdown.
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import CircleIcon from '@mui/icons-material/Circle'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import Markdown from '../Markdown'
import { tokens } from '../../theme'

export interface BulletsProps {
  items: string[]
  /** `bullet` = accent dots; `check` = recap checklist look (used by summary). */
  variant?: 'bullet' | 'check'
}

export function Bullets({ items, variant = 'bullet' }: BulletsProps) {
  if (!items || items.length === 0) return null
  const isCheck = variant === 'check'

  return (
    <Stack component="ul" spacing={1.25} sx={{ listStyle: 'none', m: 0, p: 0, mt: 1 }}>
      {items.map((item, i) => (
        <Box
          component="li"
          key={i}
          sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}
        >
          {isCheck ? (
            <CheckCircleIcon
              sx={{ fontSize: 20, mt: '2px', color: tokens.success, flexShrink: 0 }}
              aria-hidden
            />
          ) : (
            <CircleIcon
              sx={{ fontSize: 9, mt: '8px', color: tokens.accent, flexShrink: 0 }}
              aria-hidden
            />
          )}
          {/*
            Items are authored with inline markdown (bold, code, links) — 57% of
            bullets across the curriculum use it — so they must be rendered
            through Markdown, not printed raw. Markdown's own wrapper zeroes the
            bottom margin on its last child, so a single-paragraph bullet keeps
            the previous spacing.
          */}
          <Box sx={{ minWidth: 0, '& p': { lineHeight: 1.6 } }}>
            <Markdown>{item}</Markdown>
          </Box>
        </Box>
      ))}
    </Stack>
  )
}

export default Bullets
