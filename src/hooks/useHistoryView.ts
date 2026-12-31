import { useState } from 'react';
import { useHistory } from './useHistory';
import type { WorkTree } from './useWorkTree';

export function useHistoryView(work: WorkTree, revision: string) {
  const [query, setQuery] = useState('');
  const [graph, setGraph] = useState(true);
  const commits = useHistory(work, revision);
  // Đổi nội dung commit cuối chỉ đúng khi đang xem đúng commit HEAD.
  const last = commits.find((c) => c.hash === work.status?.head);
  return { query, setQuery, graph, toggleGraph: () => setGraph(!graph), commits, last };
}
