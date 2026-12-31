import { useSearchPalette } from '@/hooks/useSearchPalette';
import type { View } from '@/hooks/useView';
import type { WorkTree } from '@/hooks/useWorkTree';
import type { Repo } from '@/lib/api';
import { SearchDialog } from './SearchDialog';

type Props = {
  repos: Repo[];
  work: WorkTree;
  onRepo: (repo: Repo) => void;
  onView: (patch: Partial<View>) => void;
  onClose: () => void;
};

/** Ctrl+K: tìm repo, và nhánh, commit của repo đang mở. */
export function SearchPalette({ repos, work, onRepo, onView, onClose }: Props) {
  const { hits, pick } = useSearchPalette({ repos, work, onRepo, onView, onClose });
  return <SearchDialog hits={hits} onPick={pick} onClose={onClose} />;
}
