// SummarySlide — a recap slide. Uses a checklist treatment for the key points so
// it reads as "what you should now know".
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { SlideDTO } from '../../api/types'
import { SlideFrame } from './SlideFrame'
import { SlideMediaList } from './SlideMediaView'
import { Bullets } from './Bullets'
import Markdown from '../Markdown'
import { tokens } from '../../theme'
import { MathText } from '../math'

export interface SummarySlideProps {
  slide: SlideDTO
}

export function SummarySlide({ slide }: SummarySlideProps) {
  return (
    <SlideFrame eyebrow="Summary" accentColor={tokens.success} aria-label={slide.title}>
      <Typography variant="h4" component="h2" sx={{ fontWeight: 700, color: tokens.primary }}>
        <MathText>{slide.title}</MathText>
      </Typography>
      {slide.subtitle && (
        <Typography variant="subtitle1" sx={{ color: tokens.textMuted, mt: 0.25 }}>
          <MathText>{slide.subtitle}</MathText>
        </Typography>
      )}

      <Box
        aria-hidden
        sx={{ width: 56, height: 3, borderRadius: 2, bgcolor: tokens.accent, mt: 1.5, mb: 2 }}
      />

      {slide.body_md && (
        <Box data-testid="slide-body" sx={{ mb: 1 }}>
          <Markdown>{slide.body_md}</Markdown>
        </Box>
      )}

      {/* Key points rendered as a recap checklist. */}
      <Bullets items={slide.bullets} variant="check" />

      <SlideMediaList media={slide.media} />
    </SlideFrame>
  )
}

export default SummarySlide
