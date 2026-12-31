import { useMemo } from 'react';
import type { Commit } from '@/lib/api';
import { layoutGraph } from '@/lib/graph';

/** Bố cục đồ thị và bộ lọc commit theo từ khoá. */
export function useCommitSearch(commits: Commit[], query: string) {
  const layout = useMemo(() => layoutGraph(commits), [commits]);
  const q = query.trim().toLowerCase();
  const matches = (c: Commit) => `${c.hash} ${c.subject} ${c.author}`.toLowerCase().includes(q);
  return { layout, searching: q !== '', matches };
}
