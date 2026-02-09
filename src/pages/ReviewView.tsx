import { useEffect, useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Box, Typography, Button, Paper, TextField, Link, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { Review, Quote, ReviewLanguage } from '../types/database'
import { formatDate, MOOD_OPTIONS } from '../lib/utils'
import { StarRating } from '../components/reviews/StarRating'
import { exportReviewAsText, downloadAsText } from '../lib/exportReview'
import { useAlert } from '../context/AlertContext'
import { useTextSize } from '../context/TextSizeContext'
import { ArticleContainer } from '../components/ArticleContainer'
// ...existing code...
import { ReviewBox } from '../components/reviews/ReviewBox'

const moodMap = Object.fromEntries(MOOD_OPTIONS.map((m) => [m.value, m.label]))

export function ReviewView() {
    // Text size context
    const { textSize } = useTextSize()
    // Map text size to rem/font-size
    const fontSizeMap = {
      small: '1rem',
      medium: '1.13rem',
      large: '1.35rem',
    }
    const lineHeightMap = {
      small: 1.7,
      medium: 1.88,
      large: 2.05,
    }
    // Responsive scaling
    const getFontSize = () => {
      if (typeof window !== 'undefined' && window.innerWidth < 600) {
        return textSize === 'large' ? '1.13rem' : textSize === 'small' ? '0.92rem' : '1rem'
      }
      if (typeof window !== 'undefined' && window.innerWidth < 900) {
        return textSize === 'large' ? '1.18rem' : textSize === 'small' ? '1rem' : '1.13rem'
      }
      return fontSizeMap[textSize]
    }
    const getLineHeight = () => {
      if (typeof window !== 'undefined' && window.innerWidth < 600) {
        return textSize === 'large' ? 1.7 : textSize === 'small' ? 1.5 : 1.6
      }
      if (typeof window !== 'undefined' && window.innerWidth < 900) {
        return textSize === 'large' ? 1.8 : textSize === 'small' ? 1.7 : 1.75
      }
      return lineHeightMap[textSize]
    }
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

  // Delete dialog state
  const [deleteOpen, setDeleteOpen] = useState(false)
  const { showAlert } = useAlert()

  const handleDelete = async () => {
    if (!review || !isOwner) return
    try {
      const { error } = await supabase.from('reviews').delete().eq('id', review.id).eq('user_id', user.id)
      if (error) {
        showAlert('Error deleting review: ' + error.message, 'error')
      } else {
        showAlert('Review deleted successfully', 'success')
        setDeleteOpen(false)
        // Redirect to bookshelf after delete
        window.location.href = '/bookshelf'
      }
    } catch (e: any) {
      showAlert('Error deleting review', 'error')
    }
  }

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
    <ArticleContainer style={{ paddingTop: 24, paddingBottom: 24 }}>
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
          <div style={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600, fontSize: '2rem', marginBottom: 2 }}>{review.book_title}</div>
          <div style={{ color: '#666', fontSize: '1.1rem', marginBottom: 2 }}>{review.author} · {review.genre}</div>
          <div style={{ color: '#888', fontSize: '0.95rem', marginBottom: 2 }}>
            Written in{' '}
            {originalLang === 'english' ? 'English' : originalLang === 'hindi' ? 'Hindi' : 'Marathi'}
          </div>
          <div style={{ color: '#aaa', fontSize: '0.85rem', marginBottom: 2 }}>
            Reviews are shown in the language chosen by the author.
          </div>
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
              <Button variant="outlined" size="small" color="error" onClick={() => setDeleteOpen(true)}>Delete</Button>
            </>
          )}
          {review.is_public && user && !isOwner && (
            <>
              <Button variant={hasLiked ? 'contained' : 'outlined'} size="small" color="primary" onClick={toggleLike}>👍 {likeCount}</Button>
              <Button variant={hasBookmarked ? 'contained' : 'outlined'} size="small" color="primary" onClick={toggleBookmark}>{hasBookmarked ? 'Saved' : 'Bookmark'}</Button>
            </>
          )}
        </Box>
        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
          <DialogTitle>Delete Review</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Are you sure you want to delete this review?
              <br />
              <b>This action is irreversible.</b>
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteOpen(false)} color="primary">Cancel</Button>
            <Button onClick={handleDelete} color="error" variant="contained">Delete</Button>
          </DialogActions>
        </Dialog>
      </Box>
      <ReviewBox
        value={reviewBody}
        editable={false}
        minHeight={120}
      />
      {memoryBody && (
        <Paper variant="outlined" sx={{ mt: 3, p: 2, borderLeft: 4, borderLeftColor: 'primary.main', bgcolor: 'action.hover' }}>
          <div style={{ color: '#1976d2', fontWeight: 600, fontSize: '1.1rem', marginBottom: 8 }}>Personal memory</div>
          <ReviewBox value={memoryBody} editable={false} minHeight={60} />
        </Paper>
      )}
      {review.life_phase_tags?.length ? (
        <div style={{ color: '#888', fontSize: '0.95rem', marginTop: 8 }}>Life phase: {review.life_phase_tags.join(', ')}</div>
      ) : null}
      {review.re_read_notes && (
        <Paper variant="outlined" sx={{ mt: 2, p: 2 }}>
          <div style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: 8 }}>Re-read reflection</div>
          <ReviewBox value={review.re_read_notes} editable={false} minHeight={60} />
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
    </ArticleContainer>
  )
}
