import { useRef, useState, type KeyboardEvent } from 'react';
import { applyMark, type MarkAction } from '@/lib/markdown.js';

export type Mode = 'edit' | 'split' | 'preview';

export function useMarkdownEditor(
  content: string,
  onChange: (content: string) => void,
  onSave: () => void,
  initial: Mode,
) {
  const area = useRef<HTMLTextAreaElement>(null);
  const [mode, setMode] = useState<Mode>(initial);
  const mark = (action: MarkAction) => {
    const element = area.current;
    if (!element) return;
    const next = applyMark(content, element.selectionStart, element.selectionEnd, action);
    onChange(next.text);
    // Đợi React ghi giá trị mới rồi mới đặt lại vùng chọn.
    requestAnimationFrame(() => {
      element.focus();
      element.setSelectionRange(next.start, next.end);
    });
  };
  const keys = (event: KeyboardEvent) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      onSave();
    }
  };
  return { area, mode, setMode, mark, keys };
}
