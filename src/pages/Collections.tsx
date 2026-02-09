import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Box, Typography, TextField, Button, List, ListItemButton, ListItemText, Paper } from '@mui/material'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { Collection } from '../types/database'

export function Collections() {
  const { user } = useAuth()
  const [collections, setCollections] = useState<Collection[]>([])
  const [loading, setLoading] = useState(true)
  const [newName, setNewName] = useState('')

  useEffect(() => {
    if (!user) return
    const run = async () => {
      const { data } = await supabase.from('collections').select('*').eq('user_id', user.id).order('name')
      setCollections(data ?? [])
      setLoading(false)
    }
    run()
  }, [user])

  const addCollection = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !newName.trim()) return
    const slug = newName.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    if (!slug) return
    const { error } = await supabase.from('collections').insert({ user_id: user.id, name: newName.trim(), slug })
    if (!error) {
      setNewName('')
      const { data } = await supabase.from('collections').select('*').eq('user_id', user.id).order('name')
      setCollections(data ?? [])
    }
  }

  if (!user) return null

  return (
    <Box>
      <Typography variant="h4" component="h1" sx={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600 }}>
        Collections
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Group reviews (e.g. Self-help, Exam prep, Favorites).</Typography>

      <Box component="form" onSubmit={addCollection} sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField placeholder="Collection name" value={newName} onChange={(e) => setNewName(e.target.value)} size="small" sx={{ minWidth: { xs: '100%', sm: 200 } }} />
        <Button type="submit" variant="contained" color="primary">Add</Button>
      </Box>

      {loading ? (
        <Typography color="text.secondary" sx={{ mt: 2 }}>Loading…</Typography>
      ) : collections.length === 0 ? (
        <Typography color="text.secondary" sx={{ mt: 2 }}>No collections yet. Create one above.</Typography>
      ) : (
        <List sx={{ mt: 2 }}>
          {collections.map((c) => (
            <Paper key={c.id} variant="outlined" sx={{ mb: 1 }}>
              <ListItemButton component={RouterLink} to={`/collections/${c.slug}`}>
                <ListItemText primary={c.name} />
              </ListItemButton>
            </Paper>
          ))}
        </List>
      )}
    </Box>
  )
}
