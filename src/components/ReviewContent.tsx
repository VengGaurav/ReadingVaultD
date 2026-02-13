import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useTextSize } from '../context/TextSizeContext'

export function ReviewContent({ value, minHeight, boxed = false }: { value: string, minHeight?: number, boxed?: boolean }) {
  const { textSize } = useTextSize()
  // Responsive font size and line-height
  const fontSizeMap = {
    small: '1rem',
    medium: '1.13rem',
    large: '1.35rem',
  }
  const lineHeightMap = {
    small: 1.7,
    medium: 1.88,
    large: 2.05,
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
      return textSize === 'large' ? 1.7 : textSize === 'small' ? 1.5 : 1.6
    }
    if (typeof window !== 'undefined' && window.innerWidth < 900) {
      return textSize === 'large' ? 1.8 : textSize === 'small' ? 1.7 : 1.75
    }
    return lineHeightMap[textSize]
  }
  return (
    <div
      className={boxed ? 'article-container review-preview-box' : 'article-container'}
      style={{
        minHeight,
        fontSize: getFontSize(),
        lineHeight: getLineHeight(),
        wordBreak: 'break-word',
        whiteSpace: 'pre-wrap',
        overflowWrap: 'break-word',
        maxWidth: 760,
        width: '100%',
        margin: '0 auto',
        padding: 24,
        boxSizing: 'border-box',
        background: boxed ? '#181a2a' : 'transparent',
        border: boxed ? '1.5px solid #333' : undefined,
        borderRadius: boxed ? 6 : undefined,
      }}
    >
      <div
        className="review-content"
        style={{
          width: '100%',
          maxWidth: '100%',
          overflowWrap: 'break-word',
          wordBreak: 'break-word',
          whiteSpace: 'pre-wrap',
          boxSizing: 'border-box',
        }}
      >
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          skipHtml={false}
          components={{
            p: (props) => <p style={{ marginBottom: '0.7em', maxWidth: '100%', overflowWrap: 'break-word' }} {...props} />,
            strong: (props) => <strong style={{ fontWeight: 700, color: '#fff' }} {...props} />,
            em: (props) => <em style={{ fontStyle: 'italic', color: '#ffe066' }} {...props} />,
            blockquote: (props) => <blockquote style={{ borderLeft: '4px solid #ffe066', background: '#23243a', paddingLeft: '1.2em', marginLeft: 0, color: '#ffe066', fontStyle: 'italic', marginBottom: '1.5em', maxWidth: '100%', overflowWrap: 'break-word' }} {...props} />,
            li: (props) => <li style={{ maxWidth: '100%', overflowWrap: 'break-word' }} {...props} />,
            mark: (props) => <mark style={{ backgroundColor: '#ffe066', color: '#000', padding: '0 2px', borderRadius: 2 }} {...props} />,
          }}
        >
          {value.replace(/==([^=]+)==/g, '<mark>$1</mark>')}
        </ReactMarkdown>
      </div>
    </div>
  )
}
