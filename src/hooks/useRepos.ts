import { useRef, useState } from 'react';
import { errorText } from '@/i18n/translate';
import { useI18n } from '@/i18n/useI18n';
import { api, type Repo } from '@/lib/api';

const none = { list: [] as Repo[], loading: false, error: '' };

/** Danh sách repo của tài khoản đang xem và repo đang chọn. */
export function useRepos() {
  const { t } = useI18n();
  const [repos, setRepos] = useState(none);
  const [repo, setRepo] = useState<Repo | null>(null);
  const cache = useRef(new Map<string, Repo[]>());
  const current = useRef<string | null>(null);

  const show = async (login: string | null, keep?: string) => {
    current.current = login;
    if (!keep) setRepo(null);
    const restore = (list: Repo[]) => {
      if (keep && current.current === login) {
        setRepo((now) => (now?.fullName === keep ? (list.find((r) => r.fullName === keep) ?? null) : now));
      }
    };
    const cached = login ? cache.current.get(login) : [];
    setRepos({ ...none, list: cached ?? [], loading: !cached });
    if (cached || !login) return restore(cached ?? []);
    try {
      const list = await api.repos(login);
      cache.current.set(login, list);
      restore(list);
      if (current.current === login) setRepos({ ...none, list });
    } catch (error) {
      restore([]);
      if (current.current === login) setRepos({ ...none, error: errorText(t, error) });
    }
  };

  /** Sửa tại chỗ sau khi đổi cài đặt, để không phải tải lại và mất repo đang chọn. */
  const patch = (next: Repo) => {
    const swap = (list: Repo[]) =>
      list.map((r) => (r.fullName === next.fullName ? { ...next, canPush: r.canPush } : r));
    cache.current.forEach((list, login) => cache.current.set(login, swap(list)));
    setRepo((now) => (now?.fullName === next.fullName ? { ...next, canPush: now.canPush } : now));
    setRepos((now) => ({ ...now, list: swap(now.list) }));
  };

  return { repos, repo, setRepo, show, patch, clearCache: () => cache.current.clear() };
}
