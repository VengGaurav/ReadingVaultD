import { format, parseISO } from 'date-fns'

const GENRE_KEYWORDS: Record<string, string[]> = {
  Fiction: ['novel', 'story', 'fiction', 'tale', 'narrative'],
  'Science Fiction': ['sci-fi', 'science fiction', 'space', 'future', 'dystopia', 'cyberpunk', 'aliens'],
  Fantasy: ['fantasy', 'magic', 'dragon', 'wizard', 'quest', 'epic'],
  Romance: ['romance', 'love', 'relationship', 'dating'],
  Mystery: ['mystery', 'detective', 'thriller', 'crime', 'whodunit', 'suspense'],
  'Self-Help': ['self-help', 'self help', 'motivation', 'habits', 'productivity', 'mindset'],
  Biography: ['biography', 'memoir', 'autobiography', 'life story'],
  History: ['history', 'historical', 'war', 'ancient', 'civilization'],
  Business: ['business', 'management', 'leadership', 'startup', 'entrepreneur'],
  Psychology: ['psychology', 'psychology', 'brain', 'behavior', 'mental'],
  'Literary Fiction': ['literary', 'literature', 'classic', 'contemporary fiction'],
  Horror: ['horror', 'horror', 'ghost', 'haunted', 'supernatural'],
  'Young Adult': ['young adult', 'ya', 'teen', 'coming of age'],
  Nonfiction: ['nonfiction', 'non-fiction', 'true story', 'research'],
}

export function suggestGenre(title: string, author: string, reviewText: string): string {
  const combined = `${(title || '').toLowerCase()} ${(author || '').toLowerCase()} ${(reviewText || '').toLowerCase()}`
  let best: string | null = null
  let bestScore = 0
  for (const [genre, keywords] of Object.entries(GENRE_KEYWORDS)) {
    const score = keywords.filter((k) => combined.includes(k)).length
    if (score > bestScore) {
      bestScore = score
      best = genre
    }
  }
  return best || 'Fiction'
}

const POSITIVE_WORDS = new Set([
  'love', 'loved', 'great', 'amazing', 'wonderful', 'beautiful', 'excellent', 'fantastic',
  'inspiring', 'inspiring', 'moving', 'powerful', 'brilliant', 'enjoyed', 'recommend', 'best',
])
const NEGATIVE_WORDS = new Set([
  'hate', 'hated', 'boring', 'disappointing', 'bad', 'worst', 'waste', 'terrible', 'confusing',
])

export function getReviewSentiment(text: string): 'positive' | 'neutral' | 'negative' {
  if (!text || !text.trim()) return 'neutral'
  const lower = text.toLowerCase().replace(/[^\w\s]/g, ' ')
  const words = lower.split(/\s+/).filter(Boolean)
  let pos = 0
  let neg = 0
  for (const w of words) {
    if (POSITIVE_WORDS.has(w)) pos++
    if (NEGATIVE_WORDS.has(w)) neg++
  }
  if (pos > neg) return 'positive'
  if (neg > pos) return 'negative'
  return 'neutral'
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return ''
  try {
    return format(parseISO(dateStr), 'MMM d, yyyy')
  } catch {
    return dateStr
  }
}

export function formatDateShort(dateStr: string | null): string {
  if (!dateStr) return ''
  try {
    return format(parseISO(dateStr), 'MMM yyyy')
  } catch {
    return dateStr
  }
}

export const MOOD_OPTIONS = [
  { value: 'happy', label: '😊 Happy', key: 'happy' },
  { value: 'sad', label: '😔 Sad', key: 'sad' },
  { value: 'mindblown', label: '🤯 Mind-blown', key: 'mindblown' },
] as const

export const LIFE_PHASE_OPTIONS = [
  'College',
  'Career',
  'Difficult phase',
  'Happy phase',
  'Travel',
  'Pandemic',
  'New parent',
  'Retirement',
] as const

export const SHELF_OPTIONS = [
  { value: 'currently_reading', label: 'Currently Reading' },
  { value: 'completed', label: 'Completed' },
  { value: 'want_to_read', label: 'Want to Read' },
  { value: 'abandoned', label: 'Abandoned' },
] as const

export const GENRE_OPTIONS = [
  'Fiction',
  'Science Fiction',
  'Fantasy',
  'Romance',
  'Mystery',
  'Self-Help',
  'Biography',
  'History',
  'Business',
  'Psychology',
  'Literary Fiction',
  'Horror',
  'Young Adult',
  'Nonfiction',
] as const
