import { useCallback, useEffect, useRef, useState } from 'react';
import type { Fail } from './useNotify';

/** Dữ liệu đọc từ GitHub; đổi `key` thì đọc lại và bỏ kết quả cũ về trễ. */
export function useRemote<T>(key: string, fetch: () => Promise<T>, fail: Fail) {
  const [state, setState] = useState<{ key: string; data: T | null; failed: boolean; done: boolean }>({
    key,
    data: null,
    failed: false,
    done: false,
  });
  const ref = useRef(fetch);
  const latest = useRef(0);
  useEffect(() => {
    ref.current = fetch;
  });
  const reload = useCallback(async () => {
    const turn = ++latest.current;
    try {
      const data = await ref.current();
      if (turn === latest.current) setState({ key, data, failed: false, done: true });
    } catch (error) {
      if (turn !== latest.current) return;
      setState({ key, data: null, failed: true, done: true });
      fail(error);
    }
  }, [key, fail]);
  useEffect(() => {
    reload();
  }, [reload]);
  const fresh = state.key === key;
  // `ready` để phân biệt "chưa tải xong" với "GitHub trả về không có gì".
  const ready = fresh && state.done && !state.failed;
  return { data: fresh ? state.data : null, failed: fresh && state.failed, ready, reload };
}
