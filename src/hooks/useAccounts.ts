import { useEffect, useRef, useState } from 'react';
import { api, type State } from '@/lib/api';
import type { Fail } from './useNotify';
import { useRepos } from './useRepos';

export function useAccounts(fail: Fail) {
  const [state, setState] = useState<State | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const selectedRef = useRef<string | null>(null);
  const repos = useRepos();

  const select = async (login: string | null, keep?: string) => {
    selectedRef.current = login;
    setSelected(login);
    await repos.show(login, keep);
  };

  const load = async () => {
    try {
      const next = await api.state();
      setState(next);
      const gone = selectedRef.current && !next.accounts.some((a) => a.login === selectedRef.current);
      if (gone) await select(null);
      return next;
    } catch (error) {
      fail(error);
      return null;
    }
  };

  const reload = async () => {
    repos.clearCache();
    const next = await load();
    const login = selectedRef.current ?? next?.accounts.find((a) => a.active)?.login;
    if (login) await select(login);
  };

  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  });
  useEffect(() => {
    // Hoãn một nhịp: StrictMode gắn effect hai lần thì lần đầu bị huỷ, không tải trùng.
    const first = setTimeout(() => reload(), 0);
    // Người dùng có thể đổi acc bằng terminal trong lúc app đang mở.
    const onFocus = () => loadRef.current();
    window.addEventListener('focus', onFocus);
    return () => {
      clearTimeout(first);
      window.removeEventListener('focus', onFocus);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const active = state?.accounts.find((a) => a.active)?.login;
  return { ...repos, state, selected, active, select, load, reload };
}
