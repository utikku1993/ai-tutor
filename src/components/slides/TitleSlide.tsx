// TitleSlide — opening slide: large centered subject/concept title, subtitle and
// a restrained accent rule.
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { SlideDTO } from '../../api/types'
import { SlideFrame } from './SlideFrame'
import { tokens } from '../../theme'
import { MathText } from '../math'

export interface TitleSlideProps {
  slide: SlideDTO
}

export function TitleSlide({ slide }: TitleSlideProps) {
  return (
    <SlideFrame align="center" aria-label={slide.title}>
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
        }}
      >
        <Typography
          variant="h2"
          component="h1"
          sx={{ fontWeight: 700, color: tokens.primary, letterSpacing: '-0.01em', lineHeight: 1.1 }}
        >
          <MathText>{slide.title}</MathText>
        </Typography>

        <Box
          aria-hidden
          sx={{ width: 88, height: 4, borderRadius: 2, bgcolor: tokens.accent }}
        />

        {slide.subtitle && (
          <Typography
            variant="h6"
            component="p"
            sx={{ fontWeight: 400, color: tokens.textMuted, maxWidth: 640 }}
          >
            <MathText>{slide.subtitle}</MathText>
          </Typography>
        )}
      </Box>
    </SlideFrame>
  )
}

export default TitleSlide
