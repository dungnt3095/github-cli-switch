// Repo đã ghim và repo mở gần đây. Nằm ngoài React để cột trái và tiêu đề repo luôn khớp nhau.
import { readStored, writeStored } from './storage';

function list(key: string) {
  let value: string[] | null = null;
  const listeners = new Set<() => void>();
  const get = () => (value ??= readStored<string[]>(key, []));
  const set = (next: string[]) => {
    value = next;
    writeStored(key, next);
    listeners.forEach((listener) => listener());
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };
  return { get, set, subscribe };
}

export const favorites = list('favorites');
export const recent = list('recent');

export const toggleFavorite = (name: string) => {
  const all = favorites.get();
  favorites.set(all.includes(name) ? all.filter((item) => item !== name) : [...all, name]);
};

export const addRecent = (name: string) =>
  recent.set([name, ...recent.get().filter((item) => item !== name)].slice(0, 10));
