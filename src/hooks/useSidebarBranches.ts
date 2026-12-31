import { useState } from 'react';
import { filterBranches } from '@/lib/branches.js';
import { useBranchActions } from './useBranchActions';
import { useNewBranch } from './useNewBranch';
import type { View } from './useView';
import type { WorkTree } from './useWorkTree';

/** Cây nhánh ở cột trái: tìm, xem lịch sử, chuyển và tạo nhánh. */
export function useSidebarBranches(work: WorkTree, view: View, onView: (patch: Partial<View>) => void) {
  const [query, setQuery] = useState('');
  const { change } = useBranchActions(work);
  const create = useNewBranch((name) => change(name, true));
  const found = filterBranches(work.status?.branches ?? [], work.status?.remoteBranches ?? [], query);
  const show = (revision: string) =>
    onView({ section: 'git', tab: 'history', revision: view.revision === revision ? '' : revision });
  return { query, setQuery, found, create, show, switchTo: (name: string) => change(name) };
}
