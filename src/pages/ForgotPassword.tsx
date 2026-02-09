import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Box, Card, CardContent, Typography, TextField, Button, Link } from '@mui/material'
import { useAuth } from '../context/AuthContext'

export function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { resetPassword } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error: err } = await resetPassword(email)
    setLoading(false)
    if (err) {
      setError(err.message || 'Failed to send reset email')
      return
    }
    setSent(true)
  }

  if (sent) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: { xs: 2, sm: 4 } }}>
        <Card sx={{ width: '100%', maxWidth: 400, boxShadow: 2 }}>
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Typography variant="h5" component="h1" sx={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600 }}>
              Check your email
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
              We sent a password reset link to <strong>{email}</strong>. Click the link to set a new password.
            </Typography>
            <Link component={RouterLink} to="/login" color="primary" sx={{ display: 'inline-block', mt: 2 }}>
              Back to log in
            </Link>
          </CardContent>
        </Card>
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: { xs: 2, sm: 4 } }}>
      <Card sx={{ width: '100%', maxWidth: 400, boxShadow: 2 }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h5" component="h1" sx={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600 }}>
            Forgot password
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            We&apos;ll email you a link to reset your password.
          </Typography>
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {error && (
              <Typography variant="body2" sx={{ p: 1.5, bgcolor: 'error.light', color: 'error.dark', borderRadius: 1 }}>
                {error}
              </Typography>
            )}
            <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Button type="submit" variant="contained" color="primary" size="large" disabled={loading} fullWidth>
              {loading ? 'Sending…' : 'Send reset link'}
            </Button>
          </Box>
          <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 2 }}>
            <Link component={RouterLink} to="/login" color="primary">
              Back to log in
            </Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  )
}
