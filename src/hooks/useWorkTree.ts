import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { api, type Refs, type WorkStatus } from '@/lib/api';
import type { Fail } from './useNotify';

type Found = { dir: string; status?: WorkStatus; refs?: Refs; error?: unknown };

/** Trạng thái git của thư mục, tự làm mới để thấy file vừa sửa. */
export function useWorkTree(dir: string | null, fullName: string | null, fail: Fail, writer: string | null) {
  // Đổi repo, tài khoản hoặc mất quyền trong khi chuẩn bị push thì huỷ yêu cầu cũ.
  const session = useMemo(() => ({ dir, fullName, writer }), [dir, fullName, writer]);
  const [found, setFound] = useState<Found | null>(null);
  const [busy, setBusy] = useState(false);
  /** Tăng sau mỗi lần làm mới bằng tay, để diff và lịch sử đọc lại. */
  const [version, setVersion] = useState(0);

  const live = useRef<typeof session | null>(session);
  useLayoutEffect(() => {
    live.current = session;
    return () => {
      live.current = null;
    };
  }, [session]);

  const refresh = useCallback(async () => {
    if (!dir) return;
    try {
      const [status, refs] = await Promise.all([api.workStatus(dir), api.repoRefs(dir)]);
      setFound({ dir, status, refs });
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
  const act = async (action: () => Promise<void | false>, done?: string) => {
    setBusy(true);
    try {
      if ((await action()) === false) return false;
      if (done) toast.success(done);
      return true;
    } catch (error) {
      fail(error);
      return false;
    } finally {
      await refresh();
      setVersion((v) => v + 1);
      setBusy(false);
    }
  };

  const current = found?.dir === dir ? found : null;
  const reload = () => refresh().then(() => setVersion((v) => v + 1));
  return {
    dir,
    fullName,
    status: current?.status,
    refs: current?.refs,
    error: current?.error,
    busy,
    canPush: !!writer && current?.status?.branch !== '(detached)',
    isWriter: (login: string) => live.current === session && writer === login,
    version,
    act,
    reload,
  };
}

export type WorkTree = ReturnType<typeof useWorkTree>;
