import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { api, type Note } from '@/lib/api';

/** File .md trong thư mục ghi chú; đọc lại khi quay về cửa sổ. */
export function useNoteFiles(dir: string | null) {
  const [found, setFound] = useState<{ dir: string; files: Note[]; error?: unknown } | null>(null);
  const active = useRef(dir);
  const request = useRef<symbol | null>(null);
  const reload = useCallback(async (target: string) => {
    // Một lượt lưu ở thư mục cũ có thể kết thúc sau khi đã chuyển thư mục.
    if (target !== active.current) return;
    const id = Symbol();
    request.current = id;
    try {
      const files = await api.notesList(target);
      if (id === request.current) setFound({ dir: target, files });
    } catch (error) {
      if (id === request.current) setFound({ dir: target, files: [], error });
    }
  }, []);
  useLayoutEffect(() => {
    active.current = dir;
    if (!dir) return;
    const refresh = () => reload(dir);
    const first = setTimeout(refresh, 0);
    window.addEventListener('focus', refresh);
    return () => {
      active.current = null;
      request.current = null;
      clearTimeout(first);
      window.removeEventListener('focus', refresh);
    };
  }, [dir, reload]);
  const current = found && found.dir === dir ? found : null;
  return { files: current?.files ?? null, error: current?.error, reload };
}
