import { useState } from 'react';
import { toast } from 'sonner';
import { api, type AdminRead, type AdminWrite } from '@/lib/api';
import type { Fail } from './useNotify';
import { useRemote } from './useRemote';

export type Target = { repo: string; login: string };

/** Đọc một mục cài đặt và ghi thay đổi rồi đọc lại. */
export function useAdminSection<T>(to: Target, what: AdminRead, fail: Fail) {
  const key = `${to.login} ${to.repo} ${JSON.stringify(what)}`;
  const remote = useRemote<T>(key, () => api.adminRead<T>(to, what), fail);
  const [busy, setBusy] = useState(false);

  const run = async (change: AdminWrite, done?: string) => {
    setBusy(true);
    let ok = false;
    try {
      await api.adminWrite(to, change);
      ok = true;
      if (done) toast.success(done);
    } catch (error) {
      fail(error);
    }
    await remote.reload();
    setBusy(false);
    return ok;
  };

  return { ...remote, busy, run };
}
