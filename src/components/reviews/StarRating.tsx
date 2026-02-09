import { IconButton } from '@mui/material'
import StarIcon from '@mui/icons-material/Star'
import StarBorderIcon from '@mui/icons-material/StarBorder'

type Props = { value: number; onChange?: (n: number) => void; readonly?: boolean }

export function StarRating({ value, onChange, readonly }: Props) {
  return (
    <span role={readonly ? 'img' : undefined} aria-label={`Rating: ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <IconButton
          key={star}
          size="small"
          disabled={readonly}
          onClick={() => onChange?.(star)}
          sx={{ color: star <= value ? 'primary.main' : 'action.disabled', p: 0.25 }}
          aria-label={readonly ? undefined : `Rate ${star} stars`}
        >
          {star <= value ? <StarIcon fontSize="small" /> : <StarBorderIcon fontSize="small" />}
        </IconButton>
      ))}
    </span>
  )
}
