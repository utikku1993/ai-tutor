// Player — one deck, one slide at a time. Swipe, tap the arrows or use the
// keyboard to move; the slide grows to its natural height and the page scrolls,
// so dense desktop slides stay readable on a phone. Notes sit under the slide.
// The full-screen button shows the slide alone, scaled to fit, and turns the
// phone to landscape (Android; elsewhere it just goes full screen).
import { useCallback, useEffect, useMemo, useRef, useState, type TouchEvent } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import LinearProgress from '@mui/material/LinearProgress'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import IconButton from '@mui/material/IconButton'
import FullscreenIcon from '@mui/icons-material/Fullscreen'
import { useCatalog } from '../catalog'
import { fetchDeck, locateDeck, type Deck } from '../data'
import { getProgress, recordSlide } from '../progress'
import { SlideView } from '../components/slides/SlideView'
import { SlideNotes } from '../components/slides/SlideNotes'
import { SlideFitContext } from '../components/slides/SlideFit'
import { PhoneStage } from '../components/PhoneStage'
import { MathProvider } from '../components/math'
import { deckUsesMath } from '../lib/math'
import type { SlideDTO } from '../api/types'
import { TopBar } from '../ui'
import { tokens } from '../theme'

const TOP = 56
const BOTTOM = 64

/** True if the touch began inside something that scrolls sideways (a wide table or formula). */
function inHorizontalScroller(el: EventTarget | null): boolean {
  let n = el as HTMLElement | null
  while (n && n !== document.body) {
    if (n.scrollWidth > n.clientWidth + 2) {
      const ox = getComputedStyle(n).overflowX
      if (ox === 'auto' || ox === 'scroll') return true
    }
    n = n.parentElement
  }
  return false
}

type LockableOrientation = ScreenOrientation & {
  lock?: (o: string) => Promise<void>
}

/** Full screen on one element, landscape while it lasts (where the browser allows a lock). */
export function useLandscapeFullscreen<T extends HTMLElement>() {
  const ref = useRef<T | null>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const sync = () => {
      const now = !!ref.current && document.fullscreenElement === ref.current
      setOn(now)
      if (!now) {
        try {
          screen.orientation?.unlock?.()
        } catch {
          /* not supported */
        }
      }
    }
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  const enter = useCallback(async () => {
    const el = ref.current
    if (!el?.requestFullscreen) return
    try {
      await el.requestFullscreen({ navigationUI: 'hide' })
    } catch {
      return
    }
    // Only allowed in full screen; Android Chrome honours it, other browsers reject quietly.
    await (screen.orientation as LockableOrientation | undefined)?.lock?.('landscape').catch(() => {})
  }, [])
  const exit = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen()
  }, [])
  const supported = typeof document !== 'undefined' && !!document.fullscreenEnabled
  return { ref, on, enter, exit, supported }
}

