import { useCallback, useEffect, useState } from 'react';
import { api, type Note } from '@/lib/api';

/** File .md trong thư mục ghi chú; đọc lại khi quay về cửa sổ. */
export function useNoteFiles(dir: string | null) {
  const [found, setFound] = useState<{ dir: string; files: Note[]; error?: unknown } | null>(null);
  const reload = useCallback(async (target: string) => {
    try {
      setFound({ dir: target, files: await api.notesList(target) });
    } catch (error) {
      setFound({ dir: target, files: [], error });
    }
  }, []);
  useEffect(() => {
    if (!dir) return;
    const refresh = () => reload(dir);
    const first = setTimeout(refresh, 0);
    window.addEventListener('focus', refresh);
    return () => {
      clearTimeout(first);
      window.removeEventListener('focus', refresh);
    };
  }, [dir, reload]);
  const current = found && found.dir === dir ? found : null;
  return { files: current?.files ?? null, error: current?.error, reload };
}
