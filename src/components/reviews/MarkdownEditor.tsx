import { useState } from 'react'
import { Box, Tabs, Tab, TextField } from '@mui/material'
import ReactMarkdown from 'react-markdown'

type Props = {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  minHeight?: number
}

export function MarkdownEditor({ value, onChange, placeholder = 'Write in Markdown…', minHeight = 200 }: Props) {
  const [tab, setTab] = useState(0)

  return (
    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 40 }}>
        <Tab label="Write" sx={{ minHeight: 40, textTransform: 'none' }} />
        <Tab label="Preview" sx={{ minHeight: 40, textTransform: 'none' }} />
      </Tabs>
      <Box sx={{ p: 1.5 }}>
        {tab === 0 ? (
          <TextField
            multiline
            fullWidth
            minRows={6}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            variant="standard"
            InputProps={{ disableUnderline: true }}
            sx={{ '& .MuiInputBase-root': { fontFamily: 'monospace', fontSize: '0.875rem' }, minHeight }}
          />
        ) : (
          <Box className="prose" sx={{ minHeight, fontSize: '0.875rem', color: 'text.primary' }}>
            {value ? <ReactMarkdown>{value}</ReactMarkdown> : <Box component="span" sx={{ color: 'text.disabled' }}>{placeholder}</Box>}
          </Box>
        )}
      </Box>
    </Box>
  )
}
