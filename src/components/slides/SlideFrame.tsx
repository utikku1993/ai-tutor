// SlideFrame — the shared 16:9 slide surface used by every slide type.
//
// Presentational only: a white card with generous padding, an optional accent
// eyebrow, a thin accent rule, and a consistent header/footer band so all slide
// types share one confident "English blue & white" look.
import type { ReactNode } from 'react'
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { tokens } from '../../theme'
import { useSlideFit } from './SlideFit'

export interface SlideFrameProps {
  /** Small uppercase label shown above the content (e.g. "Example", "Summary"). */
  eyebrow?: ReactNode
  /** Horizontal alignment of the eyebrow/content band. */
  align?: 'left' | 'center'
  /**
   * Surface treatment.
   * - `surface` (default): white card with a deep-blue accent rule.
   * - `accent`: filled blue card used by section dividers (white text).
   */
  variant?: 'surface' | 'accent'
  /** Override the accent colour of the eyebrow/rule (defaults to the blue primary). */
  accentColor?: string
  /** Optional content rendered in the footer band (kept subtle). */
  footer?: ReactNode
  children: ReactNode
  'aria-label'?: string
}

/**
 * Common slide chrome. Maintains a ~16:9 surface (via aspect-ratio with a
 * sensible min-height fallback) and a vertical flex layout so headers, content
 * and footers line up identically across every slide type.
 */
export function SlideFrame({
  eyebrow,
  align = 'left',
  variant = 'surface',
  accentColor,
  footer,
  children,
  'aria-label': ariaLabel,
}: SlideFrameProps) {
  const isAccent = variant === 'accent'
  // Fit mode (full screen): natural height, at least 16:9, never scrolls inside.
  const fit = useSlideFit()
  const accent = accentColor ?? (isAccent ? tokens.accent : tokens.primary)

  return (
    <Card
      role="group"
      aria-label={ariaLabel}
      sx={{
        position: 'relative',
        width: '100%',
        ...(fit != null
          ? { minHeight: fit }
          : { aspectRatio: '16 / 9', minHeight: { xs: 320, sm: 380, md: 440 } }),
        borderRadius: 3,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: isAccent ? tokens.primary : tokens.surface,
        color: isAccent ? '#FFFFFF' : tokens.text,
        boxShadow: '0 10px 30px rgba(16,37,67,0.12), 0 2px 6px rgba(16,37,67,0.08)',
        border: `1px solid ${isAccent ? tokens.primaryDark : tokens.border}`,
      }}
    >
      {/* Top accent rule — a confident, restrained brand cue. */}
      <Box
        aria-hidden
        sx={{
          height: 6,
          flexShrink: 0,
          background: isAccent
            ? tokens.accent
            : `linear-gradient(90deg, ${tokens.primary}, ${tokens.primaryLight})`,
        }}
      />

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          px: { xs: 3, sm: 5, md: 6 },
          py: { xs: 3, sm: 4 },
          textAlign: align,
          alignItems: align === 'center' ? 'center' : 'stretch',
          justifyContent: align === 'center' ? 'center' : 'flex-start',
        }}
      >
        {eyebrow != null && eyebrow !== '' && (
          <Typography
            component="div"
            sx={{
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: isAccent ? 'rgba(255,255,255,0.85)' : accent,
              mb: 1.5,
            }}
          >
            {eyebrow}
          </Typography>
        )}

        <Box sx={{ flex: 1, minHeight: 0, width: '100%', overflow: fit != null ? 'visible' : 'auto' }}>{children}</Box>
      </Box>

      {footer != null && footer !== '' && (
        <Box
          sx={{
            flexShrink: 0,
            px: { xs: 3, sm: 5, md: 6 },
            py: 1.5,
            borderTop: `1px solid ${isAccent ? 'rgba(255,255,255,0.18)' : tokens.border}`,
            color: isAccent ? 'rgba(255,255,255,0.8)' : tokens.textMuted,
            fontSize: 12,
          }}
        >
          {footer}
        </Box>
      )}
    </Card>
  )
}

export default SlideFrame
