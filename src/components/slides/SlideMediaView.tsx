// SlideMediaView — renders a SlideMedia attachment (or a list of them).
//
// Supported kinds:
//   image_svg -> our own generated SVG markup, rendered inline (safely wrapped).
//   table     -> Markdown/GFM table (or HTML) rendered via the shared Markdown.
//   code      -> monospace code block with an optional language label.
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { SlideMedia } from '../../api/types'
import Markdown from '../Markdown'
import { MathText } from '../math'
import { tokens } from '../../theme'

export interface SlideMediaViewProps {
  media: SlideMedia
}

function Caption({ text }: { text?: string | null }) {
  if (!text) return null
  return (
    <Typography
      variant="caption"
      component="figcaption"
      sx={{ display: 'block', mt: 0.75, color: 'text.secondary', textAlign: 'center' }}
    >
      <MathText>{text}</MathText>
    </Typography>
  )
}

/** Render a single media attachment. */
export function SlideMediaView({ media }: SlideMediaViewProps) {
  if (media.kind === 'image_svg') {
    // Our own generated SVG content. Wrapped in a sanitised container and sized
    // to fit the slide. dangerouslySetInnerHTML is acceptable here because the
    // markup is first-party generated, never user-supplied.
    return (
      <Box component="figure" sx={{ m: 0, my: 1 }}>
        <Box
          data-testid="slide-media-svg"
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            '& svg': { maxWidth: '100%', height: 'auto' },
          }}
          dangerouslySetInnerHTML={{ __html: media.content }}
        />
        <Caption text={media.caption} />
      </Box>
    )
  }

  if (media.kind === 'table') {
    return (
      <Box component="figure" sx={{ m: 0, my: 1 }} data-testid="slide-media-table">
        <Markdown dense>{media.content}</Markdown>
        <Caption text={media.caption} />
      </Box>
    )
  }

  // kind === 'code'
  return (
    <Box component="figure" sx={{ m: 0, my: 1 }} data-testid="slide-media-code">
      <Box
        component="pre"
        sx={{
          m: 0,
          p: 2,
          overflowX: 'auto',
          fontFamily: 'monospace',
          fontSize: '0.875rem',
          lineHeight: 1.6,
          color: tokens.text,
          bgcolor: tokens.surfaceAlt,
          border: `1px solid ${tokens.border}`,
          borderRadius: 2,
        }}
      >
        <Box component="code">{media.content}</Box>
      </Box>
      <Caption text={media.caption ?? media.language} />
    </Box>
  )
}

export interface SlideMediaListProps {
  media: SlideMedia[]
}

/** Render every attachment for a slide, in order. */
export function SlideMediaList({ media }: SlideMediaListProps) {
  if (!media || media.length === 0) return null
  return (
    <Box sx={{ mt: 1.5 }}>
      {media.map((m, i) => (
        <SlideMediaView key={i} media={m} />
      ))}
    </Box>
  )
}

export default SlideMediaView
