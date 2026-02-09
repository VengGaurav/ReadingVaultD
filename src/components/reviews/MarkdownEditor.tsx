import { useState } from 'react'
import { Box, Tabs, Tab, Button } from '@mui/material'
import { ReviewBox } from './ReviewBox'


type Props = {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  minHeight?: number;
}

export function MarkdownEditor({ value, onChange, placeholder, minHeight }: Props) {
  const [tab, setTab] = useState(0);
  return (
    <Box>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 40 }}>
        <Tab label="Write" sx={{ minHeight: 40, textTransform: 'none' }} />
        <Tab label="Preview" sx={{ minHeight: 40, textTransform: 'none' }} />
      </Tabs>
      <Box sx={{ p: 1.5 }}>
        {tab === 0 ? (
          <ReviewBox
            value={value}
            onChange={onChange}
            editable
            minHeight={minHeight ?? 200}
            placeholder={placeholder}
          />
        ) : (
          <ReviewBox
            value={value}
            editable={false}
            minHeight={minHeight ?? 200}
            placeholder={placeholder}
          />
        )}
      </Box>
    </Box>
  );
}
