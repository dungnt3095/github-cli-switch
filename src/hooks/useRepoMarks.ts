import { useSyncExternalStore } from 'react';
import { favorites, recent, toggleFavorite } from '@/lib/repoMarks';

export function useRepoMarks() {
  const pinned = useSyncExternalStore(favorites.subscribe, favorites.get);
  const opened = useSyncExternalStore(recent.subscribe, recent.get);
  return { favorites: new Set(pinned), recent: opened, toggleFavorite };
}
