import { useState } from 'react';

export type Hit = { kind: 'repo' | 'branch' | 'commit'; id: string; label: string; extra: string };

/** Lọc kết quả theo từ khoá, tối đa 30 dòng. */
export function useSearch(hits: Hit[]) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const found = hits.filter((h) => `${h.label} ${h.extra}`.toLowerCase().includes(q)).slice(0, 30);
  return { query, setQuery, found };
}
