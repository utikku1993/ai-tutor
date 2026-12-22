// English Blue & White theme. Mirrors shared/theme.json (single source of design tokens).
import { createTheme } from '@mui/material/styles'

export const tokens = {
  primary: '#1A3C6E',
  primaryLight: '#2E6BB8',
  primaryDark: '#102543',
  secondary: '#2E6BB8',
  accent: '#C8A04B',
  background: '#F7F9FC',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF3FA',
  text: '#14213D',
  textMuted: '#5B6B86',
  border: '#D6DEEA',
  success: '#2E7D32',
  warning: '#B26A00',
  error: '#C62828',
  difficulty: {
    easy: '#2E7D32',
    medium: '#2E6BB8',
    hard: '#B26A00',
    extra_hard: '#C62828',
  },
} as const

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: tokens.primary, light: tokens.primaryLight, dark: tokens.primaryDark, contrastText: '#FFFFFF' },
    secondary: { main: tokens.secondary },
    background: { default: tokens.background, paper: tokens.surface },
    text: { primary: tokens.text, secondary: tokens.textMuted },
    success: { main: tokens.success },
    warning: { main: tokens.warning },
    error: { main: tokens.error },
    divider: tokens.border,
  },
  typography: {
    fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    h1: { fontWeight: 700 },
    h2: { fontWeight: 600 },
    h3: { fontWeight: 600 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          border: `1px solid ${tokens.border}`,
          boxShadow: '0 1px 3px rgba(16,37,67,0.08), 0 1px 2px rgba(16,37,67,0.06)',
        },
      },
    },
    MuiButton: { defaultProps: { disableElevation: true } },
  },
})

export const difficultyColor = (d: string): string =>
  (tokens.difficulty as Record<string, string>)[d] ?? tokens.primary
