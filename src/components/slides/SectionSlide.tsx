// SectionSlide — a section divider: filled blue surface with a large heading and
// an optional section number drawn from the slide index.
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { SlideDTO } from '../../api/types'
import { SlideFrame } from './SlideFrame'
import { tokens } from '../../theme'
import { MathText } from '../math'

export interface SectionSlideProps {
  slide: SlideDTO
}

export function SectionSlide({ slide }: SectionSlideProps) {
  return (
    <SlideFrame variant="accent" align="left" aria-label={slide.title}>
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 1.5,
        }}
      >
        <Typography
          component="div"
          sx={{
            fontSize: { xs: 48, md: 72 },
            fontWeight: 800,
            lineHeight: 1,
            color: tokens.accent,
          }}
        >
          {String(slide.idx + 1).padStart(2, '0')}
        </Typography>

        <Typography variant="h3" component="h2" sx={{ fontWeight: 700, color: '#FFFFFF' }}>
          <MathText>{slide.title}</MathText>
        </Typography>

        {slide.subtitle && (
          <Typography
            variant="h6"
            component="p"
            sx={{ fontWeight: 400, color: 'rgba(255,255,255,0.85)', maxWidth: 720 }}
          >
            <MathText>{slide.subtitle}</MathText>
          </Typography>
        )}
      </Box>
    </SlideFrame>
  )
}

export default SectionSlide
