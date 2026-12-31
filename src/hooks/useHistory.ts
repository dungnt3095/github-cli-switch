import { useEffect, useState } from 'react';
import { api, type Commit } from '@/lib/api';
import type { WorkTree } from './useWorkTree';

/** Lịch sử của `revision` (rỗng là mọi nhánh), đọc lại khi HEAD đổi hoặc sau thao tác. */
export function useHistory(work: WorkTree, revision: string) {
  const { dir, version } = work;
  const head = work.status?.head;
  const [found, setFound] = useState<{ dir: string; commits: Commit[] } | null>(null);
  useEffect(() => {
    let alive = true;
    if (dir && head) {
      api
        .historyLog(dir, revision)
        .then((commits) => alive && setFound({ dir, commits }))
        .catch(() => alive && setFound({ dir, commits: [] }));
    }
    return () => {
      alive = false;
    };
  }, [dir, head, revision, version]);
  return found && found.dir === dir ? found.commits : [];
}
