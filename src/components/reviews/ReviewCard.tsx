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
    <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Avatar
            variant="rounded"
            sx={{
              width: 40,
              height: 56,
              borderRadius: 1.5,
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              fontWeight: 600,
              flexShrink: 0,
            }}
          >
            {review.book_title.slice(0, 1).toUpperCase()}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            {showAuthor ? (
              <Typography
                variant="h6"
                component="h2"
                sx={{ fontFamily: '"Literata", Georgia, serif', fontWeight: 600, lineHeight: 1.3 }}
              >
                {review.book_title}
              </Typography>
            ) : (
              <Typography
                variant="h6"
                component={RouterLink}
                to={`/reviews/${review.id}`}
                color="primary"
                sx={{
                  fontFamily: '"Literata", Georgia, serif',
                  fontWeight: 600,
                  lineHeight: 1.3,
                  textDecoration: 'none',
                  display: 'block',
                  '&:hover': { textDecoration: 'underline' },
                }}
              >
                {review.book_title}
              </Typography>
            )}
            <Typography variant="body2" color="text.secondary">
              {review.author} · {review.genre}
            </Typography>
            <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
              <StarRating value={review.rating} readonly />
              {review.mood && (
                <Typography variant="caption" color="text.secondary" title="Mood">
                  {moodMap[review.mood] ?? review.mood}
                </Typography>
              )}
              <Chip label={bookLangLabel} size="small" variant="outlined" />
              <Chip
                label={reviewLangLabel}
                size="small"
                color="secondary"
                variant="outlined"
              />
            </Box>
            {review.date_finish && (
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                Finished {formatDate(review.date_finish)}
              </Typography>
            )}
          </Box>
        </Box>
        <Box className="prose prose-sm" sx={{ mt: 1.5, '& p': { margin: 0 }, '& p + p': { mt: 1 } }}>
          <ReactMarkdown>{text}</ReactMarkdown>
        </Box>
        {excerpt && review.review_text.length > 200 && (
          <Typography
            component={RouterLink}
            to={`/reviews/${review.id}`}
            variant="body2"
            color="primary"
            sx={{ mt: 1, display: 'inline-block' }}
          >
            Read more
          </Typography>
        )}
        {review.is_public && (
          <Chip label="Public" size="small" color="primary" sx={{ mt: 1, borderRadius: 1 }} />
        )}
      </CardContent>
    </Card>
  )
}
