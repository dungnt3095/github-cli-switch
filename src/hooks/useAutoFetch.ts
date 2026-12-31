import { useEffect, useRef } from 'react';
import { api } from '@/lib/api';
import { usePrefs } from './usePrefs';
import type { WorkTree } from './useWorkTree';

/** Tự fetch định kỳ repo đang mở. Lỗi (mất mạng...) thì im lặng, lần sau thử lại. */
export function useAutoFetch(work: WorkTree, login: string | null) {
  const { fetchMinutes } = usePrefs();
  const latest = useRef({ work, login });
  useEffect(() => {
    latest.current = { work, login };
  });
  useEffect(() => {
    if (!fetchMinutes) return;
    const timer = setInterval(() => {
      const { work, login } = latest.current;
      if (!login || !work.dir || !work.fullName || work.busy || !work.status?.upstream) return;
      api.workSync(work.dir, work.fullName, 'fetch', login).then(work.reload, () => {});
    }, fetchMinutes * 60_000);
    return () => clearInterval(timer);
  }, [fetchMinutes]);
}
