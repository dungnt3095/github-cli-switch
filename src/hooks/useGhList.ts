import { useState } from 'react';
import type { GhKind } from '@/lib/api';
import { useGhItems } from './useGhItems';

/** Danh sách từ GitHub kèm nút tải lại. */
export function useGhList(kind: GhKind, repo: string, login: string | null) {
  const [version, setVersion] = useState(0);
  const { items, error } = useGhItems(kind, repo, login, version);
  return { items, error, reload: () => setVersion((v) => v + 1) };
}
