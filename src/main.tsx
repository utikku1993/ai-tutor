import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { ThemeProvider, responsiveFontSizes } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import GlobalStyles from '@mui/material/GlobalStyles'
import { theme } from './theme'
import { CatalogProvider } from './catalog'
import App from './App'

// Same look as the laptop app; headings scale down on a phone screen.
const phoneTheme = responsiveFontSizes(theme, { factor: 2.6 })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={phoneTheme}>
      <CssBaseline />
      <GlobalStyles
        styles={{
          // Desktop-sized tables: tighter on a phone; wider ones scroll sideways.
          '@media (max-width: 600px)': {
            '.MuiTableCell-root': { padding: '6px 8px', fontSize: '0.8rem', lineHeight: 1.35 },
            'pre, pre code': { fontSize: '0.75rem !important' },
          },
          body: { overscrollBehaviorY: 'contain' },
        }}
      />
      <CatalogProvider>
        <HashRouter>
          <App />
        </HashRouter>
      </CatalogProvider>
    </ThemeProvider>
  </StrictMode>,
)

// Offline support. Only in the built app: the dev server must not be cached.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {})
  })
}
