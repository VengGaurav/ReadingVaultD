import { useEffect, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Box, Typography, TextField, Button, Grid, FormControl, InputLabel, Select, MenuItem, FormControlLabel, Checkbox, ToggleButtonGroup, ToggleButton } from '@mui/material'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useAlert } from '../context/AlertContext'
import { suggestGenre, MOOD_OPTIONS, LIFE_PHASE_OPTIONS, SHELF_OPTIONS, GENRE_OPTIONS } from '../lib/utils'
import { MarkdownEditor } from '../components/reviews/MarkdownEditor'
import { StarRating } from '../components/reviews/StarRating'
import type { ReviewInsert, ReviewUpdate, ReviewLanguage } from '../types/database'

const LANGUAGE_COPY: Record<
  ReviewLanguage,
  {
    titleLabel: string
    authorLabel: string
    reviewLabel: string
    memoryLabel: string
    memoryPlaceholder: string
  }
> = {
  english: {
    titleLabel: 'Book title *',
    authorLabel: 'Author *',
    reviewLabel: 'Review (Markdown)',
    memoryLabel: 'Personal memory notes',
    memoryPlaceholder: 'How did this book affect you? Life context…',
  },
  hindi: {
    titleLabel: 'किताब का नाम *',
    authorLabel: 'लेखक *',
    reviewLabel: 'रिव्यू (मार्कडाउन)',
    memoryLabel: 'निजी यादें / अनुभव',
    memoryPlaceholder: 'इस किताब ने आपको कैसे बदल दिया? उस समय की परिस्थिति…',
  },
  marathi: {
    titleLabel: 'पुस्तकाचे नाव *',
    authorLabel: 'लेखक *',
    reviewLabel: 'पुनरावलोकन (Markdown)',
    memoryLabel: 'वैयक्तिक आठवणी',
    memoryPlaceholder: 'या पुस्तकाने तुमच्या विचारांवर कसा परिणाम केला? त्या काळातील परिस्थिती…',
  },
}

