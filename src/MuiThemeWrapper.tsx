import { ThemeProvider as MuiThemeProvider, CssBaseline } from '@mui/material'
import { useTheme } from './context/ThemeContext'
import { getAppTheme } from './theme'

export function MuiThemeWrapper({ children }: { children: React.ReactNode }) {
  const { resolved } = useTheme()
  const theme = getAppTheme(resolved)
  return (
    <MuiThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </MuiThemeProvider>
  )
}
