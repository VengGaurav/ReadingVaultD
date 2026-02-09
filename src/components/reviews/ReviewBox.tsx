

import React from 'react';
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
  };

  if (editable) {
    return (
      <div
        className="review-content"
        contentEditable
        suppressContentEditableWarning
        style={dynamicStyle}
        aria-label="Write your review"
        tabIndex={0}
        spellCheck={true}
        onInput={e => onChange?.((e.target as HTMLDivElement).innerText)}
        data-placeholder={placeholder}
      >
        {value}
      </div>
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
