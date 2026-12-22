// PhoneStage — the phone's full-screen view (phone-only; adapted from the laptop
// app's FullscreenStage, which lays slides out for a 16:9 monitor).
//
// Only the slide: it is laid out at a design width chosen for a phone held sideways
// and at the screen's own aspect ratio, then scaled so the whole slide fits — no
// scrolling, ever. A narrower layout means bigger text after scaling.
// The controls (counter, progress, exit, previous/next) float over the slide and
// fade out after a short pause; any mouse movement, touch or key brings them back.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import LinearProgress from '@mui/material/LinearProgress'
import Typography from '@mui/material/Typography'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit'
import type { SlideDTO } from '../api/types'
import { SlideView } from './slides/SlideView'
import { SlideFitContext } from './slides/SlideFit'

/** Width the slide is laid out at before scaling (the laptop uses 1280). */
const DESIGN_WIDTH = 940
/** Breathing room around the slide, in screen px. */
const MARGIN = 10
/** Controls hide after this long without pointer or key activity. */
const HIDE_AFTER_MS = 2200

export interface PhoneStageProps {
  slide: SlideDTO
  index: number
  total: number
  onPrev: () => void
  onNext: () => void
  onExit: () => void
}

export function PhoneStage({ slide, index, total, onPrev, onNext, onExit }: PhoneStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const slideRef = useRef<HTMLDivElement | null>(null)
  const [scale, setScale] = useState(1)
  // The slide's minimum height matches the screen's shape, so a short slide fills it.
  const [minHeight, setMinHeight] = useState(Math.round((DESIGN_WIDTH * 9) / 16))
  const [showControls, setShowControls] = useState(true)
  const hideTimer = useRef<number | undefined>(undefined)

  // Scale = the largest factor at which the slide's full width AND height fit.
  useLayoutEffect(() => {
    const stage = stageRef.current
    const content = slideRef.current
    if (!stage || !content) return
    const fit = () => {
      const w = stage.clientWidth - 2 * MARGIN
      const h = stage.clientHeight - 2 * MARGIN
      if (w <= 0 || h <= 0) return
      const mh = Math.round((DESIGN_WIDTH * h) / w)
      setMinHeight(mh)
      const natH = Math.max(content.offsetHeight, mh)
      setScale(Math.min(w / DESIGN_WIDTH, h / natH))
    }
    fit()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(fit)
    ro.observe(stage)
    ro.observe(content)
    return () => ro.disconnect()
  }, [slide.id])

  // Auto-hiding controls (and cursor).
  useEffect(() => {
    const wake = () => {
      setShowControls(true)
      window.clearTimeout(hideTimer.current)
      hideTimer.current = window.setTimeout(() => setShowControls(false), HIDE_AFTER_MS)
    }
    wake()
    const events = ['mousemove', 'pointerdown', 'touchstart', 'keydown'] as const
    for (const ev of events) window.addEventListener(ev, wake, { passive: true })
    return () => {
      window.clearTimeout(hideTimer.current)
      for (const ev of events) window.removeEventListener(ev, wake)
    }
  }, [])

  const fade = {
    opacity: showControls ? 1 : 0,
    pointerEvents: showControls ? 'auto' : 'none',
    transition: 'opacity 250ms ease',
  } as const
  const navBtn = {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    width: 44,
    height: 44,
    bgcolor: 'rgba(16,37,67,0.55)',
    color: '#fff',
    '&:hover': { bgcolor: 'rgba(16,37,67,0.8)' },
    '&.Mui-disabled': { color: 'rgba(255,255,255,0.3)', bgcolor: 'rgba(16,37,67,0.25)' },
    ...fade,
  } as const

  return (
    <Box
      ref={stageRef}
      data-testid="fullscreen-stage"
      sx={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        bgcolor: '#0E1B2E',
        cursor: showControls ? 'default' : 'none',
      }}
    >
      {/* The slide, centred and scaled to fit. */}
      <Box
        sx={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: DESIGN_WIDTH,
          transform: `translate(-50%, -50%) scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        <Box ref={slideRef}>
          <SlideFitContext.Provider value={minHeight}>
            <SlideView slide={slide} />
          </SlideFitContext.Provider>
        </Box>
      </Box>

      {/* Top bar: counter, progress, exit. */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          px: 2,
          pt: 1,
          pb: 3,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          background: 'linear-gradient(rgba(14,27,46,0.85), rgba(14,27,46,0))',
          color: '#fff',
          ...fade,
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
          Slide {index + 1} of {total}
        </Typography>
        <LinearProgress
          variant="determinate"
          value={((index + 1) / total) * 100}
          aria-label="Slideshow progress"
          sx={{ flex: 1, height: 4, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.2)' }}
        />
        <Button
          onClick={onExit}
          size="small"
          startIcon={<FullscreenExitIcon />}
          sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.5)' }}
          variant="outlined"
          title="Exit full screen"
          aria-label="Exit full screen"
        >
          Exit
        </Button>
      </Box>

      {/* Side arrows. */}
      <IconButton aria-label="Previous slide" onClick={onPrev} disabled={index === 0} sx={{ ...navBtn, left: 8 }}>
        <ChevronLeftIcon fontSize="large" />
      </IconButton>
      <IconButton aria-label="Next slide" onClick={onNext} disabled={index >= total - 1} sx={{ ...navBtn, right: 8 }}>
        <ChevronRightIcon fontSize="large" />
      </IconButton>
    </Box>
  )
}

export default PhoneStage
