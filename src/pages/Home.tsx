import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import LinearProgress from '@mui/material/LinearProgress'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import { useCatalog } from '../catalog'
import { allDecks, imageFiles, locateDeck, specDecks } from '../data'
import { lastUnfinished, useProgress } from '../progress'
import { formatBytes, removeDecks, storageInfo, useCachedFiles } from '../offline'
import { DownloadPanel, Photo, PhotoCredit, TopBar } from '../ui'
import { tokens } from '../theme'

export default function Home() {
  const { catalog, error } = useCatalog()
  const progress = useProgress()
  const { files, refresh } = useCachedFiles()
  const [menu, setMenu] = useState<HTMLElement | null>(null)
  const [usage, setUsage] = useState<string>('')

  useEffect(() => {
    storageInfo().then(
      (s) => setUsage(`${formatBytes(s.usage)} stored${s.persisted ? ', protected from clean-up' : ''}`),
      () => setUsage(''),
    )
  }, [files])

  const right = (
    <>
      <IconButton color="inherit" aria-label="Menu" onClick={(e) => setMenu(e.currentTarget)}>
        <MoreVertIcon />
      </IconButton>
      <Menu anchorEl={menu} open={!!menu} onClose={() => setMenu(null)}>
        {usage && <MenuItem disabled>{usage}</MenuItem>}
        <MenuItem
          onClick={async () => {
            setMenu(null)
            if (window.confirm('Remove all downloaded decks from this phone? Reading progress is kept.')) {
              await removeDecks()
              refresh()
            }
          }}
        >
          Remove downloaded decks
        </MenuItem>
        {catalog && <MenuItem disabled>Content updated {new Date(catalog.generated).toLocaleDateString()}</MenuItem>}
      </Menu>
    </>
  )

  if (error) {
    return (
      <>
        <TopBar title="AI Tutor" right={right} />
        <Box sx={{ p: 2 }}>
          <Alert severity="error">{error} Connect to the internet once to load the decks.</Alert>
        </Box>
      </>
    )
  }
  if (!catalog) {
    return (
      <>
        <TopBar title="AI Tutor" />
        <Box sx={{ display: 'grid', placeItems: 'center', py: 8 }}>
          <CircularProgress aria-label="Loading" />
        </Box>
      </>
    )
  }

  const resumeId = lastUnfinished(progress)
  const resume = resumeId ? locateDeck(catalog, resumeId) : null
  const resumeP = resumeId ? progress[resumeId] : undefined

  return (
    <>
      <TopBar title="AI Tutor" right={right} />
      <Box sx={{ p: 2, maxWidth: 900, mx: 'auto', display: 'grid', gap: 2 }}>
        {resume && resumeP && (
          <Card sx={{ borderColor: tokens.primaryLight }}>
            <CardContent sx={{ pb: '16px !important' }}>
              <Typography variant="overline" sx={{ color: tokens.primaryLight, fontWeight: 700 }}>
                Continue reading
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
                {resume.deck.title}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {resume.spec.title} · slide {resumeP.pos + 1} of {resume.deck.slides}
              </Typography>
              <Button component={RouterLink} to={`/deck/${resume.deck.id}`} variant="contained" startIcon={<PlayArrowIcon />}>
                Resume
              </Button>
            </CardContent>
          </Card>
        )}

        <DownloadPanel decks={allDecks(catalog)} stored={files} onDone={refresh} label="Download everything for offline" extra={imageFiles(catalog.specs)} />

        {catalog.categories.map((category) => (
          <Box key={category} component="section" sx={{ display: 'grid', gap: 2 }}>
            <Typography variant="overline" component="h2" sx={{ fontWeight: 700, color: tokens.textMuted, letterSpacing: '0.12em', mt: 1, mb: -1 }}>
              {category}
            </Typography>
            {catalog.specs.filter((s) => s.category === category).map((spec) => {
              const decks = specDecks(spec)
              const done = decks.filter((d) => progress[d.id]?.done).length
              return (
                <Card key={spec.id} sx={{ overflow: 'hidden' }}>
                  <CardActionArea component={RouterLink} to={`/spec/${encodeURIComponent(spec.id)}`}>
                    <Photo thumb={spec.thumb} />
                    <CardContent sx={{ pb: 1 }}>
                      <Typography variant="h6" component="h2" sx={{ fontWeight: 700, lineHeight: 1.25, color: tokens.primary }}>
                        {spec.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {spec.courses.length} courses · {decks.length} decks · {done} finished
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={decks.length ? (done / decks.length) * 100 : 0}
                        sx={{ mt: 1, height: 5, borderRadius: 3 }}
                      />
                    </CardContent>
                  </CardActionArea>
                  <Box sx={{ px: 2, pb: 1.25 }}>
                    <PhotoCredit thumb={spec.thumb} />
                  </Box>
                </Card>
              )
            })}
          </Box>
        ))}
      </Box>
    </>
  )
}
