import { useEffect, useState } from 'react'
import { Box, Typography, FormControl, InputLabel, Select, MenuItem, Button, ButtonGroup, Grid } from '@mui/material'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { Review } from '../types/database'
import { MOOD_OPTIONS, LIFE_PHASE_OPTIONS } from '../lib/utils'
import { ReviewCard } from '../components/reviews/ReviewCard'
import { format, parseISO, startOfMonth } from 'date-fns'

type EmotionFilter = 'happy' | 'sad' | 'mindblown' | null
type LifePhaseFilter = string

export function Timeline() {
  const { user } = useAuth()
  const [reviews, setReviews] = useState<Review[]>([])
  const [yearMonth, setYearMonth] = useState<string | null>(null)
  const [emotion, setEmotion] = useState<EmotionFilter>(null)
  const [lifePhase, setLifePhase] = useState<LifePhaseFilter | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const run = async () => {
      const { data } = await supabase
        .from('reviews')
        .select('*')
        .eq('user_id', user.id)
        .not('date_finish', 'is', null)
        .order('date_finish', { ascending: false })
      setReviews(data ?? [])
      setLoading(false)
    }
    run()
  }, [user])

  const byYearMonth = reviews.reduce<Record<string, Review[]>>((acc, r) => {
    if (!r.date_finish) return acc
    try {
      const d = parseISO(r.date_finish)
      const key = format(startOfMonth(d), 'yyyy-MM')
      if (!acc[key]) acc[key] = []
      acc[key].push(r)
    } catch (err) { void err }
    return acc
  }, {})

  const filtered = reviews.filter((r) => {
    if (yearMonth && r.date_finish) {
      try {
        const k = format(startOfMonth(parseISO(r.date_finish)), 'yyyy-MM')
        if (k !== yearMonth) return false
      } catch {
        return false
      }
    }
    if (emotion && r.mood !== emotion) return false
    if (lifePhase && !r.life_phase_tags?.includes(lifePhase)) return false
    return true
  })

  const years = Array.from(
    new Set(reviews.filter((r) => r.date_finish).map((r) => format(parseISO(r.date_finish!), 'yyyy')))
  ).sort((a, b) => b.localeCompare(a))

  if (!user) return null

  return (
    <Box>
      <Typography variant="h4" component="h1" sx={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600 }}>
        Reading timeline
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        What I read when — filter by year, mood, or life phase.
      </Typography>

      <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'flex-start' }}>
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel id="year-month-label">Year / Month</InputLabel>
          <Select
            id="year-month-select"
            labelId="year-month-label"
            value={yearMonth ?? ''}
            label="Year / Month"
            onChange={(e) => setYearMonth(e.target.value || null)}
          >
            <MenuItem value="">All</MenuItem>
            {Object.keys(byYearMonth)
              .sort((a, b) => b.localeCompare(a))
              .map((ym) => (
                <MenuItem key={ym} value={ym}>{format(parseISO(ym + '-01'), 'MMMM yyyy')}</MenuItem>
              ))}
          </Select>
        </FormControl>
        <Box>
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>Mood</Typography>
          <ButtonGroup size="small" variant="outlined" sx={{ flexWrap: 'wrap', '& .MuiButton-root': { textTransform: 'none' } }}>
            <Button color={emotion === null ? 'primary' : 'inherit'} onClick={() => setEmotion(null)}>All</Button>
            {MOOD_OPTIONS.map((m) => (
              <Button key={m.value} color={emotion === m.value ? 'primary' : 'inherit'} onClick={() => setEmotion(emotion === m.value ? null : (m.value as EmotionFilter))}>
                {m.label}
              </Button>
            ))}
          </ButtonGroup>
        </Box>
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel id="life-phase-label">Life phase</InputLabel>
          <Select
            id="life-phase-select"
            labelId="life-phase-label"
            value={lifePhase ?? ''}
            label="Life phase"
            onChange={(e) => setLifePhase(e.target.value || null)}
          >
            <MenuItem value="">All</MenuItem>
            {LIFE_PHASE_OPTIONS.map((tag) => (
              <MenuItem key={tag} value={tag}>{tag}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {loading ? (
        <Typography color="text.secondary" sx={{ mt: 3 }}>Loading…</Typography>
      ) : filtered.length === 0 ? (
        <Typography color="text.secondary" sx={{ mt: 3 }}>No reviews match the filters.</Typography>
      ) : yearMonth ? (
        <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {filtered.map((r) => (
            <ReviewCard key={r.id} review={r} excerpt />
          ))}
        </Box>
      ) : (
        <Box component="ul" sx={{ mt: 3, listStyle: 'none', p: 0, m: 0 }}>
          {years.map((year) => (
            <Box component="li" key={year} sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600, mb: 1 }}>
                What I read in {year}
              </Typography>
              <Grid container spacing={2}>
                {reviews
                  .filter((r) => r.date_finish && format(parseISO(r.date_finish), 'yyyy') === year)
                  .filter((r) => !emotion || r.mood === emotion)
                  .filter((r) => !lifePhase || r.life_phase_tags?.includes(lifePhase))
                  .map((r) => (
                    <Grid item xs={12} sm={6} key={r.id}>
                      <ReviewCard review={r} excerpt />
                    </Grid>
                  ))}
              </Grid>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  )
}
