// ContentSlide — the workhorse slide: title + accent rule, markdown body, an
// optional bullet list, and any media attachments.
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { SlideDTO } from '../../api/types'
import { SlideFrame } from './SlideFrame'
import { SlideMediaList } from './SlideMediaView'
import { Bullets } from './Bullets'
import Markdown from '../Markdown'
import { tokens } from '../../theme'
import { MathText } from '../math'

export interface ContentSlideProps {
  slide: SlideDTO
}

export function ContentSlide({ slide }: ContentSlideProps) {
  return (
    <SlideFrame aria-label={slide.title}>
      <Box>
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
          <Box data-testid="slide-body">
            <Markdown>{slide.body_md}</Markdown>
          </Box>
        )}

        <Bullets items={slide.bullets} />

        <SlideMediaList media={slide.media} />
      </Box>
    </SlideFrame>
  )
}

export default ContentSlide
