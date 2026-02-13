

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
  const wrapSelection = useCallback((tokenStart: string, tokenEnd: string) => {
    const el = ref.current;
    if (!el || !onChange) return;
    const { selectionStart, selectionEnd } = el;
    const hasSelection = selectionEnd > selectionStart;
    const before = value.slice(0, selectionStart);
    const selected = value.slice(selectionStart, selectionEnd);
    const after = value.slice(selectionEnd);
    const next = hasSelection ? before + tokenStart + selected + tokenEnd + after : before + tokenStart + tokenEnd + after;
    const caretPos = hasSelection ? selectionStart + tokenStart.length + selected.length + tokenEnd.length : selectionStart + tokenStart.length;
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(caretPos, caretPos);
      autoResize();
    });
  }, [value, onChange, autoResize]);
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const meta = e.ctrlKey || e.metaKey;
    if (!meta) return;
    const k = e.key.toLowerCase();
    if (k === 'b') {
      e.preventDefault();
      wrapSelection('**', '**');
    } else if (k === 'i') {
      e.preventDefault();
      wrapSelection('*', '*');
    } else if (k === 'h') {
      e.preventDefault();
      wrapSelection('==', '==');
    }
  }, [wrapSelection]);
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
        onKeyDown={handleKeyDown}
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
