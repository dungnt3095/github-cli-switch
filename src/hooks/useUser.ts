import { useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import type { UserRead, UserWrite } from '@/lib/api/user';
import type { Fail } from './useNotify';
import { useRemote } from './useRemote';

/** Đọc một mục của tài khoản cá nhân và ghi thay đổi rồi đọc lại. */
export function useUser<T>(login: string, kind: UserRead['kind'], fail: Fail) {
  const remote = useRemote<T>(`${login} ${kind}`, () => api.userRead<T>(login, { kind }), fail);
  const [busy, setBusy] = useState(false);
  const run = async (change: UserWrite, done?: string) => {
    setBusy(true);
    let ok = false;
    try {
      await api.userWrite(login, change);
      ok = true;
      if (done) toast.success(done);
      await remote.reload();
    } catch (error) {
      fail(error);
    }
    setBusy(false);
    return ok;
  };
  return { ...remote, busy, run };
}
