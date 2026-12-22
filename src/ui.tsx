// Small shared UI pieces: top bar, photo thumbnail with its credit, download panel.
import { useState, type ReactNode } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import LinearProgress from '@mui/material/LinearProgress'
import Link from '@mui/material/Link'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import DownloadIcon from '@mui/icons-material/DownloadForOffline'
import OfflinePinIcon from '@mui/icons-material/OfflinePin'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import Alert from '@mui/material/Alert'
import { tokens } from './theme'
import { contentUrl, type DeckRef, type Thumb } from './data'
import { deckFiles, downloadFiles, formatBytes, removeFiles, requestPersistence } from './offline'

export function TopBar({ title, back, right }: { title: ReactNode; back?: string; right?: ReactNode }) {
  return (
    <AppBar position="sticky" elevation={0} sx={{ bgcolor: tokens.primary }}>
      <Toolbar sx={{ gap: 1, minHeight: 56, px: { xs: 1, sm: 2 } }}>
        {back && (
          <IconButton component={RouterLink} to={back} color="inherit" aria-label="Back" edge="start">
            <ArrowBackIcon />
          </IconButton>
        )}
        <Typography variant="subtitle1" component="h1" noWrap sx={{ flex: 1, fontWeight: 700, pl: back ? 0 : 1 }}>
          {title}
        </Typography>
        {right}
      </Toolbar>
    </AppBar>
  )
}

export function Photo({ thumb, height = 132 }: { thumb: Thumb | null; height?: number }) {
  if (!thumb) {
    return <Box sx={{ height, background: `linear-gradient(135deg, ${tokens.primary}, ${tokens.primaryLight})` }} />
  }
  return (
    <Box
      component="img"
      src={contentUrl(thumb.src)}
      alt=""
      loading="lazy"
      sx={{ display: 'block', width: '100%', height, objectFit: 'cover', bgcolor: tokens.surfaceAlt }}
    />
  )
}

/** "Photo: Title by Creator, CC BY 2.0" with links, as the licence requires. */
export function PhotoCredit({ thumb }: { thumb: Thumb | null }) {
  const c = thumb?.credit
  if (!c || (!c.creator && !c.title)) return null
  return (
    <Typography variant="caption" component="p" sx={{ color: tokens.textMuted, fontSize: 11, lineHeight: 1.4 }}>
      Photo:{' '}
      {c.source_url ? (
        <Link href={c.source_url} target="_blank" rel="noopener noreferrer" color="inherit">
          {c.title || 'source'}
        </Link>
      ) : (
        c.title
      )}
      {c.creator && <> by {c.creator_url ? <Link href={c.creator_url} target="_blank" rel="noopener noreferrer" color="inherit">{c.creator}</Link> : c.creator}</>}
      {c.license && <>, {c.license_url ? <Link href={c.license_url} target="_blank" rel="noopener noreferrer" color="inherit">{c.license}</Link> : c.license}</>}
    </Typography>
  )
}

/** Download a set of decks for offline reading, with progress. */
export function DownloadPanel({
  decks,
  stored,
  onDone,
  label,
  extra = [],
}: {
  decks: DeckRef[]
  stored: Set<string>
  onDone: () => void
  label: string
  /** Other files to store alongside (thumbnails), so pages look right offline. */
  extra?: string[]
}) {
  const [busy, setBusy] = useState<{ done: number; total: number } | null>(null)
  const [failed, setFailed] = useState(0)
  const missing = decks.filter((d) => !stored.has(d.file))
  const bytes = missing.reduce((n, d) => n + d.bytes, 0)

  if (busy) {
    const pct = busy.total ? (busy.done / busy.total) * 100 : 100
    return (
      <Box sx={{ py: 1 }}>
        <Typography variant="body2" sx={{ mb: 0.75 }}>
          Downloading {busy.done} of {busy.total} files…
        </Typography>
        <LinearProgress variant="determinate" value={pct} />
      </Box>
    )
  }
  if (missing.length === 0) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1, color: tokens.success }}>
        <OfflinePinIcon fontSize="small" />
        <Typography variant="body2">All {decks.length} decks are available offline.</Typography>
      </Box>
    )
  }
  return (
    <Box sx={{ py: 1 }}>
      <Button
        variant="outlined"
        startIcon={<DownloadIcon />}
        onClick={async () => {
          await requestPersistence()
          setFailed(0)
          const n = await downloadFiles([...deckFiles(missing), ...extra], (done, total) => setBusy({ done, total }))
          setFailed(n)
          setBusy(null)
          onDone()
        }}
      >
        {label} ({missing.length} decks, about {formatBytes(bytes / 3)})
      </Button>
      {failed > 0 && (
        <Typography variant="body2" color="error" sx={{ mt: 1 }}>
          {failed} decks failed to download. Check your connection and try again.
        </Typography>
      )}
    </Box>
  )
}

/**
 * Free the space a specialisation's downloaded decks take. Reading progress is
 * kept, and any deck can still be opened again online (it re-downloads).
 * When every deck is finished, this shows as a prompt rather than a quiet link.
 */
export function RemovePanel({
  name,
  decks,
  stored,
  allFinished,
  onDone,
}: {
  name: string
  decks: DeckRef[]
  stored: Set<string>
  allFinished: boolean
  onDone: () => void
}) {
  const [busy, setBusy] = useState(false)
  const held = decks.filter((d) => stored.has(d.file))
  if (held.length === 0) return null
  const size = formatBytes(held.reduce((n, d) => n + d.bytes, 0))
  const remove = async () => {
    if (!window.confirm(`Remove the ${held.length} downloaded decks of "${name}" from this phone (${size})? Your progress is kept; you can download them again any time you are online.`)) return
    setBusy(true)
    await removeFiles(deckFiles(held))
    setBusy(false)
    onDone()
  }
  const button = (
    <Button color="error" variant={allFinished ? 'contained' : 'text'} startIcon={<DeleteOutlineIcon />} onClick={remove} disabled={busy}>
      {busy ? 'Removing…' : `Remove from phone (${size})`}
    </Button>
  )
  if (allFinished) {
    return (
      <Alert severity="success" icon={false} sx={{ my: 1, alignItems: 'center', '& .MuiAlert-message': { width: '100%' } }}>
        <Typography variant="body2" sx={{ mb: 1 }}>
          You have finished every deck here. Remove the downloaded copy to free space on your phone.
        </Typography>
        {button}
      </Alert>
    )
  }
  return <Box sx={{ pb: 1 }}>{button}</Box>
}
