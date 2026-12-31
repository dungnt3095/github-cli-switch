import type { Repo } from '@/lib/api';
import { readStored } from '@/lib/storage';
import { addRecent } from '@/lib/repoMarks';
import type { useAppController } from './useAppController';
import { useRepoMarks } from './useRepoMarks';

/** Vài repo đầu của tài khoản đang xem, repo đã có trên máy đứng trước. */
export function useAccountRepos(app: ReturnType<typeof useAppController>, query: string) {
  const { favorites, toggleFavorite } = useRepoMarks();
  const folders = readStored<Record<string, string>>('folders', {});
  const wanted = query.trim().toLowerCase();
  const found = app.accounts.repos.list
    .filter((repo) => repo.fullName.toLowerCase().includes(wanted))
    .map((repo) => ({ repo, local: repo.fullName in folders, pinned: favorites.has(repo.fullName) }))
    .sort((a, b) => Number(b.local) - Number(a.local));
  const open = (repo: Repo) => {
    addRecent(repo.fullName);
    app.accounts.setRepo(repo);
    app.change({ section: 'git' });
  };
  return {
    shown: found.slice(0, 6),
    total: found.length,
    open,
    pin: toggleFavorite,
    viewAll: () => app.change({ section: 'git' }),
  };
}
