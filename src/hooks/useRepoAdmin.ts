import { useState } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/i18n/useI18n';
import { api, type Repo } from '@/lib/api';
import type { RepoFields } from '@/lib/api/repoAdmin';
import type { Fail } from './useNotify';
import { useRemote } from './useRemote';

export type AdminProps = { repo: Repo; login: string; onPatch: (repo: Repo) => void; fail: Fail };

export function useRepoAdmin({ repo, login, onPatch, fail }: AdminProps) {
  const { t } = useI18n();
  const to = { repo: repo.fullName, login };
  const info = useRemote(`${login} ${repo.fullName}`, () => api.adminInfo(to), fail);
  const [busy, setBusy] = useState(false);

  const update = async (patch: Partial<RepoFields>) => {
    setBusy(true);
    try {
      await api.adminUpdate(to, patch);
      const next = { ...repo };
      if (patch.description !== undefined) next.description = patch.description;
      if (patch.visibility !== undefined) next.private = patch.visibility !== 'public';
      if (patch.archived !== undefined) next.archived = patch.archived;
      onPatch(next);
      toast.success(t('repoSaved'));
      await info.reload();
    } catch (error) {
      fail(error);
    }
    setBusy(false);
  };

  return { ...info, to, busy, update };
}
