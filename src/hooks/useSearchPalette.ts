import type { Repo } from '@/lib/api';
import { useHistory } from './useHistory';
import type { Hit } from './useSearch';
import type { View } from './useView';
import type { WorkTree } from './useWorkTree';

type Options = {
  repos: Repo[];
  work: WorkTree;
  onRepo: (repo: Repo) => void;
  onView: (patch: Partial<View>) => void;
  onClose: () => void;
};

/** Nguồn tìm kiếm của Ctrl+K: repo, và nhánh, commit của repo đang mở. */
export function useSearchPalette({ repos, work, onRepo, onView, onClose }: Options) {
  const commits = useHistory(work, '');
  const branches = work.status
    ? [...work.status.branches, ...work.status.remoteBranches.map((b) => `origin/${b}`)]
    : [];
  const hits: Hit[] = [
    ...repos.map((r): Hit => ({ kind: 'repo', id: r.fullName, label: r.fullName, extra: '' })),
    ...branches.map((b): Hit => ({ kind: 'branch', id: b, label: b, extra: '' })),
    ...commits.map((c): Hit => ({ kind: 'commit', id: c.hash, label: c.subject, extra: c.hash.slice(0, 7) })),
  ];
  const pick = (hit: Hit) => {
    const repo = repos.find((r) => r.fullName === hit.id);
    if (hit.kind === 'repo' && repo) {
      onRepo(repo);
      // Đang ở trang không hiện repo (Cài đặt, Snippets...) thì quay về.
      onView({ section: 'git' });
    } else if (hit.kind === 'branch') onView({ section: 'git', tab: 'history', revision: hit.id });
    else
      onView({ section: 'git', tab: 'history', revision: '', selection: { type: 'commit', hash: hit.id } });
    onClose();
  };
  return { hits, pick };
}
