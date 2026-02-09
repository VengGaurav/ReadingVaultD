import { Link as RouterLink } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { Card, CardContent, Typography, Box, Chip, Avatar } from '@mui/material'
import type { Review } from '../../types/database'
import { formatDate, MOOD_OPTIONS } from '../../lib/utils'
import { StarRating } from './StarRating'

type Props = {
  review: Review
  showAuthor?: boolean
  excerpt?: boolean
}

const moodMap = Object.fromEntries(MOOD_OPTIONS.map((m) => [m.value, m.label]))

export function ReviewCard({ review, showAuthor = false, excerpt = true }: Props) {
  const text = excerpt && review.review_text.length > 200
    ? review.review_text.slice(0, 200) + '…'
    : review.review_text

  const bookLangLabel =
    review.book_language === 'english'
      ? 'Book: English'
      : review.book_language === 'hindi'
      ? 'Book: Hindi'
      : 'Book: Marathi'

  const reviewLangLabel =
    review.review_language === 'english'
      ? 'Written in English'
      : review.review_language === 'hindi'
      ? 'Written in Hindi'
      : 'Written in Marathi'

  return (
    <Card
      variant="outlined"
      sx={{
        maxWidth: 740,
        margin: '24px auto',
        borderRadius: 2.5,
        boxShadow: 'none',
        px: 0,
        py: 0,
        background: (theme) => theme.palette.mode === 'dark' ? '#181a2a' : '#fff',
      }}
    >
      <CardContent
        sx={{
          p: { xs: 2.5, sm: 3 },
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600, fontSize: '1.25rem', lineHeight: 1.3, mb: 0.5, color: 'text.primary' }}>
              {showAuthor ? (
                <span>{review.book_title}</span>
              ) : (
                <RouterLink to={`/reviews/${review.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                  {review.book_title}
                </RouterLink>
              )}
            </Box>
            <Box sx={{ color: 'text.secondary', fontSize: '1rem', mb: 0.5 }}>{review.author} · {review.genre}</Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.5 }}>
              <StarRating value={review.rating} readonly />
              {review.mood && (
                <Box sx={{ color: 'text.secondary', fontSize: '0.95em', ml: 0.5 }}>{moodMap[review.mood] ?? review.mood}</Box>
              )}
              <Chip label={bookLangLabel} size="small" variant="outlined" sx={{ height: 22, fontSize: '0.85em' }} />
              <Chip label={reviewLangLabel} size="small" color="secondary" variant="outlined" sx={{ height: 22, fontSize: '0.85em' }} />
            </Box>
            {review.date_finish && (
              <Box sx={{ color: 'text.secondary', fontSize: '0.85em', mt: 0.5 }}>
                Finished {formatDate(review.date_finish)}
              </Box>
            )}
          </Box>
        </Box>
        <Box sx={{ mt: 1.5, mb: 1, minHeight: 60, maxWidth: 700, mx: 'auto', px: 0, py: 0 }}>
          <pre
            style={{
              fontFamily: 'monospace',
              fontSize: '1.13rem',
              lineHeight: 1.88,
              color: '#e0e0e0',
              margin: 0,
              padding: 0,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              overflowWrap: 'break-word',
              background: 'none',
              border: 'none',
              boxShadow: 'none',
              maxHeight: 90,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              WebkitMaskImage: 'linear-gradient(180deg, #000 60%, transparent 100%)',
            }}
            aria-label="Review preview"
          >{text}</pre>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
          {excerpt && review.review_text.length > 200 && (
            <RouterLink to={`/reviews/${review.id}`} style={{ color: '#1976d2', fontSize: '1em', textDecoration: 'none', padding: '2px 0' }}>
              Read more
            </RouterLink>
          )}
          {review.is_public && (
            <Chip label="Public" size="small" color="primary" variant="outlined" sx={{ borderRadius: 1, fontSize: '0.85em', height: 22 }} />
          )}
        </Box>
      </CardContent>
    </Card>
  )
}
