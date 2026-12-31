import { useState } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/i18n/useI18n';
import { api, type LocalStatus } from '@/lib/api';
import { removeFolder } from '@/lib/storage';
import { closeShellsIn } from '@/lib/terminal/shell';
import type { Fail } from './useNotify';

export type Confirm = {
  title: string;
  text: string;
  warnings: string[];
  confirm: string;
  tone?: 'primary';
  action: () => Promise<void>;
};

/** Hai thao tác xoá, đều phải xác nhận trước. */
export function useRemove(fail: Fail) {
  const { t } = useI18n();
  const [request, setRequest] = useState<Confirm | null>(null);

  const account = (login: string, done: () => Promise<void>) =>
    setRequest({
      title: t('removeAccountTitle', login),
      text: t('removeAccountText', login),
      warnings: [],
      confirm: t('removeAccountConfirm'),
      action: async () => {
        await api.removeAccount(login);
        toast.success(t('accountRemoved', login));
        await done();
      },
    });

  const warningsOf = (status: LocalStatus) =>
    [
      status.changes && t('localChanges', status.changes),
      status.unpushed && t('localUnpushed', status.unpushed),
      status.stashes && t('localStashes', status.stashes),
    ].filter((line): line is string => Boolean(line));

  const local = async (repo: string, dir: string, done: () => void) => {
    try {
      const warnings = warningsOf(await api.inspectRepo(dir, repo));
      setRequest({
        title: t('removeLocalTitle', repo),
        text: t('removeLocalText', dir),
        warnings: warnings.length ? warnings : [t('localClean')],
        confirm: t('removeLocalConfirm'),
        action: async () => {
          await closeShellsIn(dir);
          await api.trashRepo(dir, repo);
          removeFolder(repo);
          toast.success(t('localRemoved'));
          done();
        },
      });
    } catch (error) {
      fail(error);
    }
  };

  /** Xác nhận cho các thao tác xoá khác (stash, tag). */
  const ask = (next: Omit<Confirm, 'warnings' | 'action'> & { action: () => Promise<unknown> }) =>
    setRequest({
      ...next,
      warnings: [],
      action: async () => {
        await next.action();
      },
    });

  const confirm = async () => {
    const action = request?.action;
    setRequest(null);
    await action?.().catch(fail);
  };

  return { request, account, local, ask, confirm, cancel: () => setRequest(null) };
}
