import { useEffect, useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { Box, Typography, Grid, Link } from '@mui/material'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { Review } from '../types/database'
import { ReviewCard } from '../components/reviews/ReviewCard'

export function CollectionView() {
  const { slug } = useParams()
  const { user } = useAuth()
  const [reviews, setReviews] = useState<Review[]>([])
  const [collectionName, setCollectionName] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user || !slug) return
    const run = async () => {
      const { data: col } = await supabase.from('collections').select('id, name').eq('user_id', user.id).eq('slug', slug).single()
      if (!col) {
        setLoading(false)
        return
      }
      setCollectionName(col.name)
      const { data: cr } = await supabase.from('collection_reviews').select('review_id').eq('collection_id', col.id)
      const ids = (cr ?? []).map((r) => r.review_id)
      if (ids.length === 0) {
        setReviews([])
        setLoading(false)
        return
      }
      const { data: revs } = await supabase.from('reviews').select('*').in('id', ids).eq('user_id', user.id)
      setReviews(revs ?? [])
      setLoading(false)
    }
    run()
  }, [user, slug])

  if (!user) return null

  return (
    <Box>
      <Link component={RouterLink} to="/collections" color="primary" variant="body2">← Collections</Link>
      <Typography variant="h4" component="h1" sx={{ mt: 1, fontFamily: '"Literata", Georgia, serif', fontWeight: 600 }}>{collectionName || slug}</Typography>
      {loading ? (
        <Typography color="text.secondary" sx={{ mt: 2 }}>Loading…</Typography>
      ) : reviews.length === 0 ? (
        <Typography color="text.secondary" sx={{ mt: 2 }}>No reviews in this collection.</Typography>
      ) : (
        <Grid container spacing={2} sx={{ mt: 2 }}>
          {reviews.map((r) => (
            <Grid item xs={12} sm={6} key={r.id}>
              <ReviewCard review={r} excerpt />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  )
}
