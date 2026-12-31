/** Giá trị dùng chung giữa nhiều nơi, đọc bằng useSyncExternalStore. */
export function createStore<V>(initial: V) {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set: (next: V) => {
      value = next;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}
