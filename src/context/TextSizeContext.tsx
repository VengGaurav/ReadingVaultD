import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'

export type TextSize = 'small' | 'medium' | 'large'

const DEFAULT_SIZE: TextSize = 'medium'

const TextSizeContext = createContext<{
  textSize: TextSize
  setTextSize: (size: TextSize) => void
  resetTextSize: () => void
} | undefined>(undefined)

export function TextSizeProvider({ children }: { children: ReactNode }) {
  const [textSize, setTextSize] = useState<TextSize>(DEFAULT_SIZE)

  const resetTextSize = () => setTextSize(DEFAULT_SIZE)

  return (
    <TextSizeContext.Provider value={{ textSize, setTextSize, resetTextSize }}>
      {children}
    </TextSizeContext.Provider>
  )
}

export function useTextSize() {
  const ctx = useContext(TextSizeContext)
  if (!ctx) throw new Error('useTextSize must be used within TextSizeProvider')
  return ctx
}
