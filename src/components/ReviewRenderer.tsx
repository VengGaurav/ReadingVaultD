import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

type ReviewRendererProps = {
  value: string;
  minHeight?: number;
  boxed?: boolean;
  fontFamily?: string;
  fontSize?: string;
  lineHeight?: number;
  color?: string;
  padding?: number;
};

export function ReviewRenderer({ value, minHeight, boxed = false, fontFamily = 'monospace', fontSize = '1.13rem', lineHeight = 1.88, color = '#e0e0e0', padding = 12 }: ReviewRendererProps) {
  return (
    <article
      style={{
        fontFamily,
        fontSize,
        lineHeight,
        color,
        minHeight,
        width: '100%',
        background: 'none',
        margin: 0,
        padding,
        boxSizing: 'border-box',
        maxWidth: boxed ? 700 : undefined,
        borderRadius: boxed ? 16 : undefined,
        backgroundColor: boxed ? '#181a2a' : undefined,
      }}
      aria-label="Review content"
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml={false}
        components={{
          p: (props) => <p style={{margin: '0 0 1.2em 0', lineHeight, fontSize, fontFamily, color}} {...props} />,
          strong: (props) => <strong style={{fontWeight: 700, color}} {...props} />,
          em: (props) => <em style={{fontStyle: 'italic', color}} {...props} />,
          blockquote: (props) => <blockquote style={{margin: '0 0 1.2em 0', paddingLeft: 16, borderLeft: '3px solid #aaa', color: '#aaa', fontStyle: 'italic', background: 'none'}} {...props} />,
          ul: (props) => <ul style={{margin: '0 0 1.2em 1.2em', padding: 0, fontSize, fontFamily, color}} {...props} />,
          ol: (props) => <ol style={{margin: '0 0 1.2em 1.2em', padding: 0, fontSize, fontFamily, color}} {...props} />,
          li: (props) => <li style={{marginBottom: 4, lineHeight}} {...props} />,
          br: () => <br />,
          mark: (props) => <mark style={{ backgroundColor: '#ffe066', color: '#000', padding: '0 2px', borderRadius: 2 }} {...props} />,
        }}
      >
        {value.replace(/==([^=]+)==/g, '<mark>$1</mark>')}
      </ReactMarkdown>
    </article>
  )
}