export default function Player() {
  const { deckId = '' } = useParams()
  const navigate = useNavigate()
  const { catalog, error: catalogError } = useCatalog()
  const loc = useMemo(() => (catalog ? locateDeck(catalog, deckId) : null), [catalog, deckId])
  const [deck, setDeck] = useState<Deck | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [idx, setIdx] = useState(0)
  const [vh, setVh] = useState(() => window.innerHeight)
  const touch = useRef<{
    x: number
    y: number
    t: number
    skip: boolean
  } | null>(null)
  const fs = useLandscapeFullscreen<HTMLDivElement>()
  const { on: fsOn, enter: fsEnter, exit: fsExit } = fs

  useEffect(() => {
    const onResize = () => setVh(window.innerHeight)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Load the deck and resume where it was left (from the start if finished).
  useEffect(() => {
    if (!loc) return
    let live = true
    setDeck(null)
    setError(null)
    fetchDeck(loc.deck).then(
      (d) => {
        if (!live) return
        const p = getProgress(d.id)
        const start = p && !p.done ? Math.min(p.pos, d.slides.length - 1) : 0
        setIdx(start)
        setDeck(d)
      },
      (e: Error) => live && setError(e.message),
    )
    return () => {
      live = false
    }
  }, [loc])

  const total = deck?.slides.length ?? 0
  const go = useCallback((delta: number) => setIdx((i) => Math.max(0, Math.min(total - 1, i + delta))), [total])

  useEffect(() => {
    if (!deck) return
    recordSlide(deck.id, idx, deck.slides.length)
    if (!document.fullscreenElement) window.scrollTo({ top: 0 })
  }, [deck, idx])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'f' || e.key === 'F') {
        if (fsOn) fsExit()
        else void fsEnter()
        return
      }
      if (e.key === 'ArrowRight' || e.key === 'PageDown') go(1)
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(-1)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, fsOn, fsEnter, fsExit])

  const usesMath = useMemo(() => deckUsesMath(deck?.slides), [deck])

  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0]
    touch.current = {
      x: t.clientX,
      y: t.clientY,
      t: Date.now(),
      skip: e.touches.length > 1 || inHorizontalScroller(e.target),
    }
  }
  const onTouchEnd = (e: TouchEvent) => {
    const s = touch.current
    touch.current = null
    if (!s || s.skip) return
    const t = e.changedTouches[0]
    const dx = t.clientX - s.x
    const dy = t.clientY - s.y
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - s.t < 800) go(dx < 0 ? 1 : -1)
  }

  const back = loc ? `/spec/${encodeURIComponent(loc.spec.id)}` : '/'

  if (catalogError || error || (catalog && !loc)) {
    return (
      <>
        <TopBar title="Deck" back={back} />
        <Alert severity="warning" sx={{ m: 2 }}>
          {error ?? catalogError ?? 'This deck is no longer in the catalogue.'}
        </Alert>
      </>
    )
  }
  if (!deck || !loc) {
    return (
      <>
        <TopBar title={loc?.deck.title ?? ''} back={back} />
        <Box sx={{ display: 'grid', placeItems: 'center', py: 8 }}>
          <CircularProgress aria-label="Loading deck" />
        </Box>
      </>
    )
  }

  const slide = deck.slides[idx] as SlideDTO
  const isLast = idx === total - 1
  const fit = Math.max(320, vh - TOP - BOTTOM - 24)

  return (
    <MathProvider value={usesMath}>
      <Box ref={fs.ref} onTouchStart={fs.on ? onTouchStart : undefined} onTouchEnd={fs.on ? onTouchEnd : undefined}>
        {fs.on ? (
          <PhoneStage
            slide={slide}
            index={idx}
            total={total}
            onPrev={() => go(-1)}
            onNext={() => go(1)}
            onExit={fs.exit}
          />
        ) : (
          <>
            <TopBar
              title={deck.title}
              back={back}
              right={
                <>
                  <Typography variant="body2" sx={{ whiteSpace: 'nowrap', opacity: 0.9 }} aria-live="polite">
                    {idx + 1} / {total}
                  </Typography>
                  {fs.supported && (
                    <IconButton
                      color="inherit"
                      edge="end"
                      aria-label="Full screen (landscape)"
                      onClick={() => void fs.enter()}
                    >
                      <FullscreenIcon />
                    </IconButton>
                  )}
                </>
              }
            />
            <LinearProgress
              variant="determinate"
              value={((idx + 1) / total) * 100}
              sx={{
                position: 'sticky',
                top: TOP,
                zIndex: 1,
                height: 3,
                bgcolor: tokens.surfaceAlt,
              }}
            />
            <Box
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
              sx={{
                px: { xs: 1, sm: 2 },
                pt: 1.5,
                pb: `${BOTTOM + 16}px`,
                maxWidth: 1100,
                mx: 'auto',
              }}
            >
              <SlideFitContext.Provider value={fit}>
                <SlideView key={slide.id} slide={slide} />
              </SlideFitContext.Provider>
              <SlideNotes notes={slide.notes} />
              {isLast && (
                <Box
                  sx={{
                    mt: 2,
                    p: 2,
                    borderRadius: 2,
                    bgcolor: tokens.surfaceAlt,
                    textAlign: 'center',
                  }}
                >
                  <Typography sx={{ fontWeight: 700, color: tokens.success, mb: 1 }}>Deck finished ✓</Typography>
                  {loc.next ? (
                    <Button variant="contained" onClick={() => navigate(`/deck/${encodeURIComponent(loc.next!.id)}`)}>
                      Next: {loc.next.title}
                    </Button>
                  ) : (
                    <Button component={RouterLink} to={back} variant="contained">
                      Back to {loc.spec.title}
                    </Button>
                  )}
                </Box>
              )}
            </Box>
            <Box
              component="nav"
              aria-label="Slide navigation"
              sx={{
                position: 'fixed',
                left: 0,
                right: 0,
                bottom: 0,
                height: BOTTOM,
                pb: 'env(safe-area-inset-bottom)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
                px: 1.5,
                bgcolor: 'rgba(255,255,255,0.96)',
                borderTop: `1px solid ${tokens.border}`,
                backdropFilter: 'blur(6px)',
                zIndex: 2,
              }}
            >
              <Button size="large" startIcon={<ChevronLeftIcon />} onClick={() => go(-1)} disabled={idx === 0}>
                Back
              </Button>
              <Typography variant="caption" color="text.secondary" noWrap sx={{ flex: 1, textAlign: 'center' }}>
                {loc.course.title}
              </Typography>
              <Button
                size="large"
                variant="contained"
                endIcon={<ChevronRightIcon />}
                onClick={() => go(1)}
                disabled={isLast}
              >
                Next
              </Button>
            </Box>
          </>
        )}
      </Box>
    </MathProvider>
  )
}
