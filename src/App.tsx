import { useSplit } from '@/hooks/useSplit';
import { SidebarBranches } from '@/components/layout/SidebarBranches';
import { useAppController } from '@/hooks/useAppController';
import { Col, Grid, Splitter } from '@/components/common';
import { Dialogs } from '@/components/dialogs/Dialogs';
import { AccountActions } from '@/components/layout/AccountActions';
import { AccountSwitcher } from '@/components/layout/AccountSwitcher';
import { CliStatus } from '@/components/layout/CliStatus';
import { NavList } from '@/components/layout/NavList';
import { SearchPalette } from '@/components/layout/SearchPalette';
import { SettingsDialog } from '@/components/layout/SettingsDialog';
import { TitleBar } from '@/components/layout/TitleBar';
import { RepoView } from '@/components/repo/RepoView';
import { ReposPane } from '@/components/repos/ReposPane';
import { TerminalPanel } from '@/components/terminal/TerminalPanel';
import { Toaster } from '@/components/ui/sonner';

export function App() {
  const app = useAppController();
  const { accounts, state, selected, repo, folder, work, view, change, profile, fail, copy } = app;
  const { actions, clone, create, dialog, remove, runner, setDialog } = app;
  // Vị trí tính từ mép trái của lưới, gồm cả thanh biểu tượng và khoảng cách.
  const sidebar = useSplit({ id: 'sidebar', initial: 312, min: 270, max: 500, unit: 'px' });

  return (
    <Col className="h-full">
      <TitleBar
        onSearch={() => setDialog('search')}
        onSettings={() => setDialog('settings')}
        onReload={() => accounts.reload().then(work.reload)}
        fail={fail}
      />
      <Grid
        as="main"
        gap={2}
        style={{ gridTemplateColumns: `64px ${sidebar.size - 80}px 0 minmax(0,1fr)` }}
        className="min-h-0 flex-1 grid-rows-[minmax(0,1fr)] p-2"
      >
        <NavList section={view.section} onSection={(section) => change({ section })} />
        <Col as="aside" gap={2} className="min-h-0 rounded-2xl bg-card p-2 shadow-sm">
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
            key={`repos-${selected}`}
            repos={accounts.repos}
            selected={repo?.fullName ?? null}
            onSelect={accounts.setRepo}
            onCreate={() => selected && create.open(selected, profile)}
          />
          <SidebarBranches key={`branches-${folder}`} work={work} view={view} onView={change} />
          <CliStatus state={state} />
        </Col>
        <Splitter {...sidebar.handle} className="-ml-2 h-full" />
        <Col as="section" gap={2} className="min-h-0 min-w-0 rounded-2xl bg-card p-3 shadow-sm">
          <RepoView
            key={repo?.fullName}
            repo={repo}
            folder={folder}
            work={work}
            view={view}
            onView={change}
            login={selected}
            profile={profile}
            otherAccount={app.otherAccount}
            actions={actions}
            onRun={(command) => runner.prepare(command, selected, folder)}
            onCopy={copy}
            ask={remove.ask}
            fail={fail}
          />
        </Col>
      </Grid>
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
    </Col>
  );
}
