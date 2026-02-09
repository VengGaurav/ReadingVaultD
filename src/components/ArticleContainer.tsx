import React from 'react'
import { useTextSize } from '../context/TextSizeContext'

export function ArticleContainer({ children, style = {} }: { children: React.ReactNode, style?: React.CSSProperties }) {
  const { textSize } = useTextSize()
  const fontSizeMap = {
    small: '1rem',
    medium: '1.13rem',
    large: '1.35rem',
  }
  const lineHeightMap = {
    small: 1.8,
    medium: 1.88,
    large: 1.9,
  }
  const getFontSize = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 600) {
      return textSize === 'large' ? '1.13rem' : textSize === 'small' ? '0.92rem' : '1rem'
    }
    if (typeof window !== 'undefined' && window.innerWidth < 900) {
      return textSize === 'large' ? '1.18rem' : textSize === 'small' ? '1rem' : '1.13rem'
    }
    return fontSizeMap[textSize]
  }
  const getLineHeight = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 600) {
      return textSize === 'large' ? 1.8 : textSize === 'small' ? 1.7 : 1.75
    }
    if (typeof window !== 'undefined' && window.innerWidth < 900) {
      return textSize === 'large' ? 1.88 : textSize === 'small' ? 1.8 : 1.85
    }
    return lineHeightMap[textSize]
  }

  return (
    <article
      className="article-container"
      style={{
        maxWidth: 720,
        margin: '0 auto',
        padding: '0 1.5rem',
        boxSizing: 'border-box',
        fontSize: getFontSize(),
        lineHeight: getLineHeight(),
        wordBreak: 'break-word',
        whiteSpace: 'pre-wrap',
        overflowWrap: 'break-word',
        background: 'transparent',
        textAlign: 'left',
        ...style,
      }}
    >
      {children}
    </article>
  )
}
