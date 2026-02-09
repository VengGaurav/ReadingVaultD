
import { Outlet } from 'react-router-dom'
import { Box, Container } from '@mui/material'
import { Header } from './Header'
import { AlertProvider } from '../../context/AlertContext'

export function Layout() {
  return (
    <AlertProvider>
      <Box
        sx={{
          minHeight: '100vh',
          bgcolor: 'background.default',
          backgroundImage: (theme) =>
            theme.palette.mode === 'light'
              ? 'radial-gradient(circle at top left, rgba(99,102,241,0.08), transparent 55%), radial-gradient(circle at bottom right, rgba(249,115,22,0.06), transparent 55%)'
              : 'radial-gradient(circle at top left, rgba(165,180,252,0.16), transparent 55%), radial-gradient(circle at bottom right, rgba(253,186,116,0.12), transparent 55%)',
          backgroundAttachment: 'fixed',
        }}
      >
        <Header />
        <Container
          component="main"
          maxWidth="lg"
          sx={{ py: { xs: 2.5, sm: 3.5 }, px: { xs: 2, sm: 3 } }}
        >
          <Outlet />
        </Container>
      </Box>
    </AlertProvider>
  )
}
