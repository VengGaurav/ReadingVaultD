import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Box, Grid, Card, CardContent, Typography, Link } from '@mui/material'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { Review } from '../types/database'
import { ReviewCard } from '../components/reviews/ReviewCard'
import { getReviewSentiment } from '../lib/utils'
import { format, parseISO, startOfMonth } from 'date-fns'

export function Dashboard() {
  const { user } = useAuth()
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const run = async () => {
      const { data } = await supabase
        .from('reviews')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
        .limit(20)
      setReviews(data ?? [])
      setLoading(false)
    }
    run()
  }, [user])

  const byMonth = reviews.reduce<Record<string, number>>((acc, r) => {
    if (!r.date_finish) return acc
    try {
      const key = format(startOfMonth(parseISO(r.date_finish)), 'yyyy-MM')
      acc[key] = (acc[key] || 0) + 1
    } catch (err) { void err }
    return acc
  }, {})
  const booksThisMonth = byMonth[format(new Date(), 'yyyy-MM')] ?? 0
  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0
  const genreCounts = reviews.reduce<Record<string, number>>((acc, r) => {
    acc[r.genre] = (acc[r.genre] || 0) + 1
    return acc
  }, {})
  const topGenre = Object.entries(genreCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—'
  const positiveCount = reviews.filter((r) => getReviewSentiment(r.review_text) === 'positive').length

  const reminder = (() => {
    try {
      const raw = localStorage.getItem('bookreview-reading-reminder')
      if (!raw) return null
      const { text, date } = JSON.parse(raw) as { text: string; date: string }
      if (!text?.trim()) return null
      if (date) {
        const today = new Date().toISOString().slice(0, 10)
        if (date < today) return null
      }
      return { text, date }
    } catch {
      return null
    }
  })()

  if (!user) return null

  return (
    <Box>
      <Typography variant="h4" component="h1" sx={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600 }}>
        Dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        Your reading at a glance.
      </Typography>

      {reminder && (
        <Card variant="outlined" sx={{ mt: 2, borderLeft: 4, borderLeftColor: 'primary.main', bgcolor: 'action.hover' }}>
          <CardContent>
            <Typography variant="subtitle2" color="primary.main">⏰ Reading reminder</Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>{reminder.text}</Typography>
            {reminder.date && <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>By {reminder.date}</Typography>}
          </CardContent>
        </Card>
      )}

      <Grid container spacing={2} sx={{ mt: 2 }}>
        <Grid item xs={12} sm={6} lg={3}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="body2" color="text.secondary">Books this month</Typography>
              <Typography variant="h4" sx={{ mt: 0.5, fontWeight: 600 }}>{booksThisMonth}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="body2" color="text.secondary">Average rating</Typography>
              <Typography variant="h4" sx={{ mt: 0.5, fontWeight: 600 }}>{avgRating.toFixed(1)} ★</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="body2" color="text.secondary">Favorite genre</Typography>
              <Typography variant="h4" sx={{ mt: 0.5, fontWeight: 600 }}>{topGenre}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="body2" color="text.secondary">Positive reviews</Typography>
              <Typography variant="h4" sx={{ mt: 0.5, fontWeight: 600 }}>{positiveCount} / {reviews.length}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Typography variant="h6" component="h2" sx={{ mt: 3, fontFamily: '"Literata", Georgia, serif', fontWeight: 600 }}>
        Recent reviews
      </Typography>
      {loading ? (
        <Typography color="text.secondary" sx={{ mt: 1 }}>Loading…</Typography>
      ) : reviews.length === 0 ? (
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          No reviews yet. <Link component={RouterLink} to="/reviews/new" color="primary">Add your first</Link>.
        </Typography>
      ) : (
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {reviews.slice(0, 9).map((r) => (
            <Grid item xs={12} sm={6} lg={4} key={r.id}>
              <ReviewCard review={r} excerpt />
            </Grid>
          ))}
        </Grid>
      )}
      {reviews.length > 5 && (
        <Link component={RouterLink} to="/bookshelf" color="primary" sx={{ display: 'inline-block', mt: 1 }}>
          View all →
        </Link>
      )}
    </Box>
  )
}
