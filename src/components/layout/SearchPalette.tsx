import { useHistory } from '@/hooks/useHistory';
import type { View } from '@/hooks/useView';
import type { WorkTree } from '@/hooks/useWorkTree';
import type { Repo } from '@/lib/api';
import { SearchDialog, type Hit } from './SearchDialog';

type Props = {
  repos: Repo[];
  work: WorkTree;
  onRepo: (repo: Repo) => void;
  onView: (patch: Partial<View>) => void;
  onClose: () => void;
};

/** Ctrl+K: tìm repo, và nhánh, commit của repo đang mở. */
export function SearchPalette({ repos, work, onRepo, onView, onClose }: Props) {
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
    if (hit.kind === 'repo' && repo) onRepo(repo);
    else if (hit.kind === 'branch') onView({ section: 'git', tab: 'history', revision: hit.id });
    else
      onView({ section: 'git', tab: 'history', revision: '', selection: { type: 'commit', hash: hit.id } });
    onClose();
  };
  return <SearchDialog hits={hits} onPick={pick} onClose={onClose} />;
}
