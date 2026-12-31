import { useEffect, useState } from 'react';
import { api, type FolderPreview } from '@/lib/api';

type Result = { dir: string; preview?: FolderPreview; error?: unknown };

/** Xem trước thư mục sẽ đưa lên, sau khi người dùng ngừng gõ một chút. */
export function useFolderPreview(dir: string) {
  const [result, setResult] = useState<Result | null>(null);
  useEffect(() => {
    if (!dir) return;
    let alive = true;
    const timer = setTimeout(() => {
      api
        .inspectFolder(dir)
        .then((preview) => alive && setResult({ dir, preview }))
        .catch((error) => alive && setResult({ dir, error }));
    }, 400);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [dir]);
  // Kết quả của đường dẫn cũ thì bỏ qua.
  return result?.dir === dir ? result : null;
}
