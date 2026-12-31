import { useCallback, useEffect, useState } from 'react';
import { api, type FileContent } from '@/lib/api';

type Loaded<V> = { key: string; value?: V; error?: unknown };

/** Đọc lại khi đổi `key` và khi quay về cửa sổ (file có thể vừa được sửa bên ngoài). */
function useLoaded<V>(key: string | null, load: () => Promise<V>) {
  const [found, setFound] = useState<Loaded<V> | null>(null);
  useEffect(() => {
    if (!key) return;
    let stale = false;
    const refresh = () =>
      load().then(
        (value) => !stale && setFound({ key, value }),
        (error) => !stale && setFound({ key, error }),
      );
    refresh();
    window.addEventListener('focus', refresh);
    return () => {
      stale = true;
      window.removeEventListener('focus', refresh);
    };
  }, [key, load]);
  return found && found.key === key ? found : null;
}

export function useCodeFiles(dir: string) {
  const load = useCallback(() => api.filesList(dir), [dir]);
  return useLoaded<string[]>(dir, load);
}

export function useCodeFile(dir: string, path: string | null) {
  const load = useCallback(() => api.filesRead(dir, path!), [dir, path]);
  return useLoaded<FileContent>(path && `${dir}\n${path}`, load);
}
