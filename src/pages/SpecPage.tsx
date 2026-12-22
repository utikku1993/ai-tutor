import { Link as RouterLink, useParams } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import Alert from '@mui/material/Alert'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import OfflinePinIcon from '@mui/icons-material/OfflinePin'
import { useCatalog } from '../catalog'
import { imageFiles, specDecks } from '../data'
import { useProgress } from '../progress'
import { useCachedFiles } from '../offline'
import { DownloadPanel, Photo, PhotoCredit, RemovePanel, TopBar } from '../ui'
import { tokens } from '../theme'

export default function SpecPage() {
  const { specId = '' } = useParams()
  const { catalog } = useCatalog()
  const progress = useProgress()
  const { files, refresh } = useCachedFiles()
  const spec = catalog?.specs.find((s) => s.id === specId)

  if (!catalog) return <TopBar title="" back="/" />
  if (!spec) {
    return (
      <>
        <TopBar title="Not found" back="/" />
        <Alert severity="warning" sx={{ m: 2 }}>This specialisation is no longer in the catalogue.</Alert>
      </>
    )
  }

  let n = 0
  return (
    <>
      <TopBar title={spec.title} back="/" />
      <Photo thumb={spec.thumb} height={150} />
      <Box sx={{ p: 2, maxWidth: 900, mx: 'auto' }}>
        <PhotoCredit thumb={spec.thumb} />
        <Typography variant="h5" component="h2" sx={{ fontWeight: 700, color: tokens.primary, mt: 1 }}>
          {spec.title}
        </Typography>
        {spec.description && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {spec.description}
          </Typography>
        )}
        {(() => {
          const decks = specDecks(spec)
          const allFinished = decks.every((d) => progress[d.id]?.done)
          return (
            <>
              {!allFinished && (
                <DownloadPanel decks={decks} stored={files} onDone={refresh} label="Download this specialisation" extra={imageFiles([spec])} />
              )}
              <RemovePanel name={spec.title} decks={decks} stored={files} allFinished={allFinished} onDone={refresh} />
            </>
          )
        })()}

        {spec.courses.map((course) => (
          <Box key={course.id} sx={{ mt: 2.5 }}>
            <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 700, mb: 1, lineHeight: 1.3 }}>
              {course.title}
            </Typography>
            <Paper variant="outlined">
              <List disablePadding>
                {course.decks.map((deck) => {
                  n += 1
                  const p = progress[deck.id]
                  const status = p?.done
                    ? 'Finished'
                    : p
                      ? `Slide ${p.pos + 1} of ${deck.slides}`
                      : `${deck.slides} slides`
                  return (
                    <ListItemButton
                      key={deck.id}
                      component={RouterLink}
                      to={`/deck/${encodeURIComponent(deck.id)}`}
                      divider
                      sx={{ alignItems: 'flex-start', gap: 1.5 }}
                    >
                      <Typography sx={{ color: tokens.textMuted, fontWeight: 700, minWidth: 22, pt: '2px' }}>{n}</Typography>
                      <ListItemText
                        primary={deck.title}
                        secondary={status}
                        slotProps={{ primary: { sx: { fontWeight: 600, lineHeight: 1.35 } } }}
                      />
                      <Box sx={{ display: 'flex', gap: 0.5, pt: '2px' }}>
                        {files.has(deck.file) && <OfflinePinIcon fontSize="small" sx={{ color: tokens.textMuted }} titleAccess="Available offline" />}
                        {p?.done && <CheckCircleIcon fontSize="small" sx={{ color: tokens.success }} titleAccess="Finished" />}
                      </Box>
                    </ListItemButton>
                  )
                })}
              </List>
            </Paper>
          </Box>
        ))}
      </Box>
    </>
  )
}
