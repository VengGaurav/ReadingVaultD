import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Box, Typography, Button, ButtonGroup, Grid, Link } from '@mui/material'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { Review } from '../types/database'
import { SHELF_OPTIONS } from '../lib/utils'
import { ReviewCard } from '../components/reviews/ReviewCard'

type ShelfKey = 'currently_reading' | 'completed' | 'want_to_read' | 'abandoned'

export function Bookshelf() {
  const { user } = useAuth()
  const [reviews, setReviews] = useState<Review[]>([])
  const [filter, setFilter] = useState<ShelfKey | 'all'>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const run = async () => {
      const { data } = await supabase
        .from('reviews')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
      setReviews(data ?? [])
      setLoading(false)
    }
    run()
  }, [user])

  const byShelf = reviews.filter((r) => filter === 'all' || r.shelf_status === filter)

  if (!user) return null

  return (
    <Box>
      <Typography variant="h4" component="h1" sx={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600 }}>
        My Bookshelf
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Organize by status.</Typography>

      <ButtonGroup variant="outlined" size="small" sx={{ mt: 2, flexWrap: 'wrap', '& .MuiButton-root': { textTransform: 'none' } }}>
        <Button color={filter === 'all' ? 'primary' : 'inherit'} onClick={() => setFilter('all')}>All</Button>
        {SHELF_OPTIONS.map((o) => (
          <Button key={o.value} color={filter === o.value ? 'primary' : 'inherit'} onClick={() => setFilter(o.value as ShelfKey)}>
            {o.label}
          </Button>
        ))}
      </ButtonGroup>

      {loading ? (
        <Typography color="text.secondary" sx={{ mt: 2 }}>Loading…</Typography>
      ) : byShelf.length === 0 ? (
        <Typography color="text.secondary" sx={{ mt: 2 }}>
          {filter === 'all' ? 'No reviews yet.' : `No books in ${SHELF_OPTIONS.find((x) => x.value === filter)?.label}.`}{' '}
          <Link component={RouterLink} to="/reviews/new" color="primary">Add one</Link>.
        </Typography>
      ) : (
        <Grid container spacing={2} sx={{ mt: 2 }}>
          {byShelf.map((r) => (
            <Grid item xs={12} sm={6} key={r.id}>
              <ReviewCard review={r} excerpt />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  )
}
