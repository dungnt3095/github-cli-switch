import { useState } from 'react';
import { useI18n } from '@/i18n/useI18n';
import { api } from '@/lib/api';
import { runGh } from '@/lib/terminal/gh';
import type { Fail } from './useNotify';

export type Command = { cmd: string; desc: string; danger: boolean };
export type RunRequest = Command & { cwd: string; login: string | null };

const LOGIN = ['gh', 'auth', 'login', '--hostname', 'github.com', '--git-protocol', 'https', '--web'];

type Options = { fail: Fail; reload: () => Promise<void>; load: () => Promise<unknown> };

/** Đăng nhập và chạy lệnh đã chọn. */
export function useRunner({ fail, reload, load }: Options) {
  const { t } = useI18n();
  const [request, setRequest] = useState<RunRequest | null>(null);

  const login = async () => {
    try {
      const code = await runGh({ argv: LOGIN, cwd: null, login: null, loginWindowTitle: t('loginWindow') });
      if (code === 0) await reload();
    } catch (error) {
      fail(error);
    }
  };

  const prepare = async (command: Command, account: string | null, folder: string | null) => {
    try {
      // Lệnh `gh auth ...` phải chạy không kèm token, nếu không gh từ chối đổi/đăng nhập tài khoản.
      const as = command.cmd.startsWith('gh auth ') ? null : account;
      setRequest({ ...command, login: as, cwd: folder || (await api.homeDir()) });
    } catch (error) {
      fail(error);
    }
  };

  const run = async (argv: string[], cwd: string) => {
    const account = request?.login ?? null;
    setRequest(null);
    try {
      await runGh({ argv, cwd, login: account, loginWindowTitle: t('loginWindow') });
      // Lệnh auth có thể đổi danh sách tài khoản.
      if (argv[1] === 'auth') await load();
    } catch (error) {
      fail(error);
    }
  };

  return { request, login, prepare, run, cancel: () => setRequest(null) };
}
