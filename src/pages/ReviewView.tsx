import { useEffect, useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { Box, Typography, Button, Paper, TextField, Link } from '@mui/material'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { Review, Quote, ReviewLanguage } from '../types/database'
import { formatDate, MOOD_OPTIONS } from '../lib/utils'
import { StarRating } from '../components/reviews/StarRating'
import { exportReviewAsText, downloadAsText } from '../lib/exportReview'

const moodMap = Object.fromEntries(MOOD_OPTIONS.map((m) => [m.value, m.label]))

export function ReviewView() {
  const { id } = useParams()
  const { user } = useAuth()
  const [review, setReview] = useState<Review | null>(null)
  const [loading, setLoading] = useState(true)
  const [likeCount, setLikeCount] = useState(0)
  const [hasLiked, setHasLiked] = useState(false)
  const [hasBookmarked, setHasBookmarked] = useState(false)
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [newQuote, setNewQuote] = useState('')

  useEffect(() => {
    if (!id) return
    const run = async () => {
      const query = supabase.from('reviews').select('*').eq('id', id)
      const result = user
        ? await query.or(`user_id.eq.${user.id},is_public.eq.true`).single()
        : await query.eq('is_public', true).single()
      const reviewData = result.data ?? null
      setReview(reviewData)
      if (reviewData?.is_public) {
        const { count } = await supabase.from('public_likes').select('*', { count: 'exact', head: true }).eq('review_id', id)
        setLikeCount(count ?? 0)
        if (user) {
          const { data: like } = await supabase.from('public_likes').select('id').eq('review_id', id).eq('user_id', user.id).maybeSingle()
          setHasLiked(!!like)
          const { data: bm } = await supabase.from('public_bookmarks').select('id').eq('review_id', id).eq('user_id', user.id).maybeSingle()
          setHasBookmarked(!!bm)
        }
      }
      setLoading(false)
    }
    run()
  }, [id, user])

  useEffect(() => {
    if (!review?.id || !user || review.user_id !== user.id) return
    const run = async () => {
      const { data } = await supabase.from('quotes').select('*').eq('review_id', review.id).order('created_at', { ascending: false })
      setQuotes(data ?? [])
    }
    run()
  }, [review?.id, user, review?.user_id])

  const isOwner = user && review && review.user_id === user.id

  const addQuote = async () => {
    if (!review || !user || !newQuote.trim()) return
    const { data } = await supabase.from('quotes').insert({ review_id: review.id, user_id: user.id, quote_text: newQuote.trim() }).select().single()
    if (data) {
      setQuotes((q) => [data, ...q])
      setNewQuote('')
    }
  }

  const togglePublic = async () => {
    if (!review || !isOwner) return
    await supabase.from('reviews').update({ is_public: !review.is_public }).eq('id', review.id).eq('user_id', user!.id)
    setReview((r) => (r ? { ...r, is_public: !r.is_public } : null))
  }

  const toggleLike = async () => {
    if (!review?.is_public || !user) return
    if (hasLiked) {
      await supabase.from('public_likes').delete().eq('review_id', review.id).eq('user_id', user.id)
      setLikeCount((c) => c - 1)
      setHasLiked(false)
    } else {
      await supabase.from('public_likes').insert({ review_id: review.id, user_id: user.id })
      setLikeCount((c) => c + 1)
      setHasLiked(true)
    }
  }

  const toggleBookmark = async () => {
    if (!review?.is_public || !user) return
    if (hasBookmarked) {
      await supabase.from('public_bookmarks').delete().eq('review_id', review.id).eq('user_id', user.id)
      setHasBookmarked(false)
    } else {
      await supabase.from('public_bookmarks').insert({ review_id: review.id, user_id: user.id })
      setHasBookmarked(true)
    }
  }

  const handleExportText = () => {
    if (!review) return
    const text = exportReviewAsText(review)
    const filename = `${review.book_title.replace(/[^a-z0-9]/gi, '_')}_review.txt`
    downloadAsText(text, filename)
  }

  if (loading) return <Typography color="text.secondary">Loading…</Typography>
  if (!review) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="text.secondary">Review not found or private.</Typography>
        <Link component={RouterLink} to={user ? '/bookshelf' : '/discover'} color="primary" sx={{ display: 'inline-block', mt: 1 }}>Go back</Link>
      </Box>
    )
  }

  const originalLang = review.review_language as ReviewLanguage
  const reviewBody = review.review_text
  const memoryBody = review.memory_notes

  return (
    <Box component="article" sx={{ maxWidth: 720, mx: 'auto' }}>
      <Box
        sx={{
          mb: 3,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 2,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            component="h1"
            sx={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600 }}
          >
            {review.book_title}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {review.author} · {review.genre}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Written in{' '}
            {originalLang === 'english' ? 'English' : originalLang === 'hindi' ? 'Hindi' : 'Marathi'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Reviews are shown in the language chosen by the author.
          </Typography>
          <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
            <StarRating value={review.rating} readonly />
            {review.mood && (
              <Typography variant="body2" color="text.secondary">
                {moodMap[review.mood] ?? review.mood}
              </Typography>
            )}
          </Box>
          {(review.date_start || review.date_finish) && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {review.date_start && formatDate(review.date_start)}
              {review.date_start && review.date_finish && ' → '}
              {review.date_finish && formatDate(review.date_finish)}
            </Typography>
          )}
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {isOwner && (
            <>
              <Button component={RouterLink} to={`/reviews/${review.id}/edit`} variant="outlined" size="small">Edit</Button>
              <Button variant={review.is_public ? 'contained' : 'outlined'} size="small" color="primary" onClick={togglePublic}>{review.is_public ? 'Public' : 'Private'}</Button>
              <Button variant="outlined" size="small" onClick={handleExportText}>Export (txt)</Button>
            </>
          )}
          {review.is_public && user && !isOwner && (
            <>
              <Button variant={hasLiked ? 'contained' : 'outlined'} size="small" color="primary" onClick={toggleLike}>👍 {likeCount}</Button>
              <Button variant={hasBookmarked ? 'contained' : 'outlined'} size="small" color="primary" onClick={toggleBookmark}>{hasBookmarked ? 'Saved' : 'Bookmark'}</Button>
            </>
          )}
          {review.is_public && isOwner && (
            <Button variant="outlined" size="small" onClick={handleExportText}>Export (txt)</Button>
          )}
        </Box>
      </Box>
      <Box className="prose" sx={{ '& p': { mb: 1.5 }, fontSize: '1.1rem' }}>
        <ReactMarkdown>{reviewBody}</ReactMarkdown>
      </Box>
      {memoryBody && (
        <Paper variant="outlined" sx={{ mt: 3, p: 2, borderLeft: 4, borderLeftColor: 'primary.main', bgcolor: 'action.hover' }}>
          <Typography variant="subtitle2" color="primary.main">Personal memory</Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>{memoryBody}</Typography>
        </Paper>
      )}
      {review.life_phase_tags?.length ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Life phase: {review.life_phase_tags.join(', ')}</Typography>
      ) : null}
      {review.re_read_notes && (
        <Paper variant="outlined" sx={{ mt: 2, p: 2 }}>
          <Typography variant="subtitle2">Re-read reflection</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{review.re_read_notes}</Typography>
        </Paper>
      )}
      {isOwner && (
        <Paper variant="outlined" sx={{ mt: 3, p: 2 }}>
          <Typography variant="subtitle2">Favorite quotes</Typography>
          {quotes.length > 0 && (
            <Box component="ul" sx={{ mt: 1, pl: 2, '& li': { borderLeft: 2, borderColor: 'primary.main', pl: 1.5, mb: 1 } }}>
              {quotes.map((q) => (
                <Box component="li" key={q.id}><Typography variant="body2" color="text.secondary">&quot;{q.quote_text}&quot;</Typography></Box>
              ))}
            </Box>
          )}
          <Box sx={{ mt: 1.5, display: 'flex', gap: 1 }}>
            <TextField size="small" placeholder="Add a quote…" value={newQuote} onChange={(e) => setNewQuote(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addQuote()} fullWidth />
            <Button variant="contained" color="primary" size="small" onClick={addQuote}>Add</Button>
          </Box>
        </Paper>
      )}
      {isOwner && (
        <Typography sx={{ mt: 2 }}>
          <Link component={RouterLink} to="/bookshelf" color="primary">← Back to Bookshelf</Link>
        </Typography>
      )}
    </Box>
  )
}
