import { useState } from 'react';
import { Dialogs } from '@/components/dialogs/Dialogs';
import { AccountActions } from '@/components/layout/AccountActions';
import { AccountSwitcher } from '@/components/layout/AccountSwitcher';
import { CliStatus } from '@/components/layout/CliStatus';
import { NavList } from '@/components/layout/NavList';
import { SearchPalette } from '@/components/layout/SearchPalette';
import { SettingsDialog } from '@/components/layout/SettingsDialog';
import { TitleBar } from '@/components/layout/TitleBar';
import type { FolderActions } from '@/components/repo/actions';
import { RepoView } from '@/components/repo/RepoView';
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
import { useShortcut } from '@/hooks/useShortcut';
import { useView } from '@/hooks/useView';
import { useWorkTree } from '@/hooks/useWorkTree';
import { api } from '@/lib/api';
import { openShell } from '@/lib/terminal/shell';

export function App() {
  const { fail, copy } = useNotify();
  const accounts = useAccounts(fail);
  const { state, selected, active, repo } = accounts;
  const { folder, choose, refresh } = useFolder(repo?.fullName ?? null, fail);
  const work = useWorkTree(folder, fail);
  const { view, change } = useView(repo?.fullName ?? null);
  const runner = useRunner({ fail, reload: accounts.reload, load: accounts.load });
  const clone = useClone(fail, refresh);
  const remove = useRemove(fail);
  const create = useCreateRepo(fail, accounts.reload);
  const [dialog, setDialog] = useState<'search' | 'settings' | null>(null);
  useShortcut('k', () => setDialog('search'));
  const profile = selected ? state?.profiles[selected] : undefined;

  const actions: FolderActions = {
    onOpen: (dir) => api.openFolder(dir).catch(fail),
    onVscode: (dir) => api.openVscode(dir).catch(fail),
    onShell: openShell,
    onRemove: (dir) => repo && remove.local(repo.fullName, dir, refresh),
    onClone: () => repo && selected && clone.prepare(repo.fullName, selected, profile),
    onChoose: choose,
  };

  return (
    <div className="flex h-full flex-col">
      <TitleBar
        onSearch={() => setDialog('search')}
        onSettings={() => setDialog('settings')}
        onReload={() => accounts.reload().then(work.reload)}
        fail={fail}
      />
      <main className="grid min-h-0 flex-1 grid-cols-[232px_minmax(0,1fr)] grid-rows-[minmax(0,1fr)] gap-2 p-2">
        <aside className="flex min-h-0 flex-col gap-2 rounded-2xl bg-card p-2 shadow-sm">
          <AccountSwitcher
            accounts={state?.accounts ?? []}
            selected={selected}
            onSelect={accounts.select}
            onLogin={runner.login}
          >
            {state && selected && (
              <AccountActions
                key={selected}
                login={selected}
                state={state}
                onEdit={() => setDialog('settings')}
                onChanged={accounts.load}
                fail={fail}
              />
            )}
          </AccountSwitcher>
          <ReposPane
            key={selected}
            repos={accounts.repos}
            selected={repo?.fullName ?? null}
            onSelect={accounts.setRepo}
            onCreate={() => selected && create.open(selected, profile)}
          />
          <NavList section={view.section} onSection={(section) => change({ section })} />
          <CliStatus state={state} />
        </aside>
        <section className="flex min-h-0 min-w-0 flex-col gap-2 rounded-2xl bg-card p-3 shadow-sm">
          <RepoView
            key={repo?.fullName}
            repo={repo}
            folder={folder}
            work={work}
            view={view}
            onView={change}
            login={selected}
            profile={profile}
            otherAccount={selected && active && selected !== active ? [selected, active] : null}
            actions={actions}
            onRun={(command) => runner.prepare(command, selected, folder)}
            onCopy={copy}
            ask={remove.ask}
            fail={fail}
          />
        </section>
      </main>
      {dialog === 'search' && (
        <SearchPalette
          repos={accounts.repos.list}
          work={work}
          onRepo={accounts.setRepo}
          onView={change}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'settings' && (
        <SettingsDialog
          login={selected}
          state={state}
          onClose={() => setDialog(null)}
          onChanged={accounts.load}
          onCopy={copy}
          onRemove={(login) => remove.account(login, accounts.reload)}
          fail={fail}
        />
      )}
      <Dialogs runner={runner} clone={clone} remove={remove} create={create} fail={fail} />
      <TerminalPanel fail={fail} />
      <Toaster position="bottom-right" />
    </div>
  );
}
