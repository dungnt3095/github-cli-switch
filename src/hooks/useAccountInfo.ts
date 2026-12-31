import { api } from '@/lib/api';
import type { Fail } from './useNotify';
import { useRemote } from './useRemote';

export function useAccountInfo(login: string, fail: Fail) {
  const info = useRemote(login, () => api.accountInfo(login), fail);
  const keys = useRemote('ssh', () => api.sshList(), fail);
  const setHelper = async (on: boolean) => {
    await api.setCredentialHelper(on).catch(fail);
    await info.reload();
  };
  return { ...info, sshKeys: keys.data?.length ?? null, setHelper };
}
