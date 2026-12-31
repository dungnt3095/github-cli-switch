import { useMemo, useState } from 'react';
import { filterBranches } from '@/lib/branches';
import { buildTree, parentsOf, treeRows } from '@/lib/fileTree';

/** Cây thư mục đóng/mở; đang tìm thì thành danh sách file khớp. */
export function useFileTree(files: string[], selected: string | null) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(() => new Set(selected ? parentsOf(selected) : []));
  const tree = useMemo(() => buildTree(files), [files]);
  const rows = useMemo(() => {
    if (!query.trim()) return { shown: treeRows(tree, open), hidden: 0 };
    const found = filterBranches(files, [], query);
    return {
      shown: found.local.map((path: string) => ({ name: path, path, depth: 0, dir: false })),
      hidden: found.hidden,
    };
  }, [files, tree, open, query]);
  const toggle = (path: string) => {
    const next = new Set(open);
    if (!next.delete(path)) next.add(path);
    setOpen(next);
  };
  return { query, setQuery, open, toggle, ...rows };
}
