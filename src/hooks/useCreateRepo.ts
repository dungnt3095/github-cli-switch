import { useState } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/i18n/useI18n';
import { api, type Profile } from '@/lib/api';
import { cloneParent, setFolder } from '@/lib/storage';
import { runGh } from '@/lib/terminal/gh';
import type { Fail } from './useNotify';

export type CreateRequest = { login: string; profile?: Profile; parent: string };
export type NewRepo = {
  mode: 'new' | 'folder';
  name: string;
  description: string;
  isPublic: boolean;
  readme: boolean;
  clone: boolean;
  folder: string;
  /** File nhạy cảm đã được người dùng xem và đồng ý đưa lên. */
  accepted: string[];
};

const argvFor = (repo: NewRepo) => [
  'gh',
  'repo',
  'create',
  repo.name,
  repo.isPublic ? '--public' : '--private',
  ...(repo.description ? ['--description', repo.description] : []),
  ...(repo.mode === 'folder'
    ? ['--source', repo.folder, '--remote', 'origin', '--push']
    : [...(repo.readme ? ['--add-readme'] : []), ...(repo.clone ? ['--clone'] : [])]),
];

export function useCreateRepo(fail: Fail, reload: () => Promise<void>) {
  const { t } = useI18n();
  const [request, setRequest] = useState<CreateRequest | null>(null);

  const open = async (login: string, profile?: Profile) => {
    try {
      setRequest({ login, profile, parent: cloneParent.get() || (await api.homeDir()) });
    } catch (error) {
      fail(error);
    }
  };

  const create = async (repo: NewRepo) => {
    if (!request) return;
    const { login, profile } = request;
    setRequest(null);
    try {
      if (repo.mode === 'folder') await api.prepareFolder(repo.folder, profile ?? null, repo.accepted);
      const cwd = repo.mode === 'folder' ? repo.folder : repo.folder || request.parent;
      const code = await runGh({ argv: argvFor(repo), cwd, login, loginWindowTitle: t('loginWindow') });
      if (code !== 0) return;
      const fullName = repo.name.includes('/') ? repo.name : `${login}/${repo.name}`;
      if (repo.mode === 'folder') setFolder(fullName, repo.folder);
      else if (repo.clone) {
        const dir = await api.joinPath(cwd, repo.name.split('/').pop()!);
        setFolder(fullName, dir);
        cloneParent.set(cwd);
        if (profile) await api.setIdentity(dir, profile);
      }
      toast.success(t('created', fullName));
      await reload();
    } catch (error) {
      fail(error);
    }
  };

  return { request, open, create, cancel: () => setRequest(null) };
}
