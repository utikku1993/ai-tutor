// SlideNotes — the slide's `notes` (the elaboration that sits behind a slide:
// the reasoning, the caveats, the source trail) shown as a collapsible panel
// under the slide surface.
//
// Presentational apart from one per-viewer convenience: whether the panel is
// open is remembered in localStorage, so a learner who prefers slides-only keeps
// that choice across slides and sessions. Storage can be unavailable (private
// mode, blocked site data), so every access is guarded and the panel falls back
// to open.
import { useCallback, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Collapse from '@mui/material/Collapse'
import Typography from '@mui/material/Typography'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import NotesOutlinedIcon from '@mui/icons-material/NotesOutlined'
import Markdown from '../Markdown'
import { tokens } from '../../theme'

export const NOTES_OPEN_STORAGE_KEY = 'aitutor.slideNotesOpen'

function readOpen(): boolean {
  try {
    return window.localStorage.getItem(NOTES_OPEN_STORAGE_KEY) !== 'false'
  } catch {
    return true
  }
}

function writeOpen(open: boolean): void {
  try {
    window.localStorage.setItem(NOTES_OPEN_STORAGE_KEY, String(open))
  } catch {
    // Preference is a convenience only; ignore storage failures.
  }
}

export interface SlideNotesProps {
  notes: string | null | undefined
}

export function SlideNotes({ notes }: SlideNotesProps) {
  const [open, setOpen] = useState(readOpen)
  const toggle = useCallback(() => {
    setOpen((prev) => {
      writeOpen(!prev)
      return !prev
    })
  }, [])

  if (!notes || !notes.trim()) return null

  return (
    <Box
      data-testid="slide-notes"
      sx={{
        mt: 2,
        borderRadius: 2,
        border: `1px solid ${tokens.border}`,
        bgcolor: tokens.surface,
      }}
    >
      <Button
        onClick={toggle}
        aria-expanded={open}
        startIcon={<NotesOutlinedIcon />}
        endIcon={
          <ExpandMoreIcon
            sx={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }}
          />
        }
        sx={{ width: '100%', justifyContent: 'flex-start', px: 2, py: 1, color: tokens.primary }}
      >
        <Typography component="span" sx={{ fontWeight: 700, fontSize: 14, flex: 1, textAlign: 'left' }}>
          {open ? 'Hide notes' : 'Show notes'}
        </Typography>
      </Button>
      <Collapse in={open} unmountOnExit>
        <Box sx={{ px: 3, pb: 2, pt: 0.5, color: tokens.text }}>
          <Markdown dense>{notes}</Markdown>
        </Box>
      </Collapse>
    </Box>
  )
}

export default SlideNotes
