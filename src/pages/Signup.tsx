import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { Box, Card, CardContent, Typography, TextField, Button, Link, ToggleButtonGroup, ToggleButton } from '@mui/material'
import { useAuth } from '../context/AuthContext'

const GENRES = [
  'Fiction', 'Science Fiction', 'Fantasy', 'Romance', 'Mystery', 'Self-Help',
  'Biography', 'History', 'Business', 'Psychology', 'Literary Fiction', 'Horror', 'Young Adult', 'Nonfiction',
]

export function Signup() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [genres, setGenres] = useState<string[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const handleGenres = (_: React.MouseEvent<HTMLElement>, newVal: string[]) => {
    setGenres(newVal || [])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error: err } = await signUp(email, password, { fullName: fullName || undefined, genres })
    setLoading(false)
    if (err) {
      setError(err.message || 'Sign up failed')
      return
    }
    navigate('/dashboard')
  }

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: { xs: 2, sm: 4 } }}>
      <Card sx={{ width: '100%', maxWidth: 440, boxShadow: 2 }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h5" component="h1" sx={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600 }}>
            Create account
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Start building your reading memory vault.
          </Typography>
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {error && (
              <Typography variant="body2" sx={{ p: 1.5, bgcolor: 'error.light', color: 'error.dark', borderRadius: 1 }}>
                {error}
              </Typography>
            )}
            <TextField label="Name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Optional" />
            <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <TextField
              label="Password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              helperText="At least 6 characters"
              inputProps={{ minLength: 6 }}
            />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Reading preferences (optional)
            </Typography>
            <ToggleButtonGroup value={genres} onChange={handleGenres} exclusive={false} size="small" sx={{ flexWrap: 'wrap', gap: 0.5, '& .MuiToggleButtonGroup-grouped': { border: 0 } }}>
              {GENRES.slice(0, 10).map((g) => (
                <ToggleButton key={g} value={g} sx={{ borderRadius: '9999px !important', textTransform: 'none', px: 1.5 }}>
                  {g}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <Button type="submit" variant="contained" color="primary" size="large" disabled={loading} fullWidth>
              {loading ? 'Creating account…' : 'Sign up'}
            </Button>
          </Box>
          <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 2 }}>
            Already have an account?{' '}
            <Link component={RouterLink} to="/login" color="primary">
              Log in
            </Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  )
}
