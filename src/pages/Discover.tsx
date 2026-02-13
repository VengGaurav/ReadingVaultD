import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Box, Typography, TextField, FormControl, InputLabel, Select, MenuItem, Grid, Link } from '@mui/material'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { Review, ReviewLanguage } from '../types/database'
import { ReviewCard } from '../components/reviews/ReviewCard'
import { GENRE_OPTIONS } from '../lib/utils'

export function Discover() {
  const { user } = useAuth()
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [genreFilter, setGenreFilter] = useState('')
  const [ratingFilter, setRatingFilter] = useState<number | ''>('')
   const [languageFilter, setLanguageFilter] = useState<ReviewLanguage | ''>('')

  useEffect(() => {
    const run = async () => {
      setLoading(true)
      let q = supabase
        .from('reviews')
        .select('*')
        .eq('is_public', true)
        .order('updated_at', { ascending: false })
        .limit(50)
      if (search.trim()) {
        q = q.or(`book_title.ilike.%${search.trim()}%,author.ilike.%${search.trim()}%`)
      }
      if (genreFilter) q = q.eq('genre', genreFilter)
      if (ratingFilter !== '') q = q.eq('rating', ratingFilter)
      if (languageFilter) q = q.eq('review_language', languageFilter)
      const { data } = await q
      setReviews(data ?? [])
      setLoading(false)
    }
    run()
  }, [search, genreFilter, ratingFilter, languageFilter])

  const genres = Array.from(GENRE_OPTIONS)
  const languages: ReviewLanguage[] = ['english', 'hindi', 'marathi']

  return (
    <Box>
      <Typography variant="h4" component="h1" sx={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600 }}>
        Discover
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        Public reviews from the community.
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Reviews are shown in the language chosen by the author.
      </Typography>

      <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        <TextField
          placeholder="Search by title or author…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="small"
          sx={{ minWidth: { xs: '100%', sm: 240 } }}
        />
        <FormControl
          size="small"
          sx={(theme) => ({
            minWidth: 140,
            '& .MuiOutlinedInput-root': {
              borderRadius: '9999px',
              backgroundColor: theme.palette.mode === 'dark' ? '#0f1224' : '#fff',
              '& fieldset': {
                borderColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.23)',
              },
              '&:hover fieldset': {
                borderColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.4)',
              },
              '&.Mui-focused fieldset': {
                borderWidth: 1,
                borderColor: theme.palette.primary.main,
              },
            },
            '& .MuiSelect-icon': {
              color: theme.palette.text.secondary,
            },
          })}
        >
          <InputLabel id="genre-label">Genre</InputLabel>
          <Select
            id="genre-select"
            labelId="genre-label"
            value={genreFilter}
            label="Genre"
            onChange={(e) => setGenreFilter(e.target.value)}
            MenuProps={{
              PaperProps: {
                sx: {
                  maxHeight: 280,
                  borderRadius: 1.5,
                  bgcolor: (theme) => theme.palette.mode === 'dark' ? '#1f2135' : '#fff',
                  boxShadow: (theme) =>
                    theme.palette.mode === 'dark'
                      ? '0 10px 30px rgba(0,0,0,0.5)'
                      : '0 10px 30px rgba(0,0,0,0.1)',
                  '& .MuiMenuItem-root': {
                    py: 1.1,
                    minHeight: 'auto',
                    fontSize: 14,
                  },
                },
              },
              disableScrollLock: true,
            }}
          >
            <MenuItem value="">All genres</MenuItem>
            {genres.map((g) => (
              <MenuItem key={g} value={g}>{g}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl
          size="small"
          sx={(theme) => ({
            minWidth: 120,
            '& .MuiOutlinedInput-root': {
              borderRadius: '9999px',
              backgroundColor: theme.palette.mode === 'dark' ? '#0f1224' : '#fff',
              '& fieldset': {
                borderColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.23)',
              },
              '&:hover fieldset': {
                borderColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.4)',
              },
              '&.Mui-focused fieldset': {
                borderWidth: 1,
                borderColor: theme.palette.primary.main,
              },
            },
            '& .MuiSelect-icon': {
              color: theme.palette.text.secondary,
            },
          })}
        >
          <InputLabel id="rating-label">Rating</InputLabel>
          <Select
            id="rating-select"
            labelId="rating-label"
            value={ratingFilter === '' ? '' : String(ratingFilter)}
            label="Rating"
            onChange={(e) => setRatingFilter(e.target.value === '' ? '' : Number(e.target.value))}
            MenuProps={{
              PaperProps: {
                sx: {
                  maxHeight: 280,
                  borderRadius: 1.5,
                  bgcolor: (theme) => theme.palette.mode === 'dark' ? '#1f2135' : '#fff',
                  boxShadow: (theme) =>
                    theme.palette.mode === 'dark'
                      ? '0 10px 30px rgba(0,0,0,0.5)'
                      : '0 10px 30px rgba(0,0,0,0.1)',
                  '& .MuiMenuItem-root': {
                    py: 1.1,
                    minHeight: 'auto',
                    fontSize: 14,
                  },
                },
              },
              disableScrollLock: true,
            }}
          >
            <MenuItem value="">Any</MenuItem>
            {[5, 4, 3, 2, 1].map((n) => (
              <MenuItem key={n} value={n}>{n} ★</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel id="language-label">Language</InputLabel>
          <Select
            id="language-select"
            labelId="language-label"
            value={languageFilter || ''}
            label="Language"
            onChange={(e) => setLanguageFilter(e.target.value === '' ? '' : (e.target.value as ReviewLanguage))}
          >
            <MenuItem value="">All languages</MenuItem>
            {languages.map((lng) => (
              <MenuItem key={lng} value={lng}>
                {lng === 'english' ? 'English' : lng === 'hindi' ? 'Hindi' : 'Marathi'}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {loading ? (
        <Typography color="text.secondary" sx={{ mt: 3 }}>Loading…</Typography>
      ) : reviews.length === 0 ? (
        <Typography color="text.secondary" sx={{ mt: 3 }}>No public reviews match your filters.</Typography>
      ) : (
        <Grid container spacing={2} sx={{ mt: 2 }}>
          {reviews.map((r) => (
            <Grid item xs={12} sm={6} lg={4} key={r.id}>
              <ReviewCard review={r} showAuthor excerpt />
            </Grid>
          ))}
        </Grid>
      )}

      {!user && (
        <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 3 }}>
          <Link component={RouterLink} to="/signup" color="primary">Sign up</Link> to save your own reading memories and publish reviews.
        </Typography>
      )}
    </Box>
  )
}
