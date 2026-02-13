

import React, { useEffect, useRef, useCallback } from 'react';
import './ReviewBox.css';

interface ReviewBoxProps {
  value: string;
  editable?: boolean;
  onChange?: (v: string) => void;
  placeholder?: string;
  minHeight?: number;
}

export function ReviewBox({
  value,
  editable = false,
  onChange,
  placeholder = '',
  minHeight = 120,
}: ReviewBoxProps) {
  // Only minHeight and resize are dynamic, rest is in CSS
  const dynamicStyle: React.CSSProperties = {
    minHeight,
    resize: editable ? 'vertical' : undefined,
    overflow: 'hidden',
  };

  const ref = useRef<HTMLTextAreaElement | null>(null);
  const autoResize = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.max(minHeight, el.scrollHeight) + 'px';
  }, [minHeight]);
  useEffect(() => {
    autoResize();
  }, [value, autoResize]);
  if (editable) {
    return (
      <textarea
        ref={ref}
        className="review-content"
        style={dynamicStyle}
        aria-label="Write your review"
        spellCheck={true}
        placeholder={placeholder}
        value={value}
        onInput={autoResize}
        onChange={e => onChange?.(e.target.value)}
      />
    );
  }
  return (
    <div
      className="review-content"
      style={dynamicStyle}
      aria-label="Review content"
      tabIndex={0}
    >
      {value || <span style={{ color: '#888' }}>{placeholder}</span>}
    </div>
  );
}
