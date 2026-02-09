import type { Review } from '../types/database'
import { formatDate } from './utils'

export function exportReviewAsText(review: Review): string {
  const lines = [
    `${review.book_title}`,
    `by ${review.author}`,
    `${review.genre} · ${review.rating}/5 ★`,
    review.date_finish ? `Finished: ${formatDate(review.date_finish)}` : '',
    '',
    '---',
    '',
    review.review_text,
  ]
  if (review.memory_notes) {
    lines.push('', '---', '', 'Personal memory:', review.memory_notes)
  }
  if (review.life_phase_tags?.length) {
    lines.push('', 'Life phase: ' + review.life_phase_tags.join(', '))
  }
  return lines.filter(Boolean).join('\n')
}

export function downloadAsText(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
