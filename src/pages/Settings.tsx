import { useState } from 'react'
import { Box, Typography, TextField, Button, ToggleButtonGroup, ToggleButton } from '@mui/material'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const GENRES = [
  'Fiction', 'Science Fiction', 'Fantasy', 'Romance', 'Mystery', 'Self-Help',
  'Biography', 'History', 'Business', 'Psychology', 'Literary Fiction', 'Horror', 'Young Adult', 'Nonfiction',
]

const REMINDER_KEY = 'bookreview-reading-reminder'

export function Settings() {
  const { profile, refreshProfile } = useAuth()
  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [genres, setGenres] = useState<string[]>(profile?.genres ?? [])
  const [saved, setSaved] = useState(false)
  const [reminder, setReminder] = useState(() => {
    try {
      const raw = localStorage.getItem(REMINDER_KEY)
      if (!raw) return { text: '', date: '' }
      return JSON.parse(raw) as { text: string; date: string }
    } catch {
      return { text: '', date: '' }
    }
  })

  const handleGenres = (_: React.MouseEvent<HTMLElement>, newVal: string[]) => {
    setGenres(newVal || [])
  }

  const save = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('profiles').update({ full_name: fullName || null, genres }).eq('id', user.id)
    await refreshProfile()
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <Box sx={{ maxWidth: 520, mx: 'auto' }}>
      <Typography variant="h4" component="h1" sx={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600 }}>Settings</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Profile and preferences.</Typography>
      <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField label="Display name" value={fullName} onChange={(e) => setFullName(e.target.value)} fullWidth />
        <Typography variant="body2" color="text.secondary">Favorite genres</Typography>
        <ToggleButtonGroup value={genres} onChange={handleGenres} exclusive={false} size="small" sx={{ flexWrap: 'wrap', gap: 0.5, '& .MuiToggleButtonGroup-grouped': { border: 0 }, '& .MuiToggleButton-root': { borderRadius: '9999px !important', textTransform: 'none' } }}>
          {GENRES.map((g) => (
            <ToggleButton key={g} value={g}>{g}</ToggleButton>
          ))}
        </ToggleButtonGroup>
        <Typography variant="body2" color="text.secondary">Reading reminder</Typography>
        <TextField value={reminder.text} onChange={(e) => setReminder((r) => ({ ...r, text: e.target.value }))} placeholder="e.g. Finish Chapter 5 of…" fullWidth size="small" />
        <TextField type="date" value={reminder.date} onChange={(e) => setReminder((r) => ({ ...r, date: e.target.value }))} InputLabelProps={{ shrink: true }} size="small" sx={{ maxWidth: 200 }} />
        <Button variant="text" color="primary" size="small" onClick={() => { try { localStorage.setItem(REMINDER_KEY, JSON.stringify(reminder)) } catch (err) { void err } }}>Save reminder</Button>
        <Button variant="contained" color="primary" onClick={save}>{saved ? 'Saved!' : 'Save changes'}</Button>
      </Box>
    </Box>
  )
}
