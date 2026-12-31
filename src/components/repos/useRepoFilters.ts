import { useState } from 'react';
import { useRepoMarks } from '@/hooks/useRepoMarks';
import type { Repo } from '@/lib/api';
import { readStored, writeStored } from '@/lib/storage';

export type TabId = 'all' | 'favorite' | 'recent';
export type FilterId = 'all' | 'private' | 'public' | 'fork' | 'archived';
export type SortId = 'pushed' | 'name';

const matches: Record<FilterId, (r: Repo) => boolean> = {
  all: () => true,
  private: (r) => r.private,
  public: (r) => !r.private,
  fork: (r) => r.fork,
  archived: (r) => r.archived,
};

export function useRepoFilters(repos: Repo[]) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<TabId>('all');
  const [filter, setFilter] = useState<FilterId>('all');
  const [sort, setSortState] = useState<SortId>(() => readStored('sort', 'pushed'));
  const { favorites, recent, toggleFavorite } = useRepoMarks();

  const inTab = (r: Repo) =>
    tab === 'all' || (tab === 'favorite' ? favorites.has(r.fullName) : recent.includes(r.fullName));
  const q = query.trim().toLowerCase();
  const shown = repos.filter(
    (r) => inTab(r) && matches[filter](r) && `${r.fullName} ${r.description || ''}`.toLowerCase().includes(q),
  );
  if (tab === 'recent') shown.sort((a, b) => recent.indexOf(a.fullName) - recent.indexOf(b.fullName));
  else {
    if (sort === 'name') shown.sort((a, b) => a.fullName.localeCompare(b.fullName));
    // Repo đã ghim lên đầu.
    shown.sort((a, b) => Number(favorites.has(b.fullName)) - Number(favorites.has(a.fullName)));
  }

  const setSort = (next: SortId) => {
    writeStored('sort', next);
    setSortState(next);
  };

  return { query, setQuery, tab, setTab, filter, setFilter, sort, setSort, favorites, toggleFavorite, shown };
}
