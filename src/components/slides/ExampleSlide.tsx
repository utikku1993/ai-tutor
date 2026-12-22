// ExampleSlide — a worked example. Same anatomy as a content slide but visually
// marked: an "Example" eyebrow and an accent left-border calling out the worked
// solution.
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { SlideDTO } from '../../api/types'
import { SlideFrame } from './SlideFrame'
import { SlideMediaList } from './SlideMediaView'
import { Bullets } from './Bullets'
import Markdown from '../Markdown'
import { tokens } from '../../theme'
import { MathText } from '../math'

export interface ExampleSlideProps {
  slide: SlideDTO
}

export function ExampleSlide({ slide }: ExampleSlideProps) {
  return (
    <SlideFrame eyebrow="Example" accentColor={tokens.accent} aria-label={slide.title}>
      <Typography variant="h4" component="h2" sx={{ fontWeight: 700, color: tokens.primary }}>
        <MathText>{slide.title}</MathText>
      </Typography>
      {slide.subtitle && (
        <Typography variant="subtitle1" sx={{ color: tokens.textMuted, mt: 0.25 }}>
          <MathText>{slide.subtitle}</MathText>
        </Typography>
      )}

      <Box
        sx={{
          mt: 2,
          pl: 2.5,
          py: 0.5,
          borderLeft: `4px solid ${tokens.accent}`,
          bgcolor: tokens.surfaceAlt,
          borderRadius: 1,
        }}
      >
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

export default ExampleSlide
