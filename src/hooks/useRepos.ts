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

  const show = async (login: string | null) => {
    current.current = login;
    setRepo(null);
    const cached = login ? cache.current.get(login) : [];
    setRepos({ ...none, list: cached ?? [], loading: !cached });
    if (cached || !login) return;
    try {
      const list = await api.repos(login);
      cache.current.set(login, list);
      if (current.current === login) setRepos({ ...none, list });
    } catch (error) {
      if (current.current === login) setRepos({ ...none, error: errorText(t, error) });
    }
  };

  return { repos, repo, setRepo, show, clearCache: () => cache.current.clear() };
}
