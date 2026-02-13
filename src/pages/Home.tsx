import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { Box, Typography, Button, Card, CardContent, Grid } from '@mui/material'
import { useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

export function Home() {
  const navigate = useNavigate()
  const { user } = useAuth()
  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true })
  }, [user, navigate])
  return (
    <Box sx={{ py: { xs: 4, sm: 6 }, textAlign: 'center', maxWidth: 640, mx: 'auto' }}>
      <Typography variant="h3" component="h1" sx={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600, lineHeight: 1.25 }}>
        Your reading memory vault
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mt: 2, fontSize: '1.125rem', lineHeight: 1.6 }}>
        Write private book memories, track how books affected your thinking, and revisit your thoughts years later. Publish reviews only when you choose.
      </Typography>
      <Box sx={{ mt: 4, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2 }}>
        <Button component={RouterLink} to="/signup" variant="contained" color="primary" size="large">
          Get started
        </Button>
        <Button component={RouterLink} to="/discover" variant="outlined" color="primary" size="large">
          Discover reviews
        </Button>
      </Box>
      <Grid container spacing={2} sx={{ mt: 6, textAlign: 'left' }}>
        <Grid item xs={12} sm={6}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600 }}>Private by default</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Reviews and memories are yours until you choose to publish.</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600 }}>Timeline & mood</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Filter by year, emotion, and life phase. &quot;What I read in 2023.&quot;</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
