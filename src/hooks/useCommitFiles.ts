import { useEffect, useState } from 'react';
import { api, type Change } from '@/lib/api';
import type { WorkTree } from './useWorkTree';

/** Các file một commit đã sửa; rỗng khi không chọn commit nào hoặc đang tải. */
export function useCommitFiles(work: WorkTree, hash: string | null) {
  const { dir } = work;
  const [found, setFound] = useState<{ hash: string; files: Change[] } | null>(null);
  useEffect(() => {
    if (!dir || !hash) return;
    let alive = true;
    api
      .commitFiles(dir, hash)
      .then((files) => alive && setFound({ hash, files }))
      .catch(() => alive && setFound({ hash, files: [] }));
    return () => {
      alive = false;
    };
  }, [dir, hash]);
  return found && found.hash === hash ? found.files : [];
}
