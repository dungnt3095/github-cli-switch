import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api, type WorkStatus } from '@/lib/api';
import type { Fail } from './useNotify';

/** Trạng thái git của thư mục, tự làm mới để thấy file vừa sửa. */
export function useWorkTree(dir: string | null, fail: Fail) {
  const [found, setFound] = useState<{ dir: string; status?: WorkStatus; error?: unknown } | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (!dir) return;
    try {
      setFound({ dir, status: await api.workStatus(dir) });
    } catch (error) {
      setFound({ dir, error });
    }
  }, [dir]);

  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const timer = setInterval(() => document.visibilityState === 'visible' && refresh(), 4000);
    window.addEventListener('focus', refresh);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [refresh]);

  /** Chạy một thao tác git, báo kết quả rồi đọc lại trạng thái. */
  const act = async (action: () => Promise<void>, done: string) => {
    setBusy(true);
    try {
      await action();
      toast.success(done);
      return true;
    } catch (error) {
      fail(error);
      return false;
    } finally {
      await refresh();
      setBusy(false);
    }
  };

  const current = found?.dir === dir ? found : null;
  return { status: current?.status, error: current?.error, busy, act, refresh };
}

export type WorkTree = ReturnType<typeof useWorkTree>;
