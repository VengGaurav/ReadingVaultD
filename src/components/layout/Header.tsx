import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Box,
  Menu,
  MenuItem,
  useTheme,
  useMediaQuery,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
} from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import { useAuth } from '../../context/AuthContext'
import { useTheme as useAppTheme } from '../../context/ThemeContext'

const navLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/bookshelf', label: 'Bookshelf' },
  { to: '/timeline', label: 'Timeline' },
  { to: '/discover', label: 'Discover' },
  { to: '/collections', label: 'Collections' },
]

export function Header() {
  const { user, profile, signOut } = useAuth()
  const { theme, setTheme, resolved } = useAppTheme()
  const navigate = useNavigate()
  const muiTheme = useTheme()
  const isDark = resolved === 'dark'
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'))
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const cycleTheme = () => {
    const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light'
    setTheme(next)
  }

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget)
  const handleClose = () => setAnchorEl(null)
  const handleSignOut = () => {
    handleClose()
    signOut().then(() => navigate('/'))
  }

  const navContent = (
    <>
      {navLinks.map(({ to, label }) => (
        <Button
          key={to}
          component={RouterLink}
          to={to}
          sx={{ color: 'text.secondary', minWidth: 'auto', px: 1.5 }}
        >
          {label}
        </Button>
      ))}
      <Button
        component={RouterLink}
        to="/reviews/new"
        variant="contained"
        color="primary"
        size="small"
        sx={{ ml: 1 }}
      >
        New Review
      </Button>
    </>
  )

  const drawerContent = (
    <List sx={{ width: 260, pt: 2 }}>
      {navLinks.map(({ to, label }) => (
        <ListItemButton key={to} component={RouterLink} to={to} onClick={() => setDrawerOpen(false)}>
          <ListItemText primary={label} />
        </ListItemButton>
      ))}
      <ListItemButton component={RouterLink} to="/reviews/new" onClick={() => setDrawerOpen(false)}>
        <ListItemText primary="New Review" primaryTypographyProps={{ fontWeight: 600 }} />
      </ListItemButton>
    </List>
  )

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: 'background.paper',
        color: 'text.primary',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', minHeight: { xs: 56, sm: 64 } }}>
        <Typography
          component={RouterLink}
          to={user ? '/dashboard' : '/'}
          variant="h6"
          sx={{
            fontFamily: '"Literata", Georgia, serif',
            fontWeight: 600,
            color: 'primary.main',
            textDecoration: 'none',
          }}
        >
          Reading Vault
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {user ? (
            <>
              {isMobile ? (
                <>
                  <IconButton onClick={() => setDrawerOpen(true)} color="inherit" aria-label="Menu">
                    <MenuIcon />
                  </IconButton>
                  <Drawer
                    anchor="right"
                    open={drawerOpen}
                    onClose={() => setDrawerOpen(false)}
                    PaperProps={{ sx: { bgcolor: 'background.paper' } }}
                  >
                    {drawerContent}
                  </Drawer>
                </>
              ) : (
                navContent
              )}
              <IconButton onClick={cycleTheme} color="inherit" aria-label="Toggle theme" size="small">
                {isDark ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
              </IconButton>
              <IconButton onClick={handleMenu} color="inherit" size="small" sx={{ ml: 0.5 }}>
                {profile?.avatar_url ? (
                  <Box component="img" src={profile.avatar_url} alt="" sx={{ width: 32, height: 32, borderRadius: '50%' }} />
                ) : (
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      bgcolor: 'primary.main',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.875rem',
                      fontWeight: 600,
                    }}
                  >
                    {(profile?.full_name || user?.email || '?').slice(0, 1).toUpperCase()}
                  </Box>
                )}
              </IconButton>
              <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose} transformOrigin={{ horizontal: 'right', vertical: 'top' }} anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}>
                <MenuItem component={RouterLink} to="/settings" onClick={handleClose}>
                  Settings
                </MenuItem>
                <MenuItem onClick={handleSignOut}>Sign out</MenuItem>
              </Menu>
            </>
          ) : (
            <>
              {!isMobile && (
                <Button component={RouterLink} to="/discover" sx={{ color: 'text.secondary', minWidth: 'auto' }}>
                  Discover
                </Button>
              )}
              <IconButton onClick={cycleTheme} color="inherit" aria-label="Toggle theme" size="small">
                {isDark ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
              </IconButton>
              <Button component={RouterLink} to="/login" sx={{ color: 'text.secondary' }}>
                Log in
              </Button>
              <Button component={RouterLink} to="/signup" variant="contained" color="primary" size="small">
                Sign up
              </Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  )
}
