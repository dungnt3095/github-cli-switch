import { AccountsPane } from '@/components/accounts/AccountsPane';
import { CommandsPane } from '@/components/commands/CommandsPane';
import type { FolderActions } from '@/components/commands/FolderBar';
import { Dialogs } from '@/components/dialogs/Dialogs';
import { Header } from '@/components/header/Header';
import { ReposPane } from '@/components/repos/ReposPane';
import { TerminalPanel } from '@/components/terminal/TerminalPanel';
import { Toaster } from '@/components/ui/sonner';
import { useAccounts } from '@/hooks/useAccounts';
import { useClone } from '@/hooks/useClone';
import { useCreateRepo } from '@/hooks/useCreateRepo';
import { useFolder } from '@/hooks/useFolder';
import { useNotify } from '@/hooks/useNotify';
import { useRemove } from '@/hooks/useRemove';
import { useRunner } from '@/hooks/useRunner';
import { api } from '@/lib/api';
import { openShell } from '@/lib/terminal/shell';

export function App() {
  const { fail, copy } = useNotify();
  const accounts = useAccounts(fail);
  const { state, selected, active, repo } = accounts;
  const { folder, choose, refresh } = useFolder(repo?.fullName ?? null, fail);
  const runner = useRunner({ fail, reload: accounts.reload, load: accounts.load });
  const clone = useClone(fail, refresh);
  const remove = useRemove(fail);
  const create = useCreateRepo(fail, accounts.reload);

  const actions: FolderActions = {
    onOpen: (dir) => api.openFolder(dir).catch(fail),
    onVscode: (dir) => api.openVscode(dir).catch(fail),
    onShell: openShell,
    onRemove: (dir) => repo && remove.local(repo.fullName, dir, refresh),
    onClone: () => repo && selected && clone.prepare(repo.fullName, selected, state?.profiles[selected]),
    onChoose: choose,
  };

  return (
    <div className="flex h-full flex-col">
      <Header state={state} onReload={accounts.reload} onTerminal={() => openShell(folder)} fail={fail} />
      <main className="grid min-h-0 flex-1 grid-cols-[312px_minmax(250px,310px)_minmax(0,1fr)] grid-rows-[minmax(0,1fr)] gap-2 p-2">
        <AccountsPane
          state={state}
          selected={selected}
          onSelect={accounts.select}
          onChanged={accounts.load}
          onLogin={runner.login}
          onCopy={copy}
          fail={fail}
          onRemove={(login) => remove.account(login, accounts.reload)}
        />
        <ReposPane
          onCreate={() => selected && create.open(selected, state?.profiles[selected])}
          key={selected}
          repos={accounts.repos}
          selected={repo?.fullName ?? null}
          onSelect={accounts.setRepo}
        />
        <CommandsPane
          key={repo?.fullName}
          login={selected}
          profile={selected ? state?.profiles[selected] : undefined}
          fail={fail}
          repo={repo}
          folder={folder}
          actions={actions}
          otherAccount={selected && active && selected !== active ? [selected, active] : null}
          onRun={(command) => runner.prepare(command, selected, folder)}
          onOpenWeb={(url) => api.open(url).catch(fail)}
        />
      </main>
      <Dialogs runner={runner} clone={clone} remove={remove} create={create} fail={fail} />
      <TerminalPanel fail={fail} />
      <Toaster position="bottom-right" />
    </div>
  );
}
