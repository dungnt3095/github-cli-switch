import { useState } from 'react';
import type { FolderActions } from '@/components/repo/actions';
import { api } from '@/lib/api';
import { openShell } from '@/lib/terminal/shell';
import { useAccounts } from './useAccounts';
import { useAutoFetch } from './useAutoFetch';
import { useAutoSwitch } from './useAutoSwitch';
import { useClone } from './useClone';
import { useCreateRepo } from './useCreateRepo';
import { useFolder } from './useFolder';
import { useIdentity } from './useIdentity';
import { useNotify } from './useNotify';
import { useRemove } from './useRemove';
import { useRunner } from './useRunner';
import { useShortcut } from './useShortcut';
import { useView } from './useView';
import { useWorkTree } from './useWorkTree';

/** Nối các hook của cả app lại với nhau. */
export function useAppController() {
  const { fail, copy } = useNotify();
  const accounts = useAccounts(fail);
  const { state, selected, active, repo } = accounts;
  const { folder, choose, refresh } = useFolder(repo?.fullName ?? null, fail);
  const switching = useAutoSwitch(folder, accounts, fail);
  const work = useWorkTree(
    switching ? null : folder,
    repo?.fullName ?? null,
    fail,
    !switching && repo?.canPush && !repo.archived ? selected : null,
  );
  useAutoFetch(work, selected);
  const { view, change } = useView(repo?.fullName ?? null);
  const runner = useRunner({ fail, reload: accounts.reload, load: accounts.load });
  const clone = useClone(fail, refresh);
  const remove = useRemove(fail);
  const create = useCreateRepo(fail, accounts.reload);
  const [dialog, setDialog] = useState<'search' | 'settings' | null>(null);
  useShortcut('k', () => setDialog('search'));
  const profile = selected ? state?.profiles[selected] : undefined;
  const otherAccount: [string, string] | null =
    selected && active && selected !== active ? [selected, active] : null;

  const identity = useIdentity({ accounts, fail, onEdit: () => setDialog('settings') });

  const actions: FolderActions = {
    onOpen: (dir) => api.openFolder(dir).catch(fail),
    onVscode: (dir) => api.openVscode(dir).catch(fail),
    onShell: openShell,
    onRemove: (dir) => repo && remove.local(repo.fullName, dir, refresh),
    onClone: () => repo && selected && clone.prepare(repo.fullName, selected, profile),
    onChoose: choose,
  };

  return {
    accounts,
    actions,
    change,
    clone,
    copy,
    create,
    dialog,
    fail,
    folder,
    ...identity,
    otherAccount,
    profile,
    remove,
    repo,
    runner,
    selected,
    switching,
    setDialog,
    state,
    view,
    work,
  };
}