export function ReviewForm() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showAlert } = useAlert()
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const DRAFT_KEY = `bookreview-draft-${id ?? 'new'}`

  const loadDraft = (): Partial<ReviewInsert> | null => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (!raw) return null
      return JSON.parse(raw) as Partial<ReviewInsert>
    } catch {
      return null
    }
  }

  const saveDraft = useCallback((payload: ReviewInsert) => {
    try {
      const rest = { ...payload }
      delete (rest as Partial<ReviewInsert>).user_id
      localStorage.setItem(DRAFT_KEY, JSON.stringify(rest))
    } catch (err) { void err }
  }, [DRAFT_KEY])

  const clearDraft = () => {
    try {
      localStorage.removeItem(DRAFT_KEY)
    } catch (err) { void err }
  }

  const [form, setForm] = useState<ReviewInsert>(() => {
    const draft = loadDraft()
    const base: ReviewInsert = {
      user_id: user?.id ?? '',
      book_title: '',
      author: '',
      genre: 'Fiction',
      book_language: 'english',
      review_language: 'english',
      rating: 3,
      review_text: '',
      memory_notes: '',
      mood: null,
      date_start: null,
      date_finish: null,
      is_public: false,
      shelf_status: 'completed' as const,
      life_phase_tags: [],
      re_read_notes: null,
    }
    if (draft && isNew) {
      return { ...base, ...draft, user_id: base.user_id }
    }
    return base
  })

  // user_id is injected at submit time; no state update needed when user changes

  useEffect(() => {
    if (!isNew) return
    const t = setInterval(() => saveDraft(form), 5000)
    return () => clearInterval(t)
  }, [form, isNew, saveDraft])

  useEffect(() => {
    if (!id || !user) return
    const run = async () => {
      const { data, error } = await supabase.from('reviews').select('*').eq('id', id).eq('user_id', user.id).single()
      if (error || !data) {
        navigate('/bookshelf')
        return
      }
      setForm({
        user_id: data.user_id,
        book_title: data.book_title,
        author: data.author,
        genre: data.genre,
        rating: data.rating,
        review_text: data.review_text,
        memory_notes: data.memory_notes ?? '',
        mood: data.mood,
        date_start: data.date_start ?? null,
        date_finish: data.date_finish ?? null,
        is_public: data.is_public,
        shelf_status: data.shelf_status,
        life_phase_tags: data.life_phase_tags ?? [],
        re_read_notes: data.re_read_notes ?? null,
      })
      setLoading(false)
    }
    run()
  }, [id, user, navigate])

  const suggestGenreFromForm = () => {
    const g = suggestGenre(form.book_title, form.author, form.review_text)
    setForm((f) => ({ ...f, genre: g }))
  }

  const update = (patch: Partial<ReviewInsert>) => setForm((f) => ({ ...f, ...patch }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setSubmitError(null)
    setSaving(true)
    if (isNew) {
      const insert: ReviewInsert = { ...form, user_id: user.id }
      const { data, error } = await supabase.from('reviews').insert(insert).select('id').single()
      setSaving(false)
      if (error) {
        showAlert(error.message || 'Could not create review.', 'error')
        setSubmitError(error.message || 'Could not create review.')
        return
      }
      clearDraft()
      showAlert('Review created successfully', 'success')
      navigate(`/reviews/${data.id}`)
    } else {
      const updatePayload: ReviewUpdate = {
        book_title: form.book_title,
        author: form.author,
        genre: form.genre,
        rating: form.rating,
        review_text: form.review_text,
        memory_notes: form.memory_notes || null,
        mood: form.mood,
        date_start: form.date_start || null,
        date_finish: form.date_finish || null,
        is_public: form.is_public,
        shelf_status: form.shelf_status,
        life_phase_tags: form.life_phase_tags?.length ? form.life_phase_tags : null,
        re_read_notes: form.re_read_notes || null,
      }
      const { error } = await supabase.from('reviews').update(updatePayload).eq('id', id!).eq('user_id', user.id)
      setSaving(false)
      if (error) {
        showAlert(error.message || 'Could not save review.', 'error')
        setSubmitError(error.message || 'Could not save review.')
      } else {
        showAlert('Review updated successfully', 'success')
        navigate(`/reviews/${id}`)
      }
    }
  }

  if (!user) return null
  if (!isNew && loading) return <Typography color="text.secondary">Loading…</Typography>

  const reviewLanguage: ReviewLanguage = (form.review_language ?? 'english') as ReviewLanguage
  const copy = LANGUAGE_COPY[reviewLanguage]

  return (
    <Box sx={{ maxWidth: 640, mx: 'auto' }}>
      <Typography variant="h4" component="h1" sx={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600 }}>
        {isNew ? 'New review' : 'Edit review'}
      </Typography>
      <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
        {submitError && (
          <Typography variant="body2" color="error" sx={{ mb: 1 }}>
            {submitError}
          </Typography>
        )}
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              label={copy.titleLabel}
              value={form.book_title}
              onChange={(e) => update({ book_title: e.target.value })}
              required
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label={copy.authorLabel}
              value={form.author}
              onChange={(e) => update({ author: e.target.value })}
              required
              fullWidth
            />
          </Grid>
        </Grid>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <FormControl fullWidth size="small" sx={{ flex: 1, minWidth: 160 }}>
            <InputLabel id="genre-form-label">Genre</InputLabel>
            <Select
              id="genre-form-select"
              labelId="genre-form-label"
              value={form.genre}
              label="Genre"
              onChange={(e) => update({ genre: e.target.value as string })}
            >
              {GENRE_OPTIONS.map((g) => (
                <MenuItem key={g} value={g}>{g}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button type="button" variant="outlined" color="primary" onClick={suggestGenreFromForm} sx={{ textTransform: 'none' }}>Suggest genre</Button>
        </Box>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small">
              <InputLabel id="book-language-label">Book language</InputLabel>
              <Select
                id="book-language-select"
                labelId="book-language-label"
                value={form.book_language ?? 'english'}
                label="Book language"
                onChange={(e) => update({ book_language: e.target.value as ReviewLanguage })}
              >
                <MenuItem value="english">English</MenuItem>
                <MenuItem value="hindi">Hindi</MenuItem>
                <MenuItem value="marathi">Marathi</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small">
              <InputLabel id="review-language-label">Review language</InputLabel>
              <Select
                id="review-language-select"
                labelId="review-language-label"
                value={form.review_language ?? 'english'}
                label="Review language"
                onChange={(e) => update({ review_language: e.target.value as ReviewLanguage })}
              >
                <MenuItem value="english">English</MenuItem>
                <MenuItem value="hindi">Hindi</MenuItem>
                <MenuItem value="marathi">Marathi</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>Rating</Typography>
          <StarRating value={form.rating} onChange={(n) => update({ rating: n })} />
        </Box>
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
            {copy.reviewLabel}
          </Typography>
          <MarkdownEditor
            value={form.review_text}
            onChange={(v) => update({ review_text: v })}
            minHeight={240}
            placeholder={copy.reviewLabel}
          />
        </Box>
        <TextField
          label={copy.memoryLabel}
          placeholder={copy.memoryPlaceholder}
          value={form.memory_notes ?? ''}
          onChange={(e) => update({ memory_notes: e.target.value })}
          multiline
          rows={3}
          fullWidth
        />
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Mood while reading</Typography>
          <ToggleButtonGroup value={form.mood ?? ''} exclusive onChange={(_, v) => update({ mood: v || null })} size="small" sx={{ flexWrap: 'wrap', '& .MuiToggleButton-root': { textTransform: 'none' } }}>
            {MOOD_OPTIONS.map((m) => (
              <ToggleButton key={m.value} value={m.value}>{m.label}</ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField type="date" label="Start date" value={form.date_start ?? ''} onChange={(e) => update({ date_start: e.target.value || null })} InputLabelProps={{ shrink: true }} fullWidth />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField type="date" label="Finish date" value={form.date_finish ?? ''} onChange={(e) => update({ date_finish: e.target.value || null })} InputLabelProps={{ shrink: true }} fullWidth />
          </Grid>
        </Grid>
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Life phase tags</Typography>
          <ToggleButtonGroup value={form.life_phase_tags ?? []} onChange={(_, v) => update({ life_phase_tags: v })} exclusive={false} size="small" sx={{ flexWrap: 'wrap', '& .MuiToggleButton-root': { textTransform: 'none', borderRadius: '9999px !important' } }}>
            {LIFE_PHASE_OPTIONS.map((tag) => (
              <ToggleButton key={tag} value={tag}>{tag}</ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>
        <FormControl fullWidth size="small">
          <InputLabel id="bookshelf-label">Bookshelf</InputLabel>
          <Select
            id="bookshelf-select"
            labelId="bookshelf-label"
            value={form.shelf_status}
            label="Bookshelf"
            onChange={(e) => update({ shelf_status: e.target.value as ReviewInsert['shelf_status'] })}
          >
            {SHELF_OPTIONS.map((o) => (
              <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControlLabel control={<Checkbox checked={form.is_public} onChange={(e) => update({ is_public: e.target.checked })} color="primary" />} label="Publish publicly (Discover feed)" />
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button type="submit" variant="contained" color="primary" disabled={saving}>{saving ? 'Saving…' : isNew ? 'Create review' : 'Save changes'}</Button>
          <Button type="button" variant="outlined" onClick={() => navigate(-1)}>Cancel</Button>
        </Box>
      </Box>
    </Box>
  )
}
