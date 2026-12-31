import { useState } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/i18n/useI18n';
import { api, type Profile } from '@/lib/api';
import { cloneParent, setFolder } from '@/lib/storage';
import { runGh } from '@/lib/terminal/gh';
import type { Fail } from './useNotify';

export type CloneRequest = { repo: string; login: string; profile?: Profile; parent: string };

export function useClone(fail: Fail, onCloned: () => void) {
  const { t } = useI18n();
  const [request, setRequest] = useState<CloneRequest | null>(null);

  const prepare = async (repo: string, login: string, profile?: Profile) => {
    try {
      setRequest({ repo, login, profile, parent: cloneParent.get() || (await api.homeDir()) });
    } catch (error) {
      fail(error);
    }
  };

  const clone = async (parent: string, name: string) => {
    if (!request) return;
    const { repo, login, profile } = request;
    setRequest(null);
    try {
      const dir = await api.joinPath(parent, name);
      const argv = ['gh', 'repo', 'clone', repo, dir];
      const code = await runGh({ argv, cwd: parent, login, loginWindowTitle: t('loginWindow') });
      if (code !== 0) return;
      cloneParent.set(parent);
      setFolder(repo, dir);
      if (profile) await api.setIdentity(dir, profile);
      toast.success(t('clonedTo', dir));
      onCloned();
    } catch (error) {
      fail(error);
    }
  };

  return { request, prepare, clone, cancel: () => setRequest(null) };
}
