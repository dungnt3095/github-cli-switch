import { useState } from 'react';
import type { Repo } from '@/lib/api';
import { readStored, writeStored } from '@/lib/storage';

export type FilterId = 'all' | 'favorite' | 'private' | 'public' | 'fork' | 'archived';
export type SortId = 'pushed' | 'name';

export function useRepoFilters(repos: Repo[]) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterId>('all');
  const [sort, setSortState] = useState<SortId>(() => readStored('sort', 'pushed'));
  const [favorites, setFavorites] = useState(() => new Set(readStored<string[]>('favorites', [])));

  const matches: Record<FilterId, (r: Repo) => boolean> = {
    all: () => true,
    favorite: (r) => favorites.has(r.fullName),
    private: (r) => r.private,
    public: (r) => !r.private,
    fork: (r) => r.fork,
    archived: (r) => r.archived,
  };
  const q = query.trim().toLowerCase();
  const shown = repos.filter(
    (r) => matches[filter](r) && `${r.fullName} ${r.description || ''}`.toLowerCase().includes(q),
  );
  if (sort === 'name') shown.sort((a, b) => a.fullName.localeCompare(b.fullName));
  // Repo đã ghim lên đầu.
  shown.sort((a, b) => Number(favorites.has(b.fullName)) - Number(favorites.has(a.fullName)));

  const setSort = (next: SortId) => {
    writeStored('sort', next);
    setSortState(next);
  };
  const toggleFavorite = (name: string) => {
    const next = new Set(favorites);
    if (!next.delete(name)) next.add(name);
    writeStored('favorites', [...next]);
    setFavorites(next);
  };

  return { query, setQuery, filter, setFilter, sort, setSort, favorites, toggleFavorite, shown };
}
