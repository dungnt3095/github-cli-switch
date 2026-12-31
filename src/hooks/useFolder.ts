import { useCallback, useEffect, useState } from 'react';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';
import { folderOf, setFolder } from '@/lib/storage';
import type { Fail } from './useNotify';

/** Thư mục trên máy của repo đang chọn. */
export function useFolder(repo: string | null, fail: Fail) {
  const { t } = useI18n();
  const [found, setFound] = useState<{ repo: string; dir: string | null } | null>(null);
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let alive = true;
    if (repo) {
      folderOf(repo)
        .then((dir) => alive && setFound({ repo, dir }))
        .catch(fail);
    }
    return () => {
      alive = false;
    };
  }, [repo, version, fail]);

  const choose = async () => {
    if (!repo) return;
    try {
      const picked = await api.pickFolder(t('chooseFolder'), null);
      if (!picked) return;
      await api.checkClone(picked, repo);
      setFolder(repo, picked);
      refresh();
    } catch (error) {
      fail(error);
    }
  };

  // Kết quả của repo trước thì bỏ qua.
  return { folder: found && found.repo === repo ? found.dir : null, choose, refresh };
}
