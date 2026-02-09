import { createTheme } from '@mui/material/styles'

const getDesignTokens = (mode: 'light' | 'dark') => ({
  palette: {
    mode,
    ...(mode === 'light'
      ? {
          // Light: soft off-white with indigo & coral accents
          primary: { main: '#6366F1' }, // indigo
          secondary: { main: '#F97316' }, // warm coral
          background: { default: '#F4F5FB', paper: '#FFFFFF' },
          text: { primary: '#111827', secondary: '#4B5563' },
          divider: '#E5E7EB',
        }
      : {
          // Dark: deep navy with glowing accents
          primary: { main: '#A5B4FC' },
          secondary: { main: '#FDBA74' },
          background: { default: '#020617', paper: '#020617' },
          text: { primary: '#E5E7EB', secondary: '#9CA3AF' },
          divider: '#374151',
        }),
  },
  typography: {
    fontFamily: '"DM Sans", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontFamily: '"Literata", "Georgia", serif', fontWeight: 600, lineHeight: 1.25 },
    h2: { fontFamily: '"Literata", "Georgia", serif', fontWeight: 600, lineHeight: 1.3 },
    h3: { fontFamily: '"Literata", "Georgia", serif', fontWeight: 600, lineHeight: 1.35 },
    body1: { lineHeight: 1.7 },
    body2: { lineHeight: 1.6 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 999,
          paddingInline: 18,
        },
        containedPrimary: {
          backgroundImage:
            'linear-gradient(135deg, #6366F1 0%, #F97316 60%, #6366F1 100%)',
          boxShadow: '0 10px 25px rgba(15,23,42,0.18)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: mode === 'light' ? '0 1px 3px rgba(0,0,0,0.08)' : '0 1px 3px rgba(0,0,0,0.3)',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined' as const,
        size: 'medium' as const,
      },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { borderRadius: 12 },
      },
    },
    MuiLink: {
      styleOverrides: {
        root: { textDecoration: 'none' },
      },
    },
  },
})

export function getAppTheme(mode: 'light' | 'dark') {
  return createTheme(getDesignTokens(mode))
}
