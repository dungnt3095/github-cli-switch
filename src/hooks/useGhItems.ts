import { useEffect, useState } from 'react';
import { api, type GhItem, type GhKind } from '@/lib/api';

export function useGhItems(kind: GhKind, repo: string, login: string, version: number) {
  const key = [kind, repo, login, version].join('\n');
  const [found, setFound] = useState<{ key: string; items?: GhItem[]; error?: unknown } | null>(null);
  useEffect(() => {
    let alive = true;
    api
      .ghItems(kind, repo, login)
      .then((items) => alive && setFound({ key, items }))
      .catch((error) => alive && setFound({ key, error }));
    return () => {
      alive = false;
    };
  }, [kind, repo, login, key]);
  const current = found?.key === key ? found : null;
  return { items: current?.items, error: current?.error };
}
